import { z } from 'zod';

export const createEmailTemplateSchema = z.object({
  name: z.string().min(1).max(100), // e.g., 'welcome', 'otp', 'order_confirmation'
  subject: z.string().min(1).max(255),
  htmlBody: z.string().min(1), // HTML template with {{variable}} placeholders
  textBody: z.string().optional(), // Plain text version
  variables: z.array(z.string()).optional(), // e.g., ['otp', 'username', 'orderNumber']
  isActive: z.boolean().default(true),
});

export const updateEmailTemplateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  subject: z.string().min(1).max(255).optional(),
  htmlBody: z.string().min(1).optional(),
  textBody: z.string().optional(),
  variables: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

export const createUserEmailSchema = z.object({
  userId: z.string().uuid(),
  email: z.string().email(),
  isVerified: z.boolean().default(false),
});

export type CreateEmailTemplateInput = z.infer<typeof createEmailTemplateSchema>;
export type UpdateEmailTemplateInput = z.infer<typeof updateEmailTemplateSchema>;
export type CreateUserEmailInput = z.infer<typeof createUserEmailSchema>;
