import Resume from '../models/Resume.js';
import JobDescription from '../models/JobDescription.js';
import SkillGap from '../models/SkillGap.js';
import PreparationPlan from '../models/PreparationPlan.js';
import MockInterviewSession from '../models/MockInterviewSession.js';
import {
  loadPlacementRecords,
  getCatalogStats,
  isStudentEligibleForRecord,
} from '../utils/placementDataset.js';

/**
 * GET /api/v1/dashboard
 * Authenticated dynamic dashboard metrics from MongoDB + audited placement catalog.
 * Zero invented or mock statistics.
 */
export const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const user = req.user;

    const [latestResume, recentJDs, jdCount, latestSkillGap, skillGapCount, plans, interviews] = await Promise.all([
      Resume.findOne({ user: userId, isSuccess: true }).sort({ createdAt: -1 }),
      JobDescription.find({ user: userId }).sort({ createdAt: -1 }).limit(3),
      JobDescription.countDocuments({ user: userId }),
      SkillGap.findOne({ user: userId }).sort({ createdAt: -1 }),
      SkillGap.countDocuments({ user: userId }),
      PreparationPlan.find({ user: userId }).sort({ updatedAt: -1 }),
      MockInterviewSession.find({ user: userId }).sort({ createdAt: -1 }),
    ]);

    // Catalog metrics
    const { totalCompanies, totalRoles } = getCatalogStats();
    const allRecords = loadPlacementRecords();

    // Calculate eligible companies based on user's actual academic profile
    const hasAcademicProfile = Boolean(user?.cgpa && String(user.cgpa).trim() !== '');
    const eligibleCompanyNames = new Set();
    let eligibleRolesCount = 0;

    if (hasAcademicProfile) {
      for (const rec of allRecords) {
        if (isStudentEligibleForRecord(rec, { cgpa: user.cgpa, degree: user.degree })) {
          eligibleRolesCount++;
          if (rec.company_name) eligibleCompanyNames.add(rec.company_name.toLowerCase());
        }
      }
    }

    // Resume metrics
    let verifiedSkillsCount = 0;
    if (latestResume?.skillsByCategory) {
      for (const list of Object.values(latestResume.skillsByCategory)) {
        if (Array.isArray(list)) verifiedSkillsCount += list.length;
      }
    }
    const resumeScore = latestResume
      ? (latestResume.analysisSummary?.atsScore ?? latestResume.fileInfo?.atsScore ?? null)
      : null;

    // Preparation Sprint metrics
    const totalPlans = plans.length;
    const activePlans = plans.filter((p) => p.status === 'Active');
    const completedPlans = plans.filter((p) => p.status === 'Completed').length;

    let totalTasks = 0;
    let completedTasks = 0;
    for (const plan of plans) {
      totalTasks += plan.totalTasks || 0;
      completedTasks += plan.completedTasks || 0;
    }
    const overallProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Active sprint summary for quick-resume banner
    const primaryPlan = activePlans[0] || plans[0] || null;
    let activeSprint = null;
    if (primaryPlan) {
      const currentDayObj =
        primaryPlan.dailyRoadmap?.find((d) => d.isCurrent) ||
        primaryPlan.dailyRoadmap?.find((d) => !d.completed) ||
        primaryPlan.dailyRoadmap?.[0];
      activeSprint = {
        id: primaryPlan._id.toString(),
        title: primaryPlan.title,
        company: primaryPlan.company,
        role: primaryPlan.role,
        durationDays: primaryPlan.durationDays,
        currentDay: primaryPlan.currentDay || 1,
        currentDayTitle: currentDayObj?.title || `Day ${primaryPlan.currentDay || 1}`,
        completedTasks: primaryPlan.completedTasks || 0,
        totalTasks: primaryPlan.totalTasks || 0,
        progressPercentage: primaryPlan.progressPercentage || 0,
        status: primaryPlan.status,
      };
    }

    // Mock Interview metrics
    const totalInterviews = interviews.length;
    const completedInterviews = interviews.filter(
      (i) => i.status === 'completed' || i.overallScore !== null
    );
    const completedInterviewsCount = completedInterviews.length;
    const avgInterviewScore =
      completedInterviewsCount > 0
        ? Math.round(
            completedInterviews.reduce((acc, i) => acc + (i.overallScore || 0), 0) /
              completedInterviewsCount
          )
        : null;

    // Readiness score derived ONLY from available real signals (no invented fallback)
    const readinessSignals = [];
    const readinessBreakdown = [];

    if (resumeScore !== null) {
      readinessSignals.push(resumeScore);
      readinessBreakdown.push({ label: 'Resume Quality', score: resumeScore, color: 'bg-blue-600' });
    }
    if (latestSkillGap) {
      readinessSignals.push(latestSkillGap.overallReadinessScore);
      readinessBreakdown.push({
        label: `Skill Match (${latestSkillGap.targetCompany})`,
        score: latestSkillGap.overallReadinessScore,
        color: 'bg-emerald-600',
      });
    }
    if (totalPlans > 0) {
      readinessSignals.push(overallProgress);
      readinessBreakdown.push({
        label: 'Sprint Task Progress',
        score: overallProgress,
        color: 'bg-indigo-600',
      });
    }
    if (avgInterviewScore !== null) {
      readinessSignals.push(avgInterviewScore);
      readinessBreakdown.push({
        label: 'Mock Interview Performance',
        score: avgInterviewScore,
        color: 'bg-purple-600',
      });
    }

    const readinessScore =
      readinessSignals.length > 0
        ? Math.round(readinessSignals.reduce((a, b) => a + b, 0) / readinessSignals.length)
        : null;

    // Real actionable next steps derived from missing user state
    const recommendedActions = [];
    if (!latestResume) {
      recommendedActions.push({
        id: 'rec-resume',
        title: 'Upload your resume PDF',
        description: 'Extract verified technical skills and unlock personalized sprint planning.',
        priority: 'High',
        route: '/app/resume',
        cta: 'Upload Resume',
      });
    }
    if (!hasAcademicProfile) {
      recommendedActions.push({
        id: 'rec-profile',
        title: 'Add your CGPA & branch in Profile',
        description: `Calculate exact eligibility across all ${totalCompanies} campus recruiters.`,
        priority: 'High',
        route: '/app/profile',
        cta: 'Update Profile',
      });
    }
    if (totalPlans === 0) {
      recommendedActions.push({
        id: 'rec-sprint',
        title: 'Generate a 7-Day or 15-Day Company Sprint',
        description: 'Build a personalized day-by-day preparation roadmap tailored to your target company.',
        priority: 'High',
        route: '/app/preparation',
        cta: 'Create Sprint',
      });
    } else if (activeSprint && activeSprint.progressPercentage < 100) {
      recommendedActions.push({
        id: 'rec-resume-sprint',
        title: `Continue Day ${activeSprint.currentDay}: ${activeSprint.company}`,
        description: `${activeSprint.completedTasks}/${activeSprint.totalTasks} tasks completed (${activeSprint.progressPercentage}%).`,
        priority: 'Medium',
        route: `/app/preparation/${activeSprint.id}`,
        cta: 'Resume Sprint',
      });
    }
    if (jdCount === 0) {
      recommendedActions.push({
        id: 'rec-jd',
        title: 'Analyze a Job Description',
        description: 'Run deterministic JD parsing and skill-gap analysis against your resume.',
        priority: 'Medium',
        route: '/app/job-description',
        cta: 'Analyze JD',
      });
    }
    if (totalInterviews === 0) {
      recommendedActions.push({
        id: 'rec-interview',
        title: 'Take an AI Mock Technical Interview',
        description: 'Practice timed company questions with instant AI feedback and rubrics.',
        priority: 'Medium',
        route: '/app/interview',
        cta: 'Start Mock Interview',
      });
    }

    // Real recent activities from MongoDB records
    const recentActivities = [];
    if (latestResume) {
      recentActivities.push({
        id: `act-res-${latestResume._id}`,
        type: 'resume',
        title: `Parsed resume: ${latestResume.fileInfo?.fileName || 'Resume PDF'}`,
        meta: `Quality Score: ${resumeScore ?? 0}% • ${verifiedSkillsCount} skills extracted`,
        timestamp: latestResume.createdAt,
      });
    }
    if (latestSkillGap) {
      recentActivities.push({
        id: `act-sg-${latestSkillGap._id}`,
        type: 'skill_gap',
        title: `Skill gap analyzed for ${latestSkillGap.targetCompany} (${latestSkillGap.targetRole})`,
        meta: `Match Score: ${latestSkillGap.overallReadinessScore}% • ${latestSkillGap.missingCriticalSkills?.length || 0} critical gaps`,
        timestamp: latestSkillGap.createdAt,
      });
    }
    for (const plan of plans.slice(0, 3)) {
      recentActivities.push({
        id: `act-plan-${plan._id}`,
        type: 'preparation',
        title: `${plan.durationDays}-Day Sprint: ${plan.company} (${plan.role})`,
        meta: `${plan.completedTasks}/${plan.totalTasks} tasks completed (${plan.progressPercentage}%)`,
        timestamp: plan.updatedAt || plan.createdAt,
      });
    }
    for (const jd of recentJDs.slice(0, 2)) {
      recentActivities.push({
        id: `act-jd-${jd._id}`,
        type: 'jd',
        title: `Analyzed JD: ${jd.company} — ${jd.role}`,
        meta: `${jd.extractedRequirements?.mustHaveSkills?.length || 0} mandatory skills identified`,
        timestamp: jd.createdAt,
      });
    }
    for (const interview of interviews.slice(0, 2)) {
      recentActivities.push({
        id: `act-int-${interview._id}`,
        type: 'interview',
        title: `Mock Interview: ${interview.company} (${interview.interviewType})`,
        meta:
          interview.overallScore !== null
            ? `Overall Score: ${interview.overallScore}% • ${interview.status === 'completed' ? 'Completed' : 'In Progress'}`
            : `Started session • ${interview.questions?.length || 0} questions`,
        timestamp: interview.updatedAt || interview.createdAt,
      });
    }

    recentActivities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      success: true,
      data: {
        user: {
          name: user.name,
          targetCompany: user.targetCompany || null,
          targetRole: user.targetRole || null,
          cgpa: user.cgpa || null,
          degree: user.degree || null,
        },
        catalog: {
          totalCompanies,
          totalRoles,
          eligibleCompanies: hasAcademicProfile ? eligibleCompanyNames.size : null,
          eligibleRoles: hasAcademicProfile ? eligibleRolesCount : null,
          hasAcademicProfile,
        },
        resume: {
          hasResume: Boolean(latestResume),
          resumeScore,
          verifiedSkillsCount,
          fileName: latestResume?.fileInfo?.fileName || null,
          uploadDate: latestResume?.fileInfo?.uploadDate || null,
        },
        analysis: {
          jdCount,
          skillGapCount,
          latestSkillGapScore: latestSkillGap?.overallReadinessScore ?? null,
          latestSkillGapCompany: latestSkillGap?.targetCompany || null,
          missingCriticalCount: latestSkillGap?.missingCriticalSkills?.length ?? 0,
        },
        preparation: {
          totalPlans,
          activePlansCount: activePlans.length,
          completedPlansCount: completedPlans,
          totalTasks,
          completedTasks,
          overallProgress,
          activeSprint,
          recentPlans: plans.slice(0, 4).map((p) => ({
            id: p._id.toString(),
            title: p.title,
            company: p.company,
            role: p.role,
            durationDays: p.durationDays,
            completedTasks: p.completedTasks,
            totalTasks: p.totalTasks,
            progressPercentage: p.progressPercentage,
            status: p.status,
            currentDay: p.currentDay,
          })),
        },
        interview: {
          totalSessions: totalInterviews,
          completedSessions: completedInterviewsCount,
          averageScore: avgInterviewScore,
          recentSessions: interviews.slice(0, 3).map((i) => ({
            id: i._id.toString(),
            company: i.company,
            role: i.role,
            interviewType: i.interviewType,
            difficulty: i.difficulty,
            status: i.status,
            overallScore: i.overallScore,
            technicalScore: i.technicalScore,
            commScore: i.commScore,
            date: i.createdAt,
          })),
        },
        readinessScore,
        readinessBreakdown,
        recommendedActions,
        recentActivities: recentActivities.slice(0, 6),
      },
    });
  } catch (error) {
    next(error);
  }
};
