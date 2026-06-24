import { Router } from 'express';
import { getMeetings, createMeeting, getMeetingById, updateMeeting } from '../controllers/meetings.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';

const router = Router();

router.use(authenticate);

router.get('/', requireRole('faculty', 'admin'), getMeetings);
router.post('/', requireRole('faculty', 'admin'), createMeeting);
router.get('/:id', requireRole('faculty', 'admin'), getMeetingById);
router.patch('/:id', requireRole('admin'), updateMeeting);

export default router;
