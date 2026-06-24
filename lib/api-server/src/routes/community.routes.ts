import { Router } from 'express';
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  getTrainingCourses,
  createTrainingCourse,
  updateTrainingCourse,
  deleteTrainingCourse,
} from '../controllers/community.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';

const router = Router();

// ── Announcements (GET is public) ──────────────────────────────────
router.get('/announcements', getAnnouncements);
router.post('/announcements', authenticate, requireRole('admin'), createAnnouncement);
router.patch('/announcements/:id', authenticate, requireRole('admin'), updateAnnouncement);
router.delete('/announcements/:id', authenticate, requireRole('admin'), deleteAnnouncement);

// ── Forum Posts (all require auth) ─────────────────────────────────
router.get('/posts', authenticate, getPosts);
router.get('/posts/:id', authenticate, getPostById);
router.post('/posts', authenticate, requireRole('admin'), createPost);
router.patch('/posts/:id', authenticate, requireRole('admin'), updatePost);
router.delete('/posts/:id', authenticate, requireRole('admin'), deletePost);

// ── Training Courses (GET is public) ───────────────────────────────
router.get('/training', getTrainingCourses);
router.post('/training', authenticate, requireRole('admin'), createTrainingCourse);
router.patch('/training/:id', authenticate, requireRole('admin'), updateTrainingCourse);
router.delete('/training/:id', authenticate, requireRole('admin'), deleteTrainingCourse);

export default router;
