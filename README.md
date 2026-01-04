# Grably Notification Service

A microservice for handling notifications in the Grably application, built with Bun.js, Hono, and Drizzle ORM.

## Features

- ✅ **Multi-channel Notifications**: Send notifications via push, email, SMS, and in-app
- ✅ **Email Templates**: Dynamic email templates with variable substitution ({{variable}} syntax)
- ✅ **Google OAuth2**: Secure email sending using Gmail with OAuth2 authentication
- ✅ **User Preferences**: Respect user notification preferences per channel
- ✅ **Notification History**: Store and retrieve notification history
- ✅ **Device Management**: Register and manage user devices for push notifications
- ✅ **Template Management**: CRUD operations for email templates
- ✅ **RESTful API**: Clean and well-documented API endpoints

## Tech Stack

- **Runtime**: Bun.js
- **Framework**: Hono
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM
- **Email**: Nodemailer with Google OAuth2
- **Validation**: Zod
- **Authentication**: JWT

## Quick Start

### 1. Installation

```bash
# Install dependencies
bun install

# Copy environment variables
cp .env.example .env

# Update .env with your configuration
```

### 2. Database Setup

```bash
# Generate migrations
bun run db:generate

# Run migrations
bun run db:migrate

# Seed example email templates
bun run db:seed-templates

# Open Drizzle Studio (optional - database GUI)
bun run db:studio
```

### 3. Email Configuration

See [EMAIL_SETUP.md](./EMAIL_SETUP.md) for detailed instructions on setting up Google OAuth2 for email notifications.

Quick setup:
1. Create a Google Cloud Project
2. Enable Gmail API
3. Create OAuth2 credentials
4. Generate refresh token
5. Add credentials to `.env` file

### 4. Run the Service

```bash
# Development mode with hot reload
bun run dev

# Production mode
bun run start
```

The service will run on `http://localhost:5003` by default.

## API Endpoints

### Health Check
- `GET /` - Service info
- `GET /health` - Health check

### Notifications
- `POST /api/notifications/send` - Send a notification (supports templates)
- `GET /api/notifications` - Get user notifications (with pagination)
- `GET /api/notifications/:id` - Get notification by ID
- `PATCH /api/notifications/:id/read` - Mark notification as read
- `DELETE /api/notifications/:id` - Delete a notification

### Notification Preferences
- `GET /api/notifications/preferences/me` - Get notification preferences
- `PUT /api/notifications/preferences/me` - Update notification preferences

### Device Management
- `POST /api/notifications/devices/register` - Register device token
- `GET /api/notifications/devices/me` - Get user devices

### Email Templates
- `POST /api/email/templates` - Create email template
- `GET /api/email/templates` - List all templates
- `GET /api/email/templates/:name` - Get template by name
- `PUT /api/email/templates/:name` - Update template
- `DELETE /api/email/templates/:name` - Delete template

### User Emails
- `POST /api/email/users` - Register user email
- `GET /api/email/users/:userId` - Get user email

## Usage Examples

### Send Basic Email Notification

```bash
POST /api/notifications/send
Authorization: Bearer <token>

{
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "title": "Welcome to Grably!",
  "body": "Thanks for joining our platform",
  "type": "email"
}
```

### Send Email with Template

```bash
POST /api/notifications/send
Authorization: Bearer <token>

{
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "title": "Your OTP Code",
  "body": "Verification code notification",
  "type": "email",
  "templateName": "otp",
  "templateVariables": {
    "username": "John Doe",
    "otp": "123456",
    "expiryMinutes": "10"
  }
}
```

### Update Notification Preferences

```bash
PUT /api/notifications/preferences/me
Authorization: Bearer <token>

{
  "emailEnabled": true,
  "pushEnabled": false,
  "smsEnabled": false,
  "orderUpdates": true,
  "promotions": false
}
```

## Database Schema

### Tables

- **notifications** - Stores all notification records
- **notification_preferences** - User notification settings per channel
- **device_tokens** - Device tokens for push notifications
- **email_templates** - Email template definitions with variables
- **user_emails** - User email addresses for notifications

## How It Works

1. **Request**: API receives notification send request
2. **Preference Check**: System checks user's notification preferences
3. **Channel Selection**: Determines which channels to use based on preferences
4. **Template Processing**: If template specified, fetches and processes variables
5. **Dispatch**: Sends notification to appropriate channels
6. **Storage**: Stores notification record in database
7. **Response**: Returns success with dispatch results

## Email Template System

Templates use `{{variableName}}` syntax for dynamic content:

```html
<h1>Hello {{username}}!</h1>
<p>Your order #{{orderNumber}} has been confirmed.</p>
<p>Total: {{totalAmount}}</p>
```

Pre-built templates included:
- `welcome` - Welcome new users
- `otp` - One-time password verification
- `order_confirmation` - Order confirmation
- `order_status_update` - Order status updates

## Environment Variables

```env
# Server
PORT=5003
HOST=localhost

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/grably_notification

# JWT
JWT_SECRET=your-secret-key

# Google OAuth2 (Email)
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REFRESH_TOKEN=your-refresh-token
EMAIL_FROM=noreply@grably.com
EMAIL_FROM_NAME=Grably
```

## Project Structure

```
src/
├── config/
│   └── env.ts                      # Environment configuration
├── controllers/
│   ├── notification.controller.ts  # Notification endpoints
│   └── email.controller.ts         # Email template endpoints
├── db/
│   ├── index.ts                    # Database connection
│   ├── migrate.ts                  # Migration runner
│   ├── schema.ts                   # Database schema
│   └── seedTemplates.ts            # Seed email templates
├── middleware/
│   └── auth.ts                     # JWT authentication
├── routes/
│   ├── notification.routes.ts      # Notification routes
│   └── email.routes.ts             # Email routes
├── schemas/
│   ├── notification.ts             # Notification validation
│   └── email.ts                    # Email validation
└── utils/helpers/
    ├── emailHelper.ts              # Email sending logic
    ├── notificationDispatcher.ts   # Notification dispatcher
    └── responseFormatter.ts        # API response formatter
```

## Development Workflow

1. Make changes to source code
2. Service auto-reloads (in dev mode)
3. Test with API client (Postman, Thunder Client, etc.)
4. Check logs for errors
5. Update tests and documentation

## Troubleshooting

**Email not sending?**
- Check Google OAuth2 credentials in `.env`
- Verify Gmail API is enabled
- See [EMAIL_SETUP.md](./EMAIL_SETUP.md) for detailed setup

**Database connection failed?**
- Ensure PostgreSQL is running
- Verify DATABASE_URL in `.env`
- Check database exists: `createdb grably_notification`

**Template not found?**
- Run `bun run db:seed-templates` to create example templates
- Check template exists: `GET /api/email/templates/:name`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT
# grably-notification-service
