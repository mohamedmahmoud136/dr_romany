import { Router } from 'express';
import { getReservations, createReservation, updateReservationStatus } from '../controllers/reservations.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';

const router = Router();

router.use(authenticate);

router.get('/', getReservations);
router.post('/', requireRole('student', 'employee'), createReservation);
router.patch('/:id/status', updateReservationStatus);

export default router;
