import express from 'express';
import {
  startSession,
  getSessions,
  getSessionById,
  evaluateAnswer,
  deleteSession,
} from '../controllers/interviewController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All interview routes require authenticated student session
router.use(protect);

router.route('/start').post(startSession);
router.route('/sessions').get(getSessions);
router.route('/sessions/:id').get(getSessionById).delete(deleteSession);
router.route('/sessions/:id/evaluate').post(evaluateAnswer);

export default router;
