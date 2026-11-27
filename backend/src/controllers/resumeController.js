import Resume from '../models/Resume.js';
import { parseResumePdf } from '../utils/resumeParser.js';
import { validatePdfMagicNumber, removeFile } from '../middleware/upload.js';

// Format bytes into KB/MB string
const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 KB';
  const k = 1024;
  if (bytes < k * 1024) {
    return `${Math.round(bytes / k)} KB`;
  }
  return `${(bytes / (k * k)).toFixed(1)} MB`;
};

/**
 * @desc    Upload and parse PDF resume
 * @route   POST /api/resume/upload
 * @access  Private (Protected by JWT)
 */
export const uploadResume = async (req, res, next) => {
  const file = req.file;

  if (!file) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a PDF resume file to upload',
    });
  }

  try {
    // 1. Verify actual binary content starts with %PDF-
    const isMagicValid = await validatePdfMagicNumber(file.path);
    if (!isMagicValid) {
      await removeFile(file.path);
      return res.status(400).json({
        success: false,
        message: 'Invalid file content: The file is corrupted or not a valid PDF document',
      });
    }

    // 2. Parse PDF contents with error handling
    let parsedData;
    try {
      parsedData = await parseResumePdf(file.path, {
        fileName: file.originalname,
        fileSize: formatFileSize(file.size),
      });
    } catch (parseErr) {
      // Clean up file if parsing fails
      await removeFile(file.path);
      console.error('Resume parsing failure:', parseErr.message);

      return res.status(422).json({
        success: false,
        message: parseErr.message || 'Failed to extract text from the uploaded PDF',
      });
    }

    // 3. Persist valid resume in MongoDB associated with authenticated user
    const newResume = await Resume.create({
      user: req.user._id,
      storagePath: file.path,
      rawText: parsedData.rawText,
      fileInfo: parsedData.fileInfo,
      skillsByCategory: parsedData.skillsByCategory,
      projects: parsedData.projects,
      experience: parsedData.experience,
      education: parsedData.education,
      analysisSummary: parsedData.analysisSummary,
      isSuccess: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Resume parsed and saved successfully',
      data: newResume.toSafeObject(),
    });
  } catch (error) {
    await removeFile(file.path);
    next(error);
  }
};

/**
 * @desc    Get latest successfully parsed resume for authenticated user
 * @route   GET /api/resume/latest
 * @access  Private (Protected by JWT)
 */
export const getLatestResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      user: req.user._id,
      isSuccess: true,
    }).sort({ createdAt: -1 });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'No resume found for this user',
      });
    }

    return res.status(200).json({
      success: true,
      data: resume.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get resume by ID (enforcing user ownership)
 * @route   GET /api/resume/:id
 * @access  Private
 */
export const getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found',
      });
    }

    // Enforce ownership: user can only access their own resume
    if (resume.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not have permission to view this resume',
      });
    }

    return res.status(200).json({
      success: true,
      data: resume.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};
