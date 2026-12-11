import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.js';

// Define operational endpoints that can be used by local and hosted checks.
export const healthRouter = Router();

healthRouter.get('/', getHealth);
