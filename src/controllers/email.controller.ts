import type { Context } from 'hono';
import { db } from '../db';
import { emailTemplates, userEmails } from '../db/schema';
import { eq } from 'drizzle-orm';
import { successResponse, errorResponse } from '../utils/helpers/responseFormatter';
import {
  createEmailTemplateSchema,
  updateEmailTemplateSchema,
  createUserEmailSchema,
} from '../schemas/email';

export const emailController = {
  // Create email template
  async createTemplate(c: Context) {
    try {
      const body = await c.req.json();
      const validatedData = createEmailTemplateSchema.parse(body);

      const template = await db
        .insert(emailTemplates)
        .values(validatedData)
        .returning();

      return successResponse(c, template[0], 'Email template created successfully', 201);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return errorResponse(c, 'Validation failed', error.errors, 400);
      }
      if (error.code === '23505') { // Unique constraint violation
        return errorResponse(c, 'Template with this name already exists', error, 409);
      }
      return errorResponse(c, 'Failed to create email template', error, 500);
    }
  },

  // Get all email templates
  async getTemplates(c: Context) {
    try {
      const templates = await db.select().from(emailTemplates);
      return successResponse(c, { templates, count: templates.length });
    } catch (error) {
      return errorResponse(c, 'Failed to fetch email templates', error, 500);
    }
  },

  // Get email template by name
  async getTemplateByName(c: Context) {
    try {
      const name = c.req.param('name');

      const template = await db
        .select()
        .from(emailTemplates)
        .where(eq(emailTemplates.name, name))
        .limit(1);

      if (!template || template.length === 0) {
        return errorResponse(c, 'Email template not found', undefined, 404);
      }

      return successResponse(c, template[0]);
    } catch (error) {
      return errorResponse(c, 'Failed to fetch email template', error, 500);
    }
  },

  // Update email template
  async updateTemplate(c: Context) {
    try {
      const name = c.req.param('name');
      const body = await c.req.json();
      const validatedData = updateEmailTemplateSchema.parse(body);

      const updated = await db
        .update(emailTemplates)
        .set({
          ...validatedData,
          updatedAt: new Date(),
        })
        .where(eq(emailTemplates.name, name))
        .returning();

      if (!updated || updated.length === 0) {
        return errorResponse(c, 'Email template not found', undefined, 404);
      }

      return successResponse(c, updated[0], 'Email template updated successfully');
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return errorResponse(c, 'Validation failed', error.errors, 400);
      }
      return errorResponse(c, 'Failed to update email template', error, 500);
    }
  },

  // Delete email template
  async deleteTemplate(c: Context) {
    try {
      const name = c.req.param('name');

      const deleted = await db
        .delete(emailTemplates)
        .where(eq(emailTemplates.name, name))
        .returning();

      if (!deleted || deleted.length === 0) {
        return errorResponse(c, 'Email template not found', undefined, 404);
      }

      return successResponse(c, null, 'Email template deleted successfully');
    } catch (error) {
      return errorResponse(c, 'Failed to delete email template', error, 500);
    }
  },

  // Create or update user email
  async createUserEmail(c: Context) {
    try {
      const body = await c.req.json();
      const validatedData = createUserEmailSchema.parse(body);

      // Check if user email already exists
      const existing = await db
        .select()
        .from(userEmails)
        .where(eq(userEmails.userId, validatedData.userId))
        .limit(1);

      if (existing && existing.length > 0) {
        // Update existing
        const updated = await db
          .update(userEmails)
          .set({
            email: validatedData.email,
            isVerified: validatedData.isVerified,
            updatedAt: new Date(),
          })
          .where(eq(userEmails.userId, validatedData.userId))
          .returning();

        return successResponse(c, updated[0], 'User email updated successfully');
      }

      // Create new
      const created = await db
        .insert(userEmails)
        .values(validatedData)
        .returning();

      return successResponse(c, created[0], 'User email created successfully', 201);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return errorResponse(c, 'Validation failed', error.errors, 400);
      }
      return errorResponse(c, 'Failed to create user email', error, 500);
    }
  },

  // Get user email
  async getUserEmail(c: Context) {
    try {
      const userId = c.req.param('userId');

      const userEmail = await db
        .select()
        .from(userEmails)
        .where(eq(userEmails.userId, userId))
        .limit(1);

      if (!userEmail || userEmail.length === 0) {
        return errorResponse(c, 'User email not found', undefined, 404);
      }

      return successResponse(c, userEmail[0]);
    } catch (error) {
      return errorResponse(c, 'Failed to fetch user email', error, 500);
    }
  },
};
