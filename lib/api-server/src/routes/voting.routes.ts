import { Router } from 'express';
import { getVotingItems, createVotingItem, getVotingItemById, castVote } from '../controllers/voting.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';

const router = Router();

router.use(authenticate);

router.get('/', requireRole('faculty', 'admin'), getVotingItems);
router.post('/', requireRole('admin'), createVotingItem);
router.get('/:id', requireRole('faculty', 'admin'), getVotingItemById);
router.post('/:id/vote', requireRole('faculty'), castVote);

export default router;
