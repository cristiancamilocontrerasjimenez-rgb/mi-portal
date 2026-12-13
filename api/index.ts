import { createApiApp } from '../src/server/app.ts';

// Vercel Serverless Function entry point
const app = createApiApp();
export default app;
