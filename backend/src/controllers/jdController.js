import JobDescription from '../models/JobDescription.js';
import { parseJobDescriptionText } from '../utils/jdParser.js';

/**
 * @desc    Analyze job description text and persist to MongoDB
 * @route   POST /api/v1/jd/analyze
 * @access  Private (Protected by JWT)
 */
export const analyzeJobDescription = async (req, res, next) => {
  try {
    const { rawContent, company = 'Target Company', role = 'Software Development Engineer' } = req.body;

    if (!rawContent || typeof rawContent !== 'string' || rawContent.trim().length < 25) {
      return res.status(400).json({
        success: false,
        message: 'Job description text is too short or empty. Please provide a detailed job posting (minimum 25 characters).',
      });
    }

    // Parse JD text safely using placement taxonomy and section-aware heuristics
    const extractedRequirements = parseJobDescriptionText(rawContent, { company, role });

    // Persist to MongoDB associated with the authenticated user
    const newJd = await JobDescription.create({
      user: req.user._id,
      company: company.trim() || 'Target Company',
      role: role.trim() || 'Software Development Engineer',
      rawContent: rawContent.trim(),
      extractedRequirements,
    });

    return res.status(201).json({
      success: true,
      message: 'Job description analyzed and saved successfully',
      data: newJd.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's previously analyzed job descriptions
 * @route   GET /api/v1/jd
 * @access  Private (Protected by JWT)
 */
export const getRecentJDs = async (req, res, next) => {
  try {
    const jds = await JobDescription.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    return res.status(200).json({
      success: true,
      count: jds.length,
      data: jds.map((j) => j.toSafeObject()),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get specific job description by ID (enforcing user ownership)
 * @route   GET /api/v1/jd/:id
 * @access  Private (Protected by JWT)
 */
export const getJdById = async (req, res, next) => {
  try {
    const jd = await JobDescription.findById(req.params.id);

    if (!jd) {
      return res.status(404).json({
        success: false,
        message: 'Job description not found',
      });
    }

    // Ownership check
    if (jd.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not have permission to view this job description',
      });
    }

    return res.status(200).json({
      success: true,
      data: jd.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete job description (enforcing user ownership)
 * @route   DELETE /api/v1/jd/:id
 * @access  Private (Protected by JWT)
 */
export const deleteJd = async (req, res, next) => {
  try {
    const jd = await JobDescription.findById(req.params.id);

    if (!jd) {
      return res.status(404).json({
        success: false,
        message: 'Job description not found',
      });
    }

    // Ownership check
    if (jd.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not have permission to delete this job description',
      });
    }

    await jd.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Job description deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
