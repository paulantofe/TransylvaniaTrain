import { Router } from 'express';
import {
  createBooking,
  getBookingById,
  getBookings,
} from '../controllers/booking.controller.js';
import {
  authenticate,
  authenticateOptional,
} from '../middlewares/auth.middleware.js';

export const bookingRouter = Router();

bookingRouter.get('/', authenticate, getBookings);
bookingRouter.get('/:id', authenticate, getBookingById);
bookingRouter.post('/', authenticateOptional, createBooking);
