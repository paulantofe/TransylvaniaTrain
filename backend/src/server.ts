import { createApp } from './app.js';
import { env } from './config/env.js';

// Start the backend HTTP server after application configuration is complete.
const app = createApp();

app.listen(env.port, () => {
  console.log(`TransylvaniaTrain backend listening on port ${env.port}`);
});
