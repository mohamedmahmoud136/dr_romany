import { Router } from 'express';
import { getQuestions, createQuestion, updateQuestion, deleteQuestion, createQuestionsBulk } from '../controllers/question-bank.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role-guard.js';

const router = Router();

router.use(authenticate);
router.use(requireRole('faculty'));

router.get('/', getQuestions);
router.post('/', createQuestion);
router.post('/bulk', createQuestionsBulk);
router.put('/:id', updateQuestion);
router.delete('/:id', deleteQuestion);

export default router;
