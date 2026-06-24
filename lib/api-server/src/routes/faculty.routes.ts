import { Router } from 'express';
import { getFacultyStats, getFacultyStudents } from '../controllers/faculty.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';

const router = Router();

router.use(authenticate);
router.use(requireRole('faculty', 'admin'));

router.get('/stats', getFacultyStats);
router.get('/students', getFacultyStudents);

export default router;
