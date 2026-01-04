# Notification Service API Quick Reference

## Base URL
```
http://localhost:5003
```

## Authentication
All endpoints (except health checks) require JWT authentication:
```
Authorization: Bearer <your-jwt-token>
```

---

## 📬 Send Notifications

### Send Basic Notification
```bash
POST /api/notifications/send
{
  "userId": "uuid",
  "title": "Notification Title",
  "body": "Notification message",
  "type": "email|push|sms|in-app",
  "priority": "low|normal|high|urgent"
}
```

### Send with Email Template
```bash
POST /api/notifications/send
{
  "userId": "uuid",
  "title": "Your OTP",
  "body": "Verification code",
  "type": "email",
  "templateName": "otp",
  "templateVariables": {
    "username": "John",
    "otp": "123456",
    "expiryMinutes": "10"
  }
}
```

### Send to Multiple Users
```bash
POST /api/notifications/send
{
  "userIds": ["uuid1", "uuid2", "uuid3"],
  "title": "Announcement",
  "body": "Important message",
  "type": "email",
  "templateName": "announcement",
  "templateVariables": { ... }
}
```

---

## 🔔 Manage Notifications

### Get User Notifications
```bash
GET /api/notifications?limit=20&offset=0&unreadOnly=true
```

### Get Specific Notification
```bash
GET /api/notifications/:id
```

### Mark as Read
```bash
PATCH /api/notifications/:id/read
```

### Delete Notification
```bash
DELETE /api/notifications/:id
```

---

## ⚙️ Notification Preferences

### Get Preferences
```bash
GET /api/notifications/preferences/me
```

### Update Preferences
```bash
PUT /api/notifications/preferences/me
{
  "pushEnabled": true,
  "emailEnabled": true,
  "smsEnabled": false,
  "inAppEnabled": true,
  "orderUpdates": true,
  "promotions": false,
  "systemAlerts": true
}
```

---

## 📱 Device Management

### Register Device Token
```bash
POST /api/notifications/devices/register
{
  "token": "device-push-token",
  "deviceType": "ios|android|web",
  "deviceName": "iPhone 14 Pro"
}
```

### Get User Devices
```bash
GET /api/notifications/devices/me
```

---

## 📧 Email Templates

### Create Template
```bash
POST /api/email/templates
{
  "name": "welcome",
  "subject": "Welcome {{username}}!",
  "htmlBody": "<html>...</html>",
  "textBody": "Plain text version",
  "variables": ["username", "appUrl"],
  "isActive": true
}
```

### List All Templates
```bash
GET /api/email/templates
```

### Get Template by Name
```bash
GET /api/email/templates/:name
```

### Update Template
```bash
PUT /api/email/templates/:name
{
  "subject": "Updated subject",
  "htmlBody": "<html>...</html>",
  "isActive": true
}
```

### Delete Template
```bash
DELETE /api/email/templates/:name
```

---

## 👤 User Email Management

### Register User Email
```bash
POST /api/email/users
{
  "userId": "uuid",
  "email": "user@example.com",
  "isVerified": true
}
```

### Get User Email
```bash
GET /api/email/users/:userId
```

---

## 🏥 Health Check

### Service Info
```bash
GET /
```

### Health Status
```bash
GET /health
```

---

## 📝 Template Variables

Common template variables used in email templates:

| Variable | Description | Example |
|----------|-------------|---------|
| `{{username}}` | User's name | John Doe |
| `{{email}}` | User's email | user@example.com |
| `{{otp}}` | One-time password | 123456 |
| `{{expiryMinutes}}` | OTP expiry time | 10 |
| `{{orderNumber}}` | Order number | ORD-12345 |
| `{{orderDate}}` | Order date | 2025-12-31 |
| `{{totalAmount}}` | Order total | $99.99 |
| `{{trackingUrl}}` | Tracking link | https://... |
| `{{appUrl}}` | App URL | https://app.grably.com |
| `{{status}}` | Status text | Delivered |
| `{{statusMessage}}` | Status message | Your order has been delivered |

---

## 🎨 Pre-built Templates

| Template Name | Use Case | Required Variables |
|--------------|----------|-------------------|
| `welcome` | Welcome new users | username, appUrl |
| `otp` | Verification code | username, otp, expiryMinutes |
| `order_confirmation` | Order confirmed | username, orderNumber, orderDate, totalAmount, trackingUrl |
| `order_status_update` | Order status change | username, orderNumber, status, statusMessage |

---

## ⚠️ Error Responses

All error responses follow this format:
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (dev only)",
  "timestamp": "2025-12-31T12:00:00.000Z"
}
```

Common status codes:
- `400` - Validation error
- `401` - Unauthorized (missing/invalid token)
- `404` - Resource not found
- `409` - Conflict (e.g., duplicate template name)
- `500` - Server error

---

## 🎯 Success Responses

All success responses follow this format:
```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... },
  "timestamp": "2025-12-31T12:00:00.000Z"
}
```

---

## 💡 Tips

1. **Always check user preferences** - The system automatically respects user notification preferences
2. **Use templates** - Templates provide consistent branding and easier maintenance
3. **Test with unreadOnly=true** - Quickly see only unread notifications
4. **Register emails first** - Users must have an email registered before receiving email notifications
5. **Use meaningful template names** - Use descriptive names like `password_reset`, not `template1`
6. **Include fallback text** - Always provide a plain text version in templates
7. **Monitor dispatch results** - Check the dispatchResults in the response to see which channels succeeded

---

## 🚀 Quick Start Example

```bash
# 1. Register user email
curl -X POST http://localhost:5003/api/email/users \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "isVerified": true
  }'

# 2. Send notification with template
curl -X POST http://localhost:5003/api/notifications/send \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "123e4567-e89b-12d3-a456-426614174000",
    "title": "Welcome!",
    "body": "Thanks for joining",
    "type": "email",
    "templateName": "welcome",
    "templateVariables": {
      "username": "John Doe",
      "appUrl": "https://app.grably.com"
    }
  }'
```
