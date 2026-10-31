import { Router } from 'express';
import { categories, monthly, summary } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protect);
router.get('/summary', summary);
router.get('/monthly', monthly);
router.get('/categories', categories);
export default router;
