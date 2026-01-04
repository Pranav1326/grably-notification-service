import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { env } from '../../config/env';
import { db } from '../../db';
import { emailTemplates, userEmails } from '../../db/schema';
import { eq } from 'drizzle-orm';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface TemplateVariables {
  [key: string]: string | number | boolean;
}

interface SendTemplateEmailOptions {
  userId: string;
  templateName: string;
  variables: TemplateVariables;
  subject?: string; // Optional override
}

class EmailHelper {
  private transporter: Transporter | null = null;

  constructor() {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    try {
      if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.GOOGLE_REFRESH_TOKEN) {
        console.warn('⚠️  Email credentials not configured. Email notifications will be skipped.');
        return;
      }

      this.transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          type: 'OAuth2',
          user: env.EMAIL_FROM,
          clientId: env.GOOGLE_CLIENT_ID,
          clientSecret: env.GOOGLE_CLIENT_SECRET,
          refreshToken: env.GOOGLE_REFRESH_TOKEN,
        },
      });

      console.log('✅ Email transporter initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize email transporter:', error);
      this.transporter = null;
    }
  }

  /**
   * Replace template variables with actual values
   * Variables in format {{variableName}} will be replaced
   */
  private replaceTemplateVariables(template: string, variables: TemplateVariables): string {
    let result = template;
    
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      result = result.replace(regex, String(value));
    }
    
    return result;
  }

  /**
   * Get email template from database
   */
  private async getTemplate(templateName: string) {
    const template = await db
      .select()
      .from(emailTemplates)
      .where(eq(emailTemplates.name, templateName))
      .limit(1);

    if (!template || template.length === 0) {
      throw new Error(`Email template '${templateName}' not found`);
    }

    if (!template[0].isActive) {
      throw new Error(`Email template '${templateName}' is not active`);
    }

    return template[0];
  }

  /**
   * Get user email from database
   */
  private async getUserEmail(userId: string): Promise<string> {
    const userEmail = await db
      .select()
      .from(userEmails)
      .where(eq(userEmails.userId, userId))
      .limit(1);

    if (!userEmail || userEmail.length === 0) {
      throw new Error(`Email not found for user: ${userId}`);
    }

    return userEmail[0].email;
  }

  /**
   * Send a basic email
   */
  async sendEmail(options: EmailOptions): Promise<boolean> {
    if (!this.transporter) {
      console.warn('⚠️  Email transporter not initialized. Skipping email.');
      return false;
    }

    try {
      const mailOptions = {
        from: `"${env.EMAIL_FROM_NAME}" <${env.EMAIL_FROM}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Email sent successfully:', info.messageId);
      return true;
    } catch (error) {
      console.error('❌ Failed to send email:', error);
      throw error;
    }
  }

  /**
   * Send email using a template
   */
  async sendTemplateEmail(options: SendTemplateEmailOptions): Promise<boolean> {
    if (!this.transporter) {
      console.warn('⚠️  Email transporter not initialized. Skipping email.');
      return false;
    }

    try {
      // Get user email
      const userEmail = await this.getUserEmail(options.userId);

      // Get template
      const template = await this.getTemplate(options.templateName);

      // Replace variables in subject and body
      const subject = options.subject || this.replaceTemplateVariables(template.subject, options.variables);
      const htmlBody = this.replaceTemplateVariables(template.htmlBody, options.variables);
      const textBody = template.textBody 
        ? this.replaceTemplateVariables(template.textBody, options.variables)
        : undefined;

      // Send email
      return await this.sendEmail({
        to: userEmail,
        subject,
        html: htmlBody,
        text: textBody,
      });
    } catch (error) {
      console.error('❌ Failed to send template email:', error);
      throw error;
    }
  }

  /**
   * Verify email configuration
   */
  async verifyConnection(): Promise<boolean> {
    if (!this.transporter) {
      return false;
    }

    try {
      await this.transporter.verify();
      console.log('✅ Email server connection verified');
      return true;
    } catch (error) {
      console.error('❌ Email server connection failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const emailHelper = new EmailHelper();
