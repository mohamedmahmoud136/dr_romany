import { Router } from 'express';
import { getComplaints, createComplaint, getComplaintById, updateComplaintStatus } from '../controllers/complaints.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';

const router = Router();

router.use(authenticate);

router.get('/', getComplaints);
router.post('/', requireRole('student', 'employee'), createComplaint);
router.get('/:id', getComplaintById);
router.patch('/:id/status', requireRole('admin'), updateComplaintStatus);

export default router;
