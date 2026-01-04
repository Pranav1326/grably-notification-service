import { z } from 'zod';

export const sendNotificationSchema = z.object({
  userId: z.string().uuid().optional(),
  userIds: z.array(z.string().uuid()).optional(),
  title: z.string().min(1).max(255),
  body: z.string().min(1),
  type: z.enum(['push', 'email', 'sms', 'in-app']).default('push'),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
  data: z.record(z.any()).optional(),
  // For email notifications with templates
  templateName: z.string().optional(), // e.g., 'welcome', 'otp', 'order_confirmation'
  templateVariables: z.record(z.any()).optional(), // e.g., { otp: '123456', username: 'John' }
}).refine(data => data.userId || data.userIds, {
  message: 'Either userId or userIds must be provided',
});

export const updateNotificationPreferencesSchema = z.object({
  pushEnabled: z.boolean().optional(),
  emailEnabled: z.boolean().optional(),
  smsEnabled: z.boolean().optional(),
  inAppEnabled: z.boolean().optional(),
  orderUpdates: z.boolean().optional(),
  promotions: z.boolean().optional(),
  systemAlerts: z.boolean().optional(),
});

export const registerDeviceTokenSchema = z.object({
  token: z.string().min(1),
  deviceType: z.enum(['ios', 'android', 'web']),
  deviceName: z.string().max(255).optional(),
});

export type SendNotificationInput = z.infer<typeof sendNotificationSchema>;
export type UpdateNotificationPreferencesInput = z.infer<typeof updateNotificationPreferencesSchema>;
export type RegisterDeviceTokenInput = z.infer<typeof registerDeviceTokenSchema>;
