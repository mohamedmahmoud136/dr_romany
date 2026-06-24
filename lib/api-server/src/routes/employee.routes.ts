import { Router } from 'express';
import { getEmployeeStats } from '../controllers/employee.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';

const router = Router();

router.use(authenticate);
router.use(requireRole('employee'));

router.get('/stats', getEmployeeStats);

export default router;
