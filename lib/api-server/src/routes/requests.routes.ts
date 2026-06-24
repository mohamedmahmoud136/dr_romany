import { Router } from 'express';
import { getRequests, createRequest, getRequestById, updateRequestStatus } from '../controllers/requests.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';

const router = Router();

router.use(authenticate);

router.get('/', getRequests);
router.post('/', requireRole('student', 'employee'), createRequest);
router.get('/:id', getRequestById);
router.patch('/:id/status', requireRole('admin'), updateRequestStatus);

export default router;
