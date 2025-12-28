# Grably Notification Service

A microservice for handling notifications in the Grably application, built with Bun.js, Hono, and Drizzle ORM.

## Features

- Send push notifications to users
- Store notification history
- Manage notification preferences
- Support for multiple notification channels (push, email, SMS, etc.)
- RESTful API for notification management

## Tech Stack

- **Runtime**: Bun.js
- **Framework**: Hono
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM
- **Validation**: Zod
- **Authentication**: JWT

## Installation

```bash
# Install dependencies
bun install

# Copy environment variables
cp .env.example .env

# Update .env with your configuration
```

## Database Setup

```bash
# Generate migrations
bun run db:generate

# Run migrations
bun run db:migrate

# Open Drizzle Studio (database GUI)
bun run db:studio
```

## Development

```bash
# Start development server with hot reload
bun run dev
```

## Production

```bash
# Start production server
bun run start
```

## API Endpoints

### Health Check
- `GET /` - Service info
- `GET /health` - Health check

### Notifications
- `POST /api/notifications/send` - Send a notification
- `GET /api/notifications` - Get user notifications
- `GET /api/notifications/:id` - Get notification by ID
- `PATCH /api/notifications/:id/read` - Mark notification as read
- `DELETE /api/notifications/:id` - Delete a notification
- `GET /api/notifications/preferences` - Get notification preferences
- `PUT /api/notifications/preferences` - Update notification preferences

## Environment Variables

See `.env.example` for all available configuration options.

## Project Structure

```
src/
├── config/          # Configuration files
├── controllers/     # Route controllers
├── db/             # Database setup and schema
├── middleware/     # Custom middleware
├── routes/         # API routes
├── schemas/        # Zod validation schemas
└── utils/          # Utility functions
```

## License

MIT
# grably-notification-service
