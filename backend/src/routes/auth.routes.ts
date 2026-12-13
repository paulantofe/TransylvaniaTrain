import { Router } from 'express';
import {
  getCurrentUser,
  login,
  register,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

export const authRouter = Router();

authRouter.post('/login', login);
authRouter.post('/register', register);
authRouter.get('/me', authenticate, getCurrentUser);
