import { Router } from 'express';
import { changePassword, profile, updateProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protect);
router.get('/profile', profile);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);
export default router;
