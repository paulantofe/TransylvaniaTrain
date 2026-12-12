import { Router } from 'express';
import {
  createDeparture,
  deleteDeparture,
  getDepartureById,
  getDepartures,
  updateDeparture,
} from '../controllers/departure.controller.js';

export const departureRouter = Router();

departureRouter.get('/', getDepartures);
departureRouter.get('/:id', getDepartureById);
departureRouter.post('/', createDeparture);
departureRouter.patch('/:id', updateDeparture);
departureRouter.delete('/:id', deleteDeparture);
