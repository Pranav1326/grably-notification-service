import { Hono } from 'hono';
import { authMiddleware } from '../middleware/auth';
import { notificationController } from '../controllers/notification.controller';
import { adminNotificationController } from '../controllers/admin.notification.controller';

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

// Admin routes for managing notifications
notificationRoutes.get('/admin/types', adminNotificationController.getNotificationTypes);
notificationRoutes.get('/admin/types/:id', adminNotificationController.getNotificationType);
notificationRoutes.post('/admin/types', adminNotificationController.createNotificationType);
notificationRoutes.put('/admin/types/:id', adminNotificationController.updateNotificationType);
notificationRoutes.delete('/admin/types/:id', adminNotificationController.deleteNotificationType);

notificationRoutes.get('/admin/messages', adminNotificationController.getNotificationMessages);
notificationRoutes.get('/admin/messages/:id', adminNotificationController.getNotificationMessage);
notificationRoutes.post('/admin/messages', adminNotificationController.createNotificationMessage);
notificationRoutes.put('/admin/messages/:id', adminNotificationController.updateNotificationMessage);
notificationRoutes.delete('/admin/messages/:id', adminNotificationController.deleteNotificationMessage);

export default notificationRoutes;
