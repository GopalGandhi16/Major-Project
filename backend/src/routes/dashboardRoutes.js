import express from 'express';
import { protect } from '../middleware/auth.js';
import { getDashboardSummary } from '../controllers/dashboardController.js';

const router = express.Router();

// GET /api/v1/dashboard - Dynamic authenticated dashboard summary
router.get('/', protect, getDashboardSummary);

export default router;
