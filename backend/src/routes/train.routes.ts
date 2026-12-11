import { Router } from 'express';
import {
  createTrain,
  deactivateTrain,
  activateTrain,
  getTrainById,
  getTrains,
  updateTrain,
} from '../controllers/train.controller.js';

export const trainRouter = Router();

trainRouter.get('/', getTrains);
trainRouter.get('/:id', getTrainById);
trainRouter.post('/', createTrain);
trainRouter.patch('/:id', updateTrain);
trainRouter.post('/:id/deactivate', deactivateTrain);
trainRouter.post('/:id/activate', activateTrain);
