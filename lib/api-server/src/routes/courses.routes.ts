import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';
import { getCourses, createCourse, getCourseStudents, updateGrades, deleteCourse } from '../controllers/courses.controller.js';

const router = Router();

router.use(authenticate);

// Faculty & Admin endpoints
router.get('/', requireRole('faculty', 'admin'), getCourses);
router.post('/', requireRole('faculty'), createCourse);
router.get('/:id/students', requireRole('faculty', 'admin'), getCourseStudents);
router.patch('/:id/grades', requireRole('faculty'), updateGrades);
router.delete('/:id', requireRole('faculty'), deleteCourse);

export default router;
