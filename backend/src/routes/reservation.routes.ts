import { Router } from 'express';
import {
  cancelReservation,
  getReservationById,
  getReservationQr,
  getReservationQrByToken,
  validateReservation,
} from '../controllers/reservation.controller.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';

export const reservationRouter = Router();

reservationRouter.post(
  '/validate',
  authenticate,
  requireAdmin,
  validateReservation,
);
reservationRouter.post('/qr', getReservationQrByToken);
reservationRouter.get('/:id', authenticate, getReservationById);
reservationRouter.get('/:id/qr', authenticate, getReservationQr);
reservationRouter.post('/:id/cancel', authenticate, cancelReservation);
