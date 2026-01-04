import type { Context } from 'hono';
import { db } from '../db';
import { notifications, notificationPreferences, deviceTokens } from '../db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { successResponse, errorResponse } from '../utils/helpers/responseFormatter';
import type { JWTPayload } from '../middleware/auth';
import {
  sendNotificationSchema,
  updateNotificationPreferencesSchema,
  registerDeviceTokenSchema,
  // SendNotificationInput,
} from '../schemas/notification';
import { notificationDispatcher } from '../utils/helpers/notificationDispatcher';

export const notificationController = {
  // Send notification
  async sendNotification(c: Context) {
    try {
      const body = await c.req.json();
      const validatedData = sendNotificationSchema.parse(body);

      const userIds = validatedData.userIds || (validatedData.userId ? [validatedData.userId] : []);

      // Store notifications in database
      const notificationsToCreate = userIds.map(userId => ({
        userId,
        title: validatedData.title,
        body: validatedData.body,
        type: validatedData.type,
        priority: validatedData.priority,
        data: validatedData.data,
        sentAt: new Date(),
      }));

      const createdNotifications = await db
        .insert(notifications)
        .values(notificationsToCreate)
        .returning();

      // Dispatch notifications based on user preferences
      const dispatchResults = new Map();
      
      for (const userId of userIds) {
        const results = await notificationDispatcher.dispatch({
          userId,
          title: validatedData.title,
          body: validatedData.body,
          type: validatedData.type,
          templateName: validatedData.templateName,
          templateVariables: validatedData.templateVariables,
          data: validatedData.data,
        });
        
        dispatchResults.set(userId, results);
      }

      // Convert Map to object for JSON response
      const dispatchResultsObj: Record<string, any> = {};
      dispatchResults.forEach((value, key) => {
        dispatchResultsObj[key] = value;
      });

      return successResponse(
        c,
        {
          count: createdNotifications.length,
          notifications: createdNotifications,
          dispatchResults: dispatchResultsObj,
        },
        'Notifications sent successfully',
        201
      );
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return errorResponse(c, 'Validation failed', error.errors, 400);
      }
      return errorResponse(c, 'Failed to send notification', error, 500);
    }
  },

  // Get user notifications
  async getUserNotifications(c: Context) {
    try {
      const user = c.get('user') as JWTPayload;
      const limit = parseInt(c.req.query('limit') || '20');
      const offset = parseInt(c.req.query('offset') || '0');
      const unreadOnly = c.req.query('unreadOnly') === 'true';

      let query = db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, user.userId))
        .orderBy(desc(notifications.createdAt))
        .limit(limit)
        .offset(offset);

      if (unreadOnly) {
        query = db
          .select()
          .from(notifications)
          .where(
            and(
              eq(notifications.userId, user.userId),
              eq(notifications.isRead, false)
            )
          )
          .orderBy(desc(notifications.createdAt))
          .limit(limit)
          .offset(offset);
      }

      const userNotifications = await query;

      return successResponse(c, {
        notifications: userNotifications,
        count: userNotifications.length,
        limit,
        offset,
      });
    } catch (error) {
      return errorResponse(c, 'Failed to fetch notifications', error, 500);
    }
  },

  // Get notification by ID
  async getNotificationById(c: Context) {
    try {
      const user = c.get('user') as JWTPayload;
      const notificationId = c.req.param('id');

      const notification = await db
        .select()
        .from(notifications)
        .where(
          and(
            eq(notifications.id, notificationId),
            eq(notifications.userId, user.userId)
          )
        )
        .limit(1);

      if (!notification || notification.length === 0) {
        return errorResponse(c, 'Notification not found', undefined, 404);
      }

      return successResponse(c, notification[0]);
    } catch (error) {
      return errorResponse(c, 'Failed to fetch notification', error, 500);
    }
  },

  // Mark notification as read
  async markAsRead(c: Context) {
    try {
      const user = c.get('user') as JWTPayload;
      const notificationId = c.req.param('id');

      const updated = await db
        .update(notifications)
        .set({
          isRead: true,
          readAt: new Date(),
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(notifications.id, notificationId),
            eq(notifications.userId, user.userId)
          )
        )
        .returning();

      if (!updated || updated.length === 0) {
        return errorResponse(c, 'Notification not found', undefined, 404);
      }

      return successResponse(c, updated[0], 'Notification marked as read');
    } catch (error) {
      return errorResponse(c, 'Failed to update notification', error, 500);
    }
  },

  // Delete notification
  async deleteNotification(c: Context) {
    try {
      const user = c.get('user') as JWTPayload;
      const notificationId = c.req.param('id');

      const deleted = await db
        .delete(notifications)
        .where(
          and(
            eq(notifications.id, notificationId),
            eq(notifications.userId, user.userId)
          )
        )
        .returning();

      if (!deleted || deleted.length === 0) {
        return errorResponse(c, 'Notification not found', undefined, 404);
      }

      return successResponse(c, null, 'Notification deleted successfully');
    } catch (error) {
      return errorResponse(c, 'Failed to delete notification', error, 500);
    }
  },

  // Get notification preferences
  async getPreferences(c: Context) {
    try {
      const user = c.get('user') as JWTPayload;

      let preferences = await db
        .select()
        .from(notificationPreferences)
        .where(eq(notificationPreferences.userId, user.userId))
        .limit(1);

      // Create default preferences if not exists
      if (!preferences || preferences.length === 0) {
        const newPreferences = await db
          .insert(notificationPreferences)
          .values({ userId: user.userId })
          .returning();
        preferences = newPreferences;
      }

      return successResponse(c, preferences[0]);
    } catch (error) {
      return errorResponse(c, 'Failed to fetch preferences', error, 500);
    }
  },

  // Update notification preferences
  async updatePreferences(c: Context) {
    try {
      const user = c.get('user') as JWTPayload;
      const body = await c.req.json();
      const validatedData = updateNotificationPreferencesSchema.parse(body);

      const updated = await db
        .update(notificationPreferences)
        .set({
          ...validatedData,
          updatedAt: new Date(),
        })
        .where(eq(notificationPreferences.userId, user.userId))
        .returning();

      if (!updated || updated.length === 0) {
        // Create if doesn't exist
        const created = await db
          .insert(notificationPreferences)
          .values({
            userId: user.userId,
            ...validatedData,
          })
          .returning();
        return successResponse(c, created[0], 'Preferences created successfully');
      }

      return successResponse(c, updated[0], 'Preferences updated successfully');
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return errorResponse(c, 'Validation failed', error.errors, 400);
      }
      return errorResponse(c, 'Failed to update preferences', error, 500);
    }
  },

  // Register device token
  async registerDeviceToken(c: Context) {
    try {
      const user = c.get('user') as JWTPayload;
      const body = await c.req.json();
      const validatedData = registerDeviceTokenSchema.parse(body);

      // Check if token already exists
      const existing = await db
        .select()
        .from(deviceTokens)
        .where(eq(deviceTokens.token, validatedData.token))
        .limit(1);

      if (existing && existing.length > 0) {
        // Update existing token
        const updated = await db
          .update(deviceTokens)
          .set({
            userId: user.userId,
            deviceType: validatedData.deviceType,
            deviceName: validatedData.deviceName,
            isActive: true,
            lastUsedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(deviceTokens.token, validatedData.token))
          .returning();

        return successResponse(c, updated[0], 'Device token updated successfully');
      }

      // Create new token
      const created = await db
        .insert(deviceTokens)
        .values({
          userId: user.userId,
          token: validatedData.token,
          deviceType: validatedData.deviceType,
          deviceName: validatedData.deviceName,
        })
        .returning();

      return successResponse(c, created[0], 'Device token registered successfully', 201);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return errorResponse(c, 'Validation failed', error.errors, 400);
      }
      return errorResponse(c, 'Failed to register device token', error, 500);
    }
  },

  // Get user device tokens
  async getDeviceTokens(c: Context) {
    try {
      const user = c.get('user') as JWTPayload;

      const tokens = await db
        .select()
        .from(deviceTokens)
        .where(
          and(
            eq(deviceTokens.userId, user.userId),
            eq(deviceTokens.isActive, true)
          )
        )
        .orderBy(desc(deviceTokens.lastUsedAt));

      return successResponse(c, { tokens, count: tokens.length });
    } catch (error) {
      return errorResponse(c, 'Failed to fetch device tokens', error, 500);
    }
  },
};
