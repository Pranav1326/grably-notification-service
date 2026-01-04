import { db } from '../db';
import { emailTemplates } from '../db/schema';

async function seedEmailTemplates() {
  console.log('🌱 Seeding email templates...');

  const templates = [
    {
      name: 'welcome',
      subject: 'Welcome to Grably, {{username}}!',
      htmlBody: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .button { background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to Grably!</h1>
            </div>
            <div class="content">
              <h2>Hello {{username}},</h2>
              <p>Thank you for joining Grably! We're excited to have you as part of our community.</p>
              <p>Your account has been successfully created and you can now start exploring our services.</p>
              <a href="{{appUrl}}" class="button">Get Started</a>
            </div>
          </div>
        </body>
        </html>
      `,
      textBody: 'Welcome to Grably, {{username}}! Thank you for joining us. Visit {{appUrl}} to get started.',
      variables: ['username', 'appUrl'],
      isActive: true,
    },
    {
      name: 'otp',
      subject: 'Your OTP Code - {{otp}}',
      htmlBody: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .otp-box { background-color: #f0f0f0; padding: 20px; text-align: center; border-radius: 10px; margin: 20px 0; }
            .otp-code { font-size: 32px; font-weight: bold; color: #4CAF50; letter-spacing: 5px; }
            .warning { color: #ff6b6b; font-size: 12px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>Your One-Time Password</h2>
            <p>Hello {{username}},</p>
            <p>You requested an OTP for verification. Please use the code below:</p>
            <div class="otp-box">
              <div class="otp-code">{{otp}}</div>
            </div>
            <p>This code will expire in {{expiryMinutes}} minutes.</p>
            <p class="warning">⚠️ Never share this code with anyone. Grably will never ask for your OTP.</p>
          </div>
        </body>
        </html>
      `,
      textBody: 'Your OTP is: {{otp}}. This code will expire in {{expiryMinutes}} minutes. Never share this code with anyone.',
      variables: ['username', 'otp', 'expiryMinutes'],
      isActive: true,
    },
    {
      name: 'order_confirmation',
      subject: 'Order Confirmation - Order #{{orderNumber}}',
      htmlBody: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
            .order-details { background-color: #f9f9f9; padding: 20px; margin: 20px 0; border-radius: 5px; }
            .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #ddd; }
            .total { font-size: 18px; font-weight: bold; color: #4CAF50; }
            .button { background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Order Confirmed!</h1>
            </div>
            <div class="content">
              <h2>Thank you for your order, {{username}}!</h2>
              <p>We've received your order and it's being processed.</p>
              <div class="order-details">
                <div class="detail-row">
                  <span>Order Number:</span>
                  <strong>{{orderNumber}}</strong>
                </div>
                <div class="detail-row">
                  <span>Order Date:</span>
                  <span>{{orderDate}}</span>
                </div>
                <div class="detail-row">
                  <span>Total Amount:</span>
                  <span class="total">{{totalAmount}}</span>
                </div>
              </div>
              <p>You can track your order status in the app.</p>
              <a href="{{trackingUrl}}" class="button">Track Order</a>
            </div>
          </div>
        </body>
        </html>
      `,
      textBody: 'Thank you for your order, {{username}}! Order #{{orderNumber}} has been confirmed. Total: {{totalAmount}}. Track your order at: {{trackingUrl}}',
      variables: ['username', 'orderNumber', 'orderDate', 'totalAmount', 'trackingUrl'],
      isActive: true,
    },
    {
      name: 'order_status_update',
      subject: 'Order Update - {{orderNumber}}',
      htmlBody: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .status-badge { background-color: #4CAF50; color: white; padding: 10px 20px; border-radius: 20px; display: inline-block; margin: 20px 0; }
            .content { padding: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>Order Status Update</h2>
            <p>Hello {{username}},</p>
            <p>Your order #{{orderNumber}} status has been updated:</p>
            <div class="status-badge">{{status}}</div>
            <div class="content">
              <p>{{statusMessage}}</p>
            </div>
          </div>
        </body>
        </html>
      `,
      textBody: 'Order Update: Your order #{{orderNumber}} is now {{status}}. {{statusMessage}}',
      variables: ['username', 'orderNumber', 'status', 'statusMessage'],
      isActive: true,
    },
  ];

  try {
    for (const template of templates) {
      await db.insert(emailTemplates).values(template).onConflictDoNothing();
      console.log(`✅ Created template: ${template.name}`);
    }

    console.log('🎉 Email templates seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to seed email templates:', error);
    process.exit(1);
  }
}

seedEmailTemplates();
