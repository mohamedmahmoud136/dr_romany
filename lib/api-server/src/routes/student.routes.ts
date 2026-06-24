import { Router } from 'express';
import { getStudentStats, getStudentCourses } from '../controllers/student.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';

const router = Router();

router.use(authenticate);
router.use(requireRole('student'));

router.get('/stats', getStudentStats);
router.get('/courses', getStudentCourses);

export default router;
