import { Router } from 'express';
import {
  deleteTrain,
  createTrain,
  deactivateTrain,
  activateTrain,
  getTrainById,
  getTrains,
  updateTrain,
} from '../controllers/train.controller.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';

export const trainRouter = Router();

trainRouter.get('/', getTrains);
trainRouter.get('/:id', getTrainById);
trainRouter.post('/', authenticate, requireAdmin, createTrain);
trainRouter.patch('/:id', authenticate, requireAdmin, updateTrain);
trainRouter.delete('/:id', authenticate, requireAdmin, deleteTrain);
trainRouter.post(
  '/:id/deactivate',
  authenticate,
  requireAdmin,
  deactivateTrain,
);
trainRouter.post('/:id/activate', authenticate, requireAdmin, activateTrain);
