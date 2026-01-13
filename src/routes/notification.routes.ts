import { Hono } from 'hono';
import { authMiddleware } from '../middleware/auth';
import { notificationController } from '../controllers/notification.controller';

const notificationRoutes = new Hono();

// Send notification (could be admin/system only - add additional auth if needed)
notificationRoutes.post(
  '/send', 
  // authMiddleware, 
  notificationController.sendNotification
);

// User notification endpoints
notificationRoutes.get('/', authMiddleware, notificationController.getUserNotifications);
notificationRoutes.get('/:id', authMiddleware, notificationController.getNotificationById);
notificationRoutes.patch('/:id/read', authMiddleware, notificationController.markAsRead);
notificationRoutes.delete('/:id', authMiddleware, notificationController.deleteNotification);

// Notification preferences
notificationRoutes.get('/preferences/me', authMiddleware, notificationController.getPreferences);
notificationRoutes.put('/preferences/me', authMiddleware, notificationController.updatePreferences);

// Device tokens
notificationRoutes.post('/devices/register', authMiddleware, notificationController.registerDeviceToken);
notificationRoutes.get('/devices/me', authMiddleware, notificationController.getDeviceTokens);

export default notificationRoutes;
