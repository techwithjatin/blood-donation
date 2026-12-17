import express from 'express';
import {
  createRequest,
  getAllRequests,
  getMyRequests,
  getRequestById,
  updateRequestStatus,
} from '../controllers/requestController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Specific protected routes
router.post('/', protect, createRequest);
router.get('/user/my', protect, getMyRequests);

// Public routes & parameterized routes
router.get('/', getAllRequests);
router.get('/:id', getRequestById);
router.put('/:id/status', protect, updateRequestStatus);

export default router;

