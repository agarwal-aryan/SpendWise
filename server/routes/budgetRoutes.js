import { Router } from 'express';
import { deleteBudget, listBudgets, saveBudget, updateBudget } from '../controllers/budgetController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protect);
router.route('/').get(listBudgets).post(saveBudget);
router.put('/:id', updateBudget);
router.delete('/:id', deleteBudget);
export default router;
