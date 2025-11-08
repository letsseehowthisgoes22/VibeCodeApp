# Deployment & Export Guide

## Overview

Your BizScan Pro app is ready to connect to a backend! This guide will help you export the app and set up the backend integration.

## 📦 What's Included

### Frontend (Mobile App)
- ✅ Complete business card scanner with AI OCR
- ✅ AI enrichment suggestions
- ✅ Settings screen for email configuration
- ✅ Email preview with AI personalization
- ✅ Confirmation flow before sending

### Backend Integration Points
- API configuration file (`src/api/config.ts`)
- Email service (`src/api/email-service.ts`)
- Card processing service (`src/api/card-service.ts`)
- Complete API specifications (`BACKEND_API_SPEC.md`)

---

## 🚀 Step 1: Configure Your Backend URL

### Update `src/api/config.ts`

```typescript
export const API_CONFIG = {
  BASE_URL: "https://your-backend-url.com/api",  // <-- Change this!
  // ...
};
```

**Options:**
- Local development: `"http://localhost:3000/api"`
- Production: `"https://api.yourdomain.com"`
- Use environment variable: `process.env.EXPO_PUBLIC_API_URL`

---

## 🔌 Step 2: Enable Production API Calls

### In `src/api/card-service.ts` (line ~147):

**Uncomment the production code:**

```typescript
export async function processCard(request: ProcessCardRequest): Promise<ProcessCardResponse> {
  try {
    // UNCOMMENT THIS BLOCK:
    const response = await apiRequest<ProcessCardResponse>(
      "/process-card",
      {
        method: "POST",
        body: JSON.stringify({
          card_data: request.cardData,
          action_type: request.actionType,
        }),
      }
    );

    return response;

    // DELETE OR COMMENT OUT THE DEMO CODE BELOW
  } catch (error) {
    // error handling...
  }
}
```

### In `src/api/email-service.ts` (line ~35):

**Uncomment the production code:**

```typescript
export async function sendEmail(request: SendEmailRequest): Promise<ProcessCardResponse> {
  try {
    // ... validation ...

    // UNCOMMENT THIS BLOCK:
    const response = await apiRequest<ProcessCardResponse>(
      "/send-email",
      {
        method: "POST",
        body: JSON.stringify({
          card_data: request.cardData,
          email_content: request.emailContent,
          template_id: request.templateId,
          confirmation_status: request.confirmationStatus,
        }),
      }
    );

    return response;

    // DELETE OR COMMENT OUT THE DEMO CODE BELOW
  } catch (error) {
    // error handling...
  }
}
```

---

## 🏗️ Step 3: Build Your Backend

See `BACKEND_API_SPEC.md` for complete backend specifications and examples.

### Required Endpoints:

1. **POST /api/process-card** - Save card data
2. **POST /api/send-email** - Send confirmed emails

### Quick Start with Node.js:

```bash
mkdir bizscanco-backend
cd bizscanco-backend
npm init -y
npm install express nodemailer cors dotenv
```

Copy the example code from `BACKEND_API_SPEC.md` and customize it.

---

## 🌐 Step 4: Deploy Your Backend

### Option A: Railway
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### Option B: Render
1. Push your backend code to GitHub
2. Go to render.com
3. New → Web Service
4. Connect your repository
5. Deploy

### Option C: Heroku
```bash
heroku create your-app-name
git push heroku main
```

### Option D: Vercel (Serverless)
```bash
npm install -g vercel
vercel
```

---

## 📱 Step 5: Test the Integration

### 1. Update your backend URL in the app
### 2. Test locally first:

```bash
# In your backend directory
npm start

# In your app directory
# Update API_CONFIG.BASE_URL to "http://your-local-ip:3000/api"
```

### 3. Scan a business card and try:
- Save Only → Should save to your database
- Send Email → Should preview, then actually send

---

## 🔒 Step 6: Add Authentication (Recommended)

Add API key authentication to your backend:

```javascript
// Backend middleware
app.use((req, res, next) => {
  const apiKey = req.headers['x-api-key'];

  if (apiKey !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  next();
});
```

Update `src/api/config.ts`:

```typescript
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": process.env.EXPO_PUBLIC_API_KEY,  // <-- Add this
      ...options.headers,
    },
  });

  // ...
}
```

---

## 📧 Step 7: Configure Email Sending

Choose an email service:

### Option A: Gmail (Simple, Free)
```javascript
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,  // Not your regular password!
  },
});
```

**Get Gmail App Password:**
1. Go to Google Account settings
2. Security → 2-Step Verification
3. App passwords → Generate

### Option B: SendGrid (Reliable, 100 emails/day free)
```bash
npm install @sendgrid/mail
```

```javascript
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

await sgMail.send({
  to: email_content.to.email,
  from: email_content.from.email,
  subject: email_content.subject,
  text: email_content.body,
});
```

### Option C: Resend (Modern, Developer-Friendly)
```bash
npm install resend
```

```javascript
const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: email_content.from.email,
  to: email_content.to.email,
  subject: email_content.subject,
  text: email_content.body,
});
```

---

## ✅ Final Checklist

- [ ] Backend deployed and accessible
- [ ] Environment variables configured
- [ ] Email service set up and tested
- [ ] API_CONFIG.BASE_URL updated in app
- [ ] Production API calls uncommented
- [ ] Authentication added (optional but recommended)
- [ ] Test card saving
- [ ] Test email sending
- [ ] Error handling tested

---

## 🐛 Troubleshooting

### "Network request failed"
- Check if backend is running
- Check if BASE_URL is correct
- Check CORS configuration on backend

### "Email not sending"
- Check SMTP credentials
- Check email service API key
- Check firewall/port settings
- Check email service logs

### "Unauthorized" errors
- Check API key matches
- Check authentication middleware

---

## 📚 Additional Resources

- [Node.js + Express Tutorial](https://expressjs.com/en/starter/hello-world.html)
- [Nodemailer Documentation](https://nodemailer.com/)
- [SendGrid API Docs](https://docs.sendgrid.com/)
- [Resend Documentation](https://resend.com/docs)

---

## 🎉 You're Ready!

Your app now has:
✅ Complete frontend
✅ Backend integration points
✅ Email preview & confirmation
✅ AI-powered personalization
✅ Settings management

Just deploy your backend and update the API URL to go live!
