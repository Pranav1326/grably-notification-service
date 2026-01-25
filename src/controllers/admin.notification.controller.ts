import type { Context } from 'hono';
import { db } from '../db';
import { eq, and, desc } from 'drizzle-orm';
import { notificationTypes, notificationMessages } from '../db/schema';
import { successResponse, errorResponse } from '../utils/helpers/responseFormatter';

export const adminNotificationController = {
  async getNotificationTypes (c: Context) {
    try {
      const [types] = await db.select().from(notificationTypes);
      return successResponse(c, { types });
    } catch (error) {
      return errorResponse(c, 'Failed to fetch notification types', 500);
    }
  },
  
  async getNotificationType (c: Context) {
    try {
      const typeId = c.req.param('id');
      const [type] = await db
        .select()
        .from(notificationTypes)
        .where(eq(notificationTypes.id, typeId))
        .limit(1);
      
      if (!type) {
        return errorResponse(c, 'Notification type not found', 404);
      }
      
      return successResponse(c, { type });
    } catch (error) {
      return errorResponse(c, 'Failed to fetch notification types', 500);
    }
  },
  
  async createNotificationType (c: Context) {
    try {
      const { name, description } = await c.req.json();
      
      const [existingType] = await db
        .select()
        .from(notificationTypes)
        .where(eq(notificationTypes.name, name))
        .limit(1);
      
      if (existingType) {
        return errorResponse(c, 'Notification type with this name already exists', 400);
      }
      
      const [newType] = await db
        .insert(notificationTypes)
        .values({ name, description })
        .returning();
      
      return successResponse(c, { type: newType });
    } catch (error) {
      return errorResponse(c, 'Failed to fetch notification types', 500);
    }
  },
  
  async updateNotificationType (c: Context) {
    try {
      const { id } = c.req.param();
      const { name, description } = await c.req.json();
      
      const [type] = await db
        .select()
        .from(notificationTypes)
        .where(eq(notificationTypes.id, id))
        .limit(1);
      
      if (!type) {
        return errorResponse(c, 'Notification type not found', 404);
      }
      
      const [updatedType] = await db
        .update(notificationTypes)
        .set({ name, description })
        .where(eq(notificationTypes.id, id))
        .returning();
      
      return successResponse(c, { type: updatedType });
    } catch (error) {
      return errorResponse(c, 'Failed to fetch notification types', 500);
    }
  },
  
  async deleteNotificationType (c: Context) {
    try {
      const { id } = c.req.param();
      const [type] = await db
        .select()
        .from(notificationTypes)
        .where(eq(notificationTypes.id, id))
        .limit(1);
      
      if (!type) {
        return errorResponse(c, 'Notification type not found', 404);
      }
      
      await db
        .delete(notificationTypes)
        .where(eq(notificationTypes.id, id));
      
      return successResponse(c, { message: 'Notification type deleted successfully' });
    } catch (error) {
      return errorResponse(c, 'Failed to fetch notification types', 500);
    }
  },

  async getNotificationMessages (c: Context) {
    try {
      const [messages] = await db
        .select()
        .from(notificationMessages)
        .orderBy(desc(notificationMessages.createdAt));
      
      return successResponse(c, { messages });
    } catch (error) {
      return errorResponse(c, 'Failed to fetch notification messages', 500);
    }
  },

  async getNotificationMessage (c: Context) {
    try {
      const messageId = c.req.param('id');
      const [message] = await db
        .select()
        .from(notificationMessages)
        .where(eq(notificationMessages.id, messageId))
        .limit(1);
      
      if (!message) {
        return errorResponse(c, 'Notification message not found', 404);
      }
      
      return successResponse(c, { message });
    } catch (error) {
      return errorResponse(c, 'Failed to fetch notification message', 500);
    }
  },

  async createNotificationMessage (c: Context) {
    try {
      const { notification_type, title, body, templateVariables } = await c.req.json();
      
      const [newMessage] = await db
        .insert(notificationMessages)
        .values({ notification_type, title, body, templateVariables })
        .returning();
      
      return successResponse(c, { message: newMessage });
    } catch (error) {
      return errorResponse(c, 'Failed to create notification message', 500);
    }
  },

  async updateNotificationMessage (c: Context) {
    try {
      const { id } = c.req.param();
      const { notification_type, title, body, templateVariables } = await c.req.json();
      
      const [message] = await db
        .select()
        .from(notificationMessages)
        .where(eq(notificationMessages.id, id))
        .limit(1);
      
      if (!message) {
        return errorResponse(c, 'Notification message not found', 404);
      }
      
      const [updatedMessage] = await db
        .update(notificationMessages)
        .set({ notification_type, title, body, templateVariables })
        .where(eq(notificationMessages.id, id))
        .returning();
      
      return successResponse(c, { message: updatedMessage });
    } catch (error) {
      return errorResponse(c, 'Failed to update notification message', 500);
    }
  },

  async deleteNotificationMessage (c: Context) {
    try {
      const { id } = c.req.param();
      const [message] = await db
        .select()
        .from(notificationMessages)
        .where(eq(notificationMessages.id, id))
        .limit(1);
      
      if (!message) {
        return errorResponse(c, 'Notification message not found', 404);
      }
      
      await db
        .delete(notificationMessages)
        .where(eq(notificationMessages.id, id));
      
      return successResponse(c, { message: 'Notification message deleted successfully' });
    } catch (error) {
      return errorResponse(c, 'Failed to delete notification message', 500);
    }
  },
}