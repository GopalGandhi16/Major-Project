import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  getPreparationCatalog,
  generatePlan,
  getPlans,
  getPlanById,
  toggleTaskCompletion,
  deletePlan,
} from '../controllers/preparationController.js';

const router = express.Router();

// Public/authenticated helper to browse 103 companies & roles
router.get('/catalog', getPreparationCatalog);

// Protected routes (require JWT auth)
router.use(protect);

router.post('/generate', generatePlan);
router.get('/', getPlans);
router.get('/:id', getPlanById);
router.patch('/:id/tasks/:taskId', toggleTaskCompletion);
router.delete('/:id', deletePlan);

export default router;
