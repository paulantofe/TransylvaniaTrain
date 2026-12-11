import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { healthRouter } from './routes/health.routes.js';
import { trainRouter } from './routes/train.routes.js';

// Assemble the Express application without starting the network listener.
export function createApp() {
  const app = express();

  app.use(cors({ origin: env.frontendOrigin }));
  app.use(express.json());
  app.use('/health', healthRouter);
  app.use('/api/trains', trainRouter);
  app.use(errorMiddleware);

  return app;
}
