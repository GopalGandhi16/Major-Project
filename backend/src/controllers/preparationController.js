import mongoose from 'mongoose';
import PreparationPlan from '../models/PreparationPlan.js';
import Resume from '../models/Resume.js';
import SkillGap from '../models/SkillGap.js';
import {
  findCompanyRoleRecord,
  loadPlacementRecords,
} from '../utils/placementDataset.js';
import { generatePersonalizedSprint } from '../utils/sprintGenerator.js';

/**
 * GET /api/v1/preparation/catalog
 * Lightweight list of 103 companies & roles for the sprint generator picker
 */
export const getPreparationCatalog = async (req, res, next) => {
  try {
    const records = loadPlacementRecords();
    const map = new Map();

    for (const r of records) {
      const cname = r.company_name;
      if (!cname) continue;
      if (!map.has(cname)) {
        map.set(cname, {
          company_name: cname,
          company_id: r.company_id,
          roles: [],
        });
      }
      map.get(cname).roles.push({
        record_id: r.record_id,
        role_name: r.role_name,
        ctc: r.ctc,
        stipend: r.stipend,
        locations: r.locations,
        page_start: r.page_start,
        page_end: r.page_end,
      });
    }

    const catalog = Array.from(map.values()).sort((a, b) =>
      a.company_name.localeCompare(b.company_name)
    );

    res.json({
      success: true,
      count: catalog.length,
      companies: catalog,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/preparation/generate
 * Generate and persist a personalized 7-day or 15-day company sprint
 */
export const generatePlan = async (req, res, next) => {
  try {
    const { company, role, days = 15, level = 'Intermediate' } = req.body;

    if (!company || !company.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Target company name is required.',
      });
    }

    // 1. Look up actual company record from audited 103-company / 128-role dataset
    const record = findCompanyRoleRecord(company.trim(), (role || '').trim());
    if (!record) {
      return res.status(404).json({
        success: false,
        message: `Company '${company}' was not found in the verified campus placement catalog. Please select a recognized recruiter.`,
      });
    }

    const durationDays = Number(days) === 7 ? 7 : 15;
    const skillLevel = ['Beginner', 'Intermediate', 'Advanced'].includes(level)
      ? level
      : 'Intermediate';

    // 2. Fetch authenticated user's latest parsed resume & skill gap
    const userId = req.user._id;
    const [latestResume, latestSkillGap] = await Promise.all([
      Resume.findOne({ user: userId, isSuccess: true }).sort({ createdAt: -1 }),
      SkillGap.findOne({ user: userId }).sort({ createdAt: -1 }),
    ]);

    // 3. Generate personalized sprint roadmap
    const sprintData = generatePersonalizedSprint({
      record,
      user: req.user,
      resume: latestResume,
      skillGap: latestSkillGap,
      durationDays,
      level: skillLevel,
    });

    // 4. Save to MongoDB
    const plan = await PreparationPlan.create({
      user: userId,
      ...sprintData,
    });

    res.status(201).json({
      success: true,
      message: `Generated personalized ${durationDays}-day sprint for ${record.company_name}.`,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/preparation
 * List all saved preparation plans for authenticated user
 */
export const getPlans = async (req, res, next) => {
  try {
    const plans = await PreparationPlan.find({ user: req.user._id })
      .select('-dailyRoadmap.exercises -dailyRoadmap.learningObjectives')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/preparation/:id
 * Retrieve specific preparation plan with complete daily roadmap
 */
export const getPlanById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Invalid preparation plan ID format.',
      });
    }
    const plan = await PreparationPlan.findById(id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Preparation plan not found.',
      });
    }

    // Strict ownership verification
    if (!plan.user.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this preparation plan.',
      });
    }

    res.json({
      success: true,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/preparation/:id/tasks/:taskId
 * Toggle task completion and recalculate progress percentages
 */
export const toggleTaskCompletion = async (req, res, next) => {
  try {
    const { id, taskId } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Invalid preparation plan ID format.',
      });
    }
    const plan = await PreparationPlan.findById(id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Preparation plan not found.',
      });
    }

    if (!plan.user.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this preparation plan.',
      });
    }

    let foundTask = null;
    let foundDay = null;

    for (const day of plan.dailyRoadmap) {
      for (const t of day.tasks) {
        if (t.id === taskId) {
          t.completed = !t.completed;
          foundTask = t;
          foundDay = day;
          break;
        }
      }
      if (foundTask) break;
    }

    if (!foundTask) {
      return res.status(404).json({
        success: false,
        message: `Task with ID '${taskId}' not found in roadmap.`,
      });
    }

    // Update each day's completed flag
    let total = 0;
    let completed = 0;
    let firstIncompleteDay = null;

    for (const day of plan.dailyRoadmap) {
      const allTasksDone = day.tasks.length > 0 && day.tasks.every((t) => t.completed);
      day.completed = allTasksDone;

      if (!allTasksDone && firstIncompleteDay === null) {
        firstIncompleteDay = day.day;
      }

      for (const t of day.tasks) {
        total++;
        if (t.completed) completed++;
      }
    }

    // Set isCurrent flag to first incomplete day
    const activeDayNumber = firstIncompleteDay || plan.durationDays;
    for (const day of plan.dailyRoadmap) {
      day.isCurrent = day.day === activeDayNumber;
    }

    plan.totalTasks = total;
    plan.completedTasks = completed;
    plan.progressPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    plan.currentDay = activeDayNumber;

    if (plan.progressPercentage === 100) {
      plan.status = 'Completed';
    } else {
      plan.status = 'Active';
    }

    await plan.save();

    res.json({
      success: true,
      message: `Task '${foundTask.title}' marked as ${foundTask.completed ? 'completed' : 'pending'}.`,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/preparation/:id
 * Delete a user's preparation plan
 */
export const deletePlan = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Invalid preparation plan ID format.',
      });
    }
    const plan = await PreparationPlan.findById(id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Preparation plan not found.',
      });
    }

    if (!plan.user.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this plan.',
      });
    }

    await PreparationPlan.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Preparation plan deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
