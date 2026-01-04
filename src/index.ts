import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';
import { env } from './config/env';
import notificationRoutes from './routes/notification.routes';
import emailRoutes from './routes/email.routes';
import { errorResponse } from './utils/helpers/responseFormatter';
import { emailHelper } from './utils/helpers/emailHelper';

const app = new Hono();

// Middleware
app.use('*', logger());
app.use('*', prettyJSON());
// app.use(
//   '*',
//   cors({
//     origin: env.ALLOWED_ORIGINS,
//     credentials: true,
//   })
// );

// Health check
app.get('/', (c) => {
  return c.json({
    service: 'Grably Notification Service',
    version: '1.0.0',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.route('/api/notifications', notificationRoutes);
app.route('/api/email', emailRoutes);

// 404 handler
app.notFound((c) => {
  return errorResponse(c, 'Route not found', undefined, 404);
});

// Error handler
app.onError((err, c) => {
  console.error('Unhandled error:', err);
  return errorResponse(c, 'Internal server error', err.message, 500);
});

// Start server
const port = env.PORT;
const host = env.HOST;

console.log(`🚀 Grably Notification Service starting...`);
console.log(`📝 Environment: ${env.NODE_ENV}`);
console.log(`🌐 Server running at http://${host}:${port}`);

// Verify email connection on startup (non-blocking)
emailHelper.verifyConnection().catch((err) => {
  console.warn('⚠️  Email verification failed:', err.message);
});

export default {
  port,
  hostname: host,
  fetch: app.fetch,
};
