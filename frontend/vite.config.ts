import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configure Vite for the React frontend during development and production builds.
export default defineConfig({
  plugins: [react()],
});
