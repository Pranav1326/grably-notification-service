# Email Notification Setup Guide

This guide will help you set up email notifications with Google OAuth2 for the Grably notification service.

## Prerequisites

- Google account
- Google Cloud Project with Gmail API enabled

## Step 1: Set Up Google OAuth2

### 1.1 Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Gmail API for your project

### 1.2 Create OAuth2 Credentials

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. Configure the OAuth consent screen if prompted
4. Select **Web application** as the application type
5. Add authorized redirect URIs:
   - `https://developers.google.com/oauthplayground`
6. Save and note down your **Client ID** and **Client Secret**

### 1.3 Generate Refresh Token

1. Go to [OAuth 2.0 Playground](https://developers.google.com/oauthplayground/)
2. Click the settings icon (⚙️) in the top right
3. Check "Use your own OAuth credentials"
4. Enter your Client ID and Client Secret
5. In Step 1, select **Gmail API v1** > `https://mail.google.com/`
6. Click "Authorize APIs"
7. Sign in with your Google account
8. In Step 2, click "Exchange authorization code for tokens"
9. Copy the **Refresh Token** - you'll need this!

## Step 2: Configure Environment Variables

Add the following to your `.env` file:

```env
# Email Configuration (Google OAuth2)
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here
GOOGLE_REFRESH_TOKEN=your-google-refresh-token-here
EMAIL_FROM=your-email@gmail.com
EMAIL_FROM_NAME=Grably
```

## Step 3: Run Database Migrations

```bash
# Generate migrations for new tables
bun run db:generate

# Run migrations
bun run db:migrate

# Seed example email templates
bun run db:seed-templates
```

## Step 4: Create Email Templates

### Using the API

Create a custom email template:

```bash
POST /api/email/templates
Content-Type: application/json

{
  "name": "password_reset",
  "subject": "Reset Your Password - {{username}}",
  "htmlBody": "<div>...</div>",
  "textBody": "Plain text version",
  "variables": ["username", "resetLink", "expiryTime"],
  "isActive": true
}
```

### Template Variables

Use `{{variableName}}` syntax in your templates. For example:
- `{{username}}` - User's name
- `{{otp}}` - One-time password
- `{{orderNumber}}` - Order number
- `{{trackingUrl}}` - Tracking URL

## Step 5: Register User Emails

Before sending emails to users, register their email addresses:

```bash
POST /api/email/users
Content-Type: application/json

{
  "userId": "uuid-here",
  "email": "user@example.com",
  "isVerified": true
}
```

## Step 6: Send Notifications

### Basic Email Notification

```bash
POST /api/notifications/send
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "uuid-here",
  "title": "Welcome!",
  "body": "Thanks for joining Grably",
  "type": "email"
}
```

### Email with Template

```bash
POST /api/notifications/send
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "uuid-here",
  "title": "Your OTP Code",
  "body": "OTP notification",
  "type": "email",
  "templateName": "otp",
  "templateVariables": {
    "username": "John Doe",
    "otp": "123456",
    "expiryMinutes": "10"
  }
}
```

### Send to Multiple Users

```bash
POST /api/notifications/send
Authorization: Bearer <token>
Content-Type: application/json

{
  "userIds": ["uuid-1", "uuid-2", "uuid-3"],
  "title": "New Feature Alert",
  "body": "Check out our new features!",
  "type": "email",
  "templateName": "feature_announcement",
  "templateVariables": {
    "featureName": "Dark Mode",
    "featureUrl": "https://app.grably.com/features/dark-mode"
  }
}
```

## API Endpoints

### Email Template Management

- `POST /api/email/templates` - Create email template
- `GET /api/email/templates` - List all templates
- `GET /api/email/templates/:name` - Get template by name
- `PUT /api/email/templates/:name` - Update template
- `DELETE /api/email/templates/:name` - Delete template

### User Email Management

- `POST /api/email/users` - Register user email
- `GET /api/email/users/:userId` - Get user email

### Notification Management

- `POST /api/notifications/send` - Send notification
- `GET /api/notifications` - Get user notifications
- `GET /api/notifications/preferences/me` - Get preferences
- `PUT /api/notifications/preferences/me` - Update preferences

## How It Works

1. **Preference Check**: When a notification is sent, the system first checks the user's notification preferences
2. **Email Check**: Verifies if the user has an email registered
3. **Template Processing**: If a template is specified, it fetches the template and replaces variables
4. **Email Sending**: Sends the email using Google OAuth2 SMTP
5. **Database Storage**: Stores the notification record in the database

## Notification Flow

```
Send Notification Request
    ↓
Check User Preferences
    ↓
┌─────────┬──────────┬──────────┬──────────┐
│  Push   │  Email   │   SMS    │  In-App  │
└─────────┴──────────┴──────────┴──────────┘
              ↓ (if enabled)
        Has Email Registered?
              ↓ (yes)
        Template Specified?
         ↓             ↓
    Use Template   Basic Email
         ↓             ↓
    Replace Variables
         ↓
    Send via Gmail OAuth2
         ↓
    Store in Database
```

## Pre-built Templates

The system comes with these example templates:
- `welcome` - Welcome new users
- `otp` - One-time password for verification
- `order_confirmation` - Order confirmation emails
- `order_status_update` - Order status updates

## Testing Email Configuration

Start the server and check the logs:

```bash
bun run dev
```

You should see:
```
✅ Email transporter initialized successfully
✅ Email server connection verified
```

If you see warnings, check your Google OAuth2 credentials.

## Troubleshooting

### Email transporter not initialized
- Verify your `.env` file has all required fields
- Check that your Google OAuth2 credentials are correct

### Failed to send email
- Ensure Gmail API is enabled in your Google Cloud Project
- Verify the refresh token hasn't expired
- Check that "Less secure app access" is not blocking the connection

### Template not found
- Run `bun run db:seed-templates` to create example templates
- Verify template exists: `GET /api/email/templates/:name`

### User email not found
- Register the user's email first: `POST /api/email/users`
- Check that userId matches the one in your database

## Security Best Practices

1. **Never commit** `.env` file with real credentials
2. Store OAuth credentials securely (use environment variables or secrets manager)
3. Rotate refresh tokens periodically
4. Use verified email addresses only
5. Implement rate limiting for email sending
6. Add authentication to template management endpoints in production

## Next Steps

- Add push notification support (Firebase, OneSignal)
- Implement SMS notifications (Twilio, AWS SNS)
- Create more email templates for your use cases
- Set up email analytics and tracking
- Add email bounce and complaint handling
