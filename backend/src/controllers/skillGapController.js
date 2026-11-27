import SkillGap from '../models/SkillGap.js';
import Resume from '../models/Resume.js';
import JobDescription from '../models/JobDescription.js';
import { computeSkillGap } from '../utils/skillGapEngine.js';

/**
 * @desc    Generate and persist skill gap analysis
 * @route   POST /api/v1/skill-gap/analyze
 * @access  Private (Protected by JWT)
 */
export const analyzeSkillGap = async (req, res, next) => {
  try {
    const { jdId, resumeId } = req.body;

    if (!jdId) {
      return res.status(400).json({
        success: false,
        message: 'Job description ID (jdId) is required to run a skill-gap analysis.',
      });
    }

    // 1. Fetch user's resume
    let resume;
    if (resumeId) {
      resume = await Resume.findById(resumeId);
      if (!resume || resume.user.toString() !== req.user._id.toString()) {
        return res.status(404).json({
          success: false,
          message: 'Specified resume not found or access denied.',
        });
      }
    } else {
      // Default to latest successfully parsed resume for user
      resume = await Resume.findOne({
        user: req.user._id,
        isSuccess: true,
      }).sort({ createdAt: -1 });

      if (!resume) {
        return res.status(400).json({
          success: false,
          message: 'No parsed resume found for your account. Please upload your resume in the Resume section first.',
        });
      }
    }

    // 2. Fetch Job Description
    const jd = await JobDescription.findById(jdId);
    if (!jd) {
      return res.status(404).json({
        success: false,
        message: 'Job description not found.',
      });
    }

    // Enforce ownership: user can only analyze against their own saved JDs
    if (jd.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not have permission to access this job description.',
      });
    }

    // 3. Compute skill gap using deterministic engine
    let gapResult;
    try {
      gapResult = computeSkillGap({
        resume,
        jobDescription: jd,
      });
    } catch (computeErr) {
      return res.status(422).json({
        success: false,
        message: computeErr.message || 'Failed to compute skill gap analysis.',
      });
    }

    // 4. Save analysis to MongoDB
    const newSkillGap = await SkillGap.create({
      user: req.user._id,
      resume: resume._id,
      jobDescription: jd._id,
      targetCompany: gapResult.targetCompany,
      targetRole: gapResult.targetRole,
      overallReadinessScore: gapResult.overallReadinessScore,
      scoringMethodology: gapResult.scoringMethodology,
      matchedSkills: gapResult.matchedSkills,
      missingCriticalSkills: gapResult.missingCriticalSkills,
      missingPreferredSkills: gapResult.missingPreferredSkills,
      weakSkills: gapResult.weakSkills,
      priorityActionPlan: gapResult.priorityActionPlan,
      competencyComparison: gapResult.competencyComparison,
    });

    return res.status(201).json({
      success: true,
      message: 'Skill gap analysis generated and saved successfully',
      data: newSkillGap.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get latest skill gap analysis for authenticated user
 * @route   GET /api/v1/skill-gap/latest
 * @access  Private (Protected by JWT)
 */
export const getLatestSkillGap = async (req, res, next) => {
  try {
    const { jdId } = req.query;
    const filter = { user: req.user._id };
    if (jdId) {
      filter.jobDescription = jdId;
    }

    const gap = await SkillGap.findOne(filter).sort({ createdAt: -1 });

    if (!gap) {
      return res.status(404).json({
        success: false,
        message: 'No skill gap analysis found. Run an analysis against a job description first.',
      });
    }

    return res.status(200).json({
      success: true,
      data: gap.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get skill gap analysis history for authenticated user
 * @route   GET /api/v1/skill-gap/history
 * @access  Private (Protected by JWT)
 */
export const getSkillGapHistory = async (req, res, next) => {
  try {
    const history = await SkillGap.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    return res.status(200).json({
      success: true,
      count: history.length,
      data: history.map((g) => g.toSafeObject()),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get specific skill gap analysis by ID (enforcing user ownership)
 * @route   GET /api/v1/skill-gap/:id
 * @access  Private (Protected by JWT)
 */
export const getSkillGapById = async (req, res, next) => {
  try {
    const gap = await SkillGap.findById(req.params.id);

    if (!gap) {
      return res.status(404).json({
        success: false,
        message: 'Skill gap analysis not found.',
      });
    }

    // Ownership check
    if (gap.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not have permission to view this skill gap analysis.',
      });
    }

    return res.status(200).json({
      success: true,
      data: gap.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};
