import express from 'express';
import { registerUser, updateMyDetails } from './usersController.js';
import { validateRegistration } from '../../middleware/validators.js';
import protect from '../../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', validateRegistration, registerUser);
router.put('/me', protect, updateMyDetails);

export default router;
