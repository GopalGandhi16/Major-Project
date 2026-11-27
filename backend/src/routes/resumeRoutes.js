import express from 'express';
import {
  uploadResume,
  getLatestResume,
  getResumeById,
} from '../controllers/resumeController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// All resume routes are protected by JWT auth
router.use(protect);

router.post('/upload', upload.single('file'), uploadResume);
router.get('/latest', getLatestResume);
router.get('/:id', getResumeById);

export default router;
