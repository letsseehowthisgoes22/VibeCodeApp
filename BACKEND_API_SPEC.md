# Backend API Integration Guide

This guide will help you build the backend API to handle email sending and card processing.

## Overview

The BizScan Pro app sends data to your backend in two scenarios:
1. **Save Card** - When user selects "Save Only"
2. **Send Email** - When user confirms sending an email after previewing it

## Required Backend Endpoints

### 1. POST /api/process-card

Saves card data to your database/CRM.

**Request Body:**
```json
{
  "card_data": {
    "id": "1234567890",
    "name": "John Smith",
    "title": "CEO",
    "company": "TechCorp",
    "email": "john@techcorp.com",
    "phone": "+1 555-123-4567",
    "website": "https://www.techcorp.com",
    "address": "123 Business Ave, San Francisco, CA",
    "notes": "Industry: Technology\nLinkedIn: https://linkedin.com/company/techcorp",
    "imageUri": "file:///path/to/image.jpg"
  },
  "action_type": "SAVE_ONLY"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Card saved successfully!",
  "card_id": "unique-card-id-from-your-db"
}
```

---

### 2. POST /api/send-email

Sends the email with the confirmed content.

**Request Body:**
```json
{
  "card_data": {
    "name": "John Smith",
    "email": "john@techcorp.com",
    "company": "TechCorp",
    "title": "CEO"
  },
  "email_content": {
    "from": {
      "name": "Your Name",
      "email": "you@example.com"
    },
    "to": {
      "name": "John Smith",
      "email": "john@techcorp.com"
    },
    "subject": "Great meeting you, John!",
    "body": "Hi John,\n\nIt was wonderful meeting you at our recent meeting. I wanted to follow up and connect.\n\nI'm particularly impressed by TechCorp's innovative approach to technology solutions. Your role as CEO must be quite exciting in this rapidly evolving industry.\n\nLooking forward to staying in touch!\n\nBest regards,\nYour Name"
  },
  "template_id": "template_1",
  "confirmation_status": true
}
```

**Important:** The `confirmation_status: true` flag ensures the email is only sent after user approval in the preview screen.

**Response:**
```json
{
  "success": true,
  "message": "Email sent successfully!",
  "email_id": "unique-email-id"
}
```

---

## Backend Implementation Examples

### Node.js + Express Example

```javascript
const express = require('express');
const nodemailer = require('nodemailer');
const app = express();

app.use(express.json());

// Email transporter configuration
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

// POST /api/process-card
app.post('/api/process-card', async (req, res) => {
  try {
    const { card_data, action_type } = req.body;

    // Save to your database
    // const savedCard = await db.cards.create(card_data);

    res.json({
      success: true,
      message: 'Card saved successfully!',
      card_id: 'generated-id',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// POST /api/send-email
app.post('/api/send-email', async (req, res) => {
  try {
    const { email_content, confirmation_status } = req.body;

    // Security check: Only send if explicitly confirmed
    if (confirmation_status !== true) {
      return res.status(400).json({
        success: false,
        error: 'Email must be confirmed before sending',
      });
    }

    // Send email
    await transporter.sendMail({
      from: `"${email_content.from.name}" <${email_content.from.email}>`,
      to: email_content.to.email,
      subject: email_content.subject,
      text: email_content.body,
    });

    res.json({
      success: true,
      message: 'Email sent successfully!',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.listen(3000, () => {
  console.log('Backend running on port 3000');
});
```

---

### Python + Flask Example

```python
from flask import Flask, request, jsonify
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

app = Flask(__name__)

@app.route('/api/process-card', methods=['POST'])
def process_card():
    data = request.json
    card_data = data.get('card_data')
    action_type = data.get('action_type')

    # Save to your database
    # saved_card = db.cards.insert(card_data)

    return jsonify({
        'success': True,
        'message': 'Card saved successfully!',
        'card_id': 'generated-id'
    })

@app.route('/api/send-email', methods=['POST'])
def send_email():
    data = request.json
    email_content = data.get('email_content')
    confirmation_status = data.get('confirmation_status')

    # Security check
    if confirmation_status != True:
        return jsonify({
            'success': False,
            'error': 'Email must be confirmed before sending'
        }), 400

    # Send email
    msg = MIMEMultipart()
    msg['From'] = f"{email_content['from']['name']} <{email_content['from']['email']}>"
    msg['To'] = email_content['to']['email']
    msg['Subject'] = email_content['subject']
    msg.attach(MIMEText(email_content['body'], 'plain'))

    with smtplib.SMTP_SSL('smtp.gmail.com', 465) as server:
        server.login(os.getenv('SMTP_USER'), os.getenv('SMTP_PASSWORD'))
        server.send_message(msg)

    return jsonify({
        'success': True,
        'message': 'Email sent successfully!'
    })

if __name__ == '__main__':
    app.run(port=3000)
```

---

## Environment Variables

Create a `.env` file in your backend:

```env
# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/bizscanco

# API Configuration
PORT=3000
NODE_ENV=production
```

---

## Security Considerations

1. **Confirmation Flag**: Always check `confirmation_status: true` before sending emails
2. **Rate Limiting**: Implement rate limiting to prevent abuse
3. **Email Validation**: Validate email addresses before sending
4. **Authentication**: Add API key or JWT authentication
5. **CORS**: Configure CORS properly for your domain

---

## Testing Your Backend

Use cURL to test:

```bash
# Test process-card endpoint
curl -X POST http://localhost:3000/api/process-card \
  -H "Content-Type: application/json" \
  -d '{
    "card_data": {
      "name": "Test User",
      "email": "test@example.com"
    },
    "action_type": "SAVE_ONLY"
  }'

# Test send-email endpoint
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "email_content": {
      "from": {"name": "You", "email": "you@example.com"},
      "to": {"name": "Test", "email": "test@example.com"},
      "subject": "Test",
      "body": "Test message"
    },
    "confirmation_status": true
  }'
```

---

## Email Service Providers

Choose an email service:

1. **Gmail** - Free for personal use
2. **SendGrid** - 100 emails/day free
3. **Mailgun** - Pay as you go
4. **AWS SES** - Very affordable
5. **Resend** - Modern developer experience

---

## Connecting Your Backend to the App

1. Update `/src/api/config.ts` with your backend URL
2. Uncomment production code in `/src/api/card-service.ts`
3. Deploy your backend
4. Test the integration

See `BACKEND_INTEGRATION.md` for step-by-step instructions.
