import express from 'express';
import {
  getAdminStats,
  getAllUsers,
  toggleUserStatus,
  toggleUserVerification,
  getAdminRequests,
  getHospitals,
  addHospital,
  toggleHospitalVerification,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Publicly read verified hospitals for request forms
router.get('/hospitals', getHospitals);

// Protect all other admin endpoints
router.use(protect);
router.use(authorize('ADMIN'));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.put('/users/:id/status', toggleUserStatus);
router.put('/users/:id/verify', toggleUserVerification);
router.get('/requests', getAdminRequests);
router.post('/hospitals', addHospital);
router.put('/hospitals/:id/verify', toggleHospitalVerification);

export default router;

