import { db } from '../../db';
import { notificationPreferences, userEmails } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { emailHelper } from './emailHelper';
import { authService } from '../../services/authService';

interface NotificationPayload {
  userId: string;
  title: string;
  body: string;
  type: 'push' | 'email' | 'sms' | 'in-app';
  templateName?: string; // For email notifications
  templateVariables?: Record<string, any>; // Variables for email templates
  data?: Record<string, any>;
}

interface NotificationResult {
  success: boolean;
  medium: string;
  error?: string;
}

class NotificationDispatcher {
  /**
   * Get user's notification preferences
   */
  private async getUserPreferences(userId: string) {
    let preferences = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId))
      .limit(1);

    // Return default preferences if not found
    if (!preferences || preferences.length === 0) {
      return {
        pushEnabled: true,
        emailEnabled: true,
        smsEnabled: false,
        inAppEnabled: true,
      };
    }

    return preferences[0];
  }

  /**
   * Check if user has an email registered
   */
  private async userHasEmail(userId: string): Promise<boolean> {
    const userEmail = await db
      .select()
      .from(userEmails)
      .where(eq(userEmails.userId, userId))
      .limit(1);

    return userEmail && userEmail.length > 0;
  }

  /**
   * Get user email address
   */
  private async getUserEmail(userId: string): Promise<string | null> {
    try {
      const userEmail = await authService.getUserEmail(userId);
      return userEmail;
    } catch (err) {
      console.error('❌ Error fetching user email:', err);
      return null;
    }
  }
  
  /**
   * Send push notification
   */
  private async sendPushNotification(payload: NotificationPayload): Promise<NotificationResult> {
    try {
      // TODO: Implement push notification logic (Firebase, OneSignal, etc.)
      console.log('📱 Sending push notification:', payload.title);
      
      // Placeholder - implement your push notification service here
      return {
        success: true,
        medium: 'push',
      };
    } catch (error: any) {
      console.error('❌ Failed to send push notification:', error);
      return {
        success: false,
        medium: 'push',
        error: error.message,
      };
    }
  }

  /**
   * Send email notification
   */
  private async sendEmailNotification(payload: NotificationPayload): Promise<NotificationResult> {
    try {
      const userEmail = await this.getUserEmail(payload.userId);
      
      if (!userEmail) {
        console.warn('⚠️  User has no email registered');
        return {
          success: false,
          medium: 'email',
          error: 'User has no email registered',
        };
      }

      // If template is provided, use template email
      if (payload.templateName && payload.templateVariables) {
        await emailHelper.sendTemplateEmail({
          userId: payload.userId,
          templateName: payload.templateName,
          variables: payload.templateVariables,
        });
      } else {
        await emailHelper.sendEmail({
          to: userEmail,
          subject: payload.title,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
              <h2>${payload.title}</h2>
              <p>${payload.body}</p>
            </div>
          `,
          text: `${payload.title}\n\n${payload.body}`,
        });
      }

      console.log('✅ Email notification sent');
      return {
        success: true,
        medium: 'email',
      };
    } catch (error: any) {
      console.error('❌ Failed to send email notification:', error);
      return {
        success: false,
        medium: 'email',
        error: error.message,
      };
    }
  }

  /**
   * Send SMS notification
   */
  private async sendSMSNotification(payload: NotificationPayload): Promise<NotificationResult> {
    try {
      // TODO: Implement SMS notification logic (Twilio, AWS SNS, etc.)
      console.log('📲 Sending SMS notification:', payload.title);
      
      // Placeholder - implement your SMS service here
      return {
        success: true,
        medium: 'sms',
      };
    } catch (error: any) {
      console.error('❌ Failed to send SMS notification:', error);
      return {
        success: false,
        medium: 'sms',
        error: error.message,
      };
    }
  }

  /**
   * Send in-app notification (just store in database)
   */
  private async sendInAppNotification(payload: NotificationPayload): Promise<NotificationResult> {
    try {
      // In-app notifications are handled by storing in the database
      // which is already done in the controller
      console.log('📬 In-app notification stored');
      return {
        success: true,
        medium: 'in-app',
      };
    } catch (error: any) {
      console.error('❌ Failed to send in-app notification:', error);
      return {
        success: false,
        medium: 'in-app',
        error: error.message,
      };
    }
  }

  /**
   * Main dispatch function - sends notification based on user preferences
   */
  async dispatch(payload: NotificationPayload): Promise<NotificationResult[]> {
    const results: NotificationResult[] = [];
    
    try {
      // Get user preferences
      const preferences = await this.getUserPreferences(payload.userId);

      console.log(`📢 Dispatching notification for user ${payload.userId}`);
      console.log(`   Preferences:`, {
        push: preferences.pushEnabled,
        email: preferences.emailEnabled,
        sms: preferences.smsEnabled,
        inApp: preferences.inAppEnabled,
      });

      // Send notifications based on preferences and type
      switch (payload.type) {
        case 'push':
          if (preferences.pushEnabled) {
            results.push(await this.sendPushNotification(payload));
          }
          break;

        case 'email':
          if (preferences.emailEnabled) {
            results.push(await this.sendEmailNotification(payload));
          }
          break;

        case 'sms':
          if (preferences.smsEnabled) {
            results.push(await this.sendSMSNotification(payload));
          }
          break;

        case 'in-app':
          if (preferences.inAppEnabled) {
            results.push(await this.sendInAppNotification(payload));
          }
          break;

        default:
          // If no specific type, send to all enabled channels
          if (preferences.pushEnabled) {
            results.push(await this.sendPushNotification(payload));
          }
          if (preferences.emailEnabled) {
            results.push(await this.sendEmailNotification(payload));
          }
          if (preferences.smsEnabled) {
            results.push(await this.sendSMSNotification(payload));
          }
          if (preferences.inAppEnabled) {
            results.push(await this.sendInAppNotification(payload));
          }
      }

      return results;
    } catch (error: any) {
      console.error('❌ Notification dispatch failed:', error);
      return [{
        success: false,
        medium: 'unknown',
        error: error.message,
      }];
    }
  }

  /**
   * Dispatch to multiple users
   */
  async dispatchToMultiple(userIds: string[], payload: Omit<NotificationPayload, 'userId'>): Promise<Map<string, NotificationResult[]>> {
    const results = new Map<string, NotificationResult[]>();

    for (const userId of userIds) {
      const userPayload = { ...payload, userId };
      const userResults = await this.dispatch(userPayload);
      results.set(userId, userResults);
    }

    return results;
  }
}

// Export singleton instance
export const notificationDispatcher = new NotificationDispatcher();
