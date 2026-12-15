import 'dotenv/config';

// Read and validate process configuration shared by the backend entry points.
const port = Number(process.env.PORT ?? 3000);
const configuredTokenSecret = process.env.AUTH_TOKEN_SECRET?.trim();

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

if (
  process.env.NODE_ENV === 'production' &&
  (!configuredTokenSecret || configuredTokenSecret.length < 32)
) {
  throw new Error(
    'AUTH_TOKEN_SECRET must contain at least 32 characters in production.',
  );
}

export const env = {
  port,
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
  authTokenSecret:
    configuredTokenSecret ?? 'transylvania-train-development-secret-change-me',
  authTokenTtlSeconds: 8 * 60 * 60,
};
