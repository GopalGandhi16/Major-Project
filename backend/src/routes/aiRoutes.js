import express from 'express';
import { chatWithPlacementAI } from '../controllers/aiController.js';

const router = express.Router();

// POST /api/v1/ai/chat - RAG-grounded LLM QA with source citations
router.post('/chat', chatWithPlacementAI);

export default router;
