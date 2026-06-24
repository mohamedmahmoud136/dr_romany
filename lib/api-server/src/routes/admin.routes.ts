import { Router } from 'express';
import {
  getUsers, createUser, updateUser, toggleUserActive, deleteUser,
  getStats, getRecentActivity,
  getApprovals,
  getReportSummary, getReportActivity, getRequestsByType, getComplaintsByCategory,
  getAllCourses, enrollStudent
} from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';

const router = Router();

router.use(authenticate);
router.use(requireRole('admin'));

// User Management
router.get('/users', getUsers);
router.post('/users', createUser);
router.patch('/users/:id', updateUser);
router.patch('/users/:id/toggle-active', toggleUserActive);
router.delete('/users/:id', deleteUser);

// Dashboard
router.get('/stats', getStats);
router.get('/recent-activity', getRecentActivity);

// Approvals (combined pending items)
router.get('/approvals', getApprovals);

// Reports
router.get('/reports/summary', getReportSummary);
router.get('/reports/activity', getReportActivity);
router.get('/reports/requests-by-type', getRequestsByType);
router.get('/reports/complaints-by-category', getComplaintsByCategory);

// Courses & Enrollments
router.get('/courses', getAllCourses);
router.post('/enroll', enrollStudent);

export default router;
