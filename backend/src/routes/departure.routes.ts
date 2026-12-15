import { Router } from 'express';
import {
  createDeparture,
  deleteDeparture,
  getDepartureById,
  getDepartures,
  updateDeparture,
} from '../controllers/departure.controller.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';

export const departureRouter = Router();

departureRouter.get('/', getDepartures);
departureRouter.get('/:id', getDepartureById);
departureRouter.post('/', authenticate, requireAdmin, createDeparture);
departureRouter.patch('/:id', authenticate, requireAdmin, updateDeparture);
departureRouter.delete('/:id', authenticate, requireAdmin, deleteDeparture);
