import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

// Non-public storage directory
const uploadDir = path.resolve(process.cwd(), 'uploads/resumes');

// Ensure directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer disk storage configuration with safe random filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
    cb(null, `resume-${uniqueSuffix}.pdf`);
  },
});

// File filter checking extension and MIME type
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext !== '.pdf') {
    return cb(new Error('Invalid file type: Only PDF (.pdf) documents are allowed'), false);
  }

  if (file.mimetype !== 'application/pdf') {
    return cb(new Error('Invalid MIME type: Uploaded file must be application/pdf'), false);
  }

  cb(null, true);
};

// 5 MB strict limit
export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter,
});

/**
 * Validates actual binary content for PDF magic number (%PDF-)
 * Prevents disguised files (e.g., an .exe or .html renamed to .pdf)
 */
export const validatePdfMagicNumber = async (filePath) => {
  try {
    const handle = await fs.promises.open(filePath, 'r');
    const buffer = Buffer.alloc(5);
    await handle.read(buffer, 0, 5, 0);
    await handle.close();

    const magic = buffer.toString('ascii');
    return magic === '%PDF-';
  } catch (err) {
    return false;
  }
};

/**
 * Utility to safely clean up uploaded files
 */
export const removeFile = async (filePath) => {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
  } catch (err) {
    console.error('Failed to remove temporary file:', filePath, err.message);
  }
};

export default upload;
