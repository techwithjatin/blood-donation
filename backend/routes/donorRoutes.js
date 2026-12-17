import express from 'express';
import {
  searchDonors,
  getDonorProfile,
  toggleAvailability,
  getIncomingRequests,
  respondToRequest,
  getDonationHistory,
  logDonation,
} from '../controllers/donorController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public donor search endpoint
router.get('/', searchDonors);

// Protected routes for Donors
router.get('/profile', protect, authorize('DONOR'), getDonorProfile);
router.put('/availability', protect, authorize('DONOR'), toggleAvailability);
router.get('/requests', protect, authorize('DONOR'), getIncomingRequests);
router.post('/respond', protect, authorize('DONOR'), respondToRequest);
router.get('/history', protect, authorize('DONOR'), getDonationHistory);
router.post('/history', protect, authorize('DONOR'), logDonation);

export default router;

