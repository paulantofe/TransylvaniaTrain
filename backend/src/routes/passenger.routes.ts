import { Router } from 'express';
import {
  createPassenger,
  deletePassenger,
  getPassengerById,
  getPassengers,
  updatePassenger,
} from '../controllers/passenger.controller.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';

export const passengerRouter = Router();

passengerRouter.get('/', authenticate, requireAdmin, getPassengers);
passengerRouter.get('/:id', authenticate, requireAdmin, getPassengerById);
passengerRouter.post('/', createPassenger);
passengerRouter.patch('/:id', authenticate, requireAdmin, updatePassenger);
passengerRouter.delete('/:id', authenticate, requireAdmin, deletePassenger);
