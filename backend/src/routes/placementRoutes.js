import express from 'express';
import {
  getCompanies,
  getCompanyById,
  searchPlacement,
  checkEligibility
} from '../controllers/placementController.js';

const router = express.Router();

// GET /api/v1/placement/companies - List all 103 companies & 128 roles with filtering
router.get('/companies', getCompanies);

// GET /api/v1/placement/company/:id - Detailed profile for a specific company role
router.get('/company/:id', getCompanyById);

// POST /api/v1/placement/search - Semantic AI vector search across ChromaDB
router.post('/search', searchPlacement);

// POST /api/v1/placement/eligibility-check - Check student profile against company criteria
router.post('/eligibility-check', checkEligibility);

export default router;
