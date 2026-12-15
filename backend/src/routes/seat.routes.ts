import { Router } from 'express';
import {
  createSeat,
  deleteSeat,
  getSeats,
  updateSeat,
} from '../controllers/seat.controller.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';

export const seatRouter = Router();

seatRouter.get('/', getSeats);
seatRouter.post('/', authenticate, requireAdmin, createSeat);
seatRouter.patch('/:id', authenticate, requireAdmin, updateSeat);
seatRouter.delete('/:id', authenticate, requireAdmin, deleteSeat);
