import { Router } from 'express';
import { getDecisions, createDecision, updateDecisionStatus, deleteDecision } from '../controllers/decisions.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';

const router = Router();

router.use(authenticate);

router.get('/', getDecisions);
router.post('/', requireRole('admin'), createDecision);
router.patch('/:id', requireRole('admin'), updateDecisionStatus);
router.delete('/:id', requireRole('admin'), deleteDecision);

export default router;
