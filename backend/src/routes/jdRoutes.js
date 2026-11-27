import express from 'express';
import {
  analyzeJobDescription,
  getRecentJDs,
  getJdById,
  deleteJd,
} from '../controllers/jdController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All JD routes require JWT authentication
router.use(protect);

router.post('/analyze', analyzeJobDescription);
router.get('/', getRecentJDs);
router.get('/:id', getJdById);
router.delete('/:id', deleteJd);

export default router;
