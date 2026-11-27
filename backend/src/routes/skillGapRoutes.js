import express from 'express';
import {
  analyzeSkillGap,
  getLatestSkillGap,
  getSkillGapHistory,
  getSkillGapById,
} from '../controllers/skillGapController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All skill-gap routes require JWT authentication
router.use(protect);

router.post('/analyze', analyzeSkillGap);
router.get('/latest', getLatestSkillGap);
router.get('/history', getSkillGapHistory);
router.get('/:id', getSkillGapById);

export default router;
