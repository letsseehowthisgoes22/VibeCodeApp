# BizScan Pro

A beautiful, production-ready business card scanner app with intelligent action routing, real-time OCR, AI-powered data enrichment, and smart email automation. Built with React Native and Expo.

## Features

### Core Functionality
- **Camera Capture** - Professional card scanning with alignment guides
- **Photo Library Support** - Choose existing images from your photo library
- **AI-Powered OCR** - Real-time text recognition using OpenAI Vision API (GPT-4o)
- **Smart Company Name Imputation** - Automatically extracts company names from email domains
- **AI Data Enrichment** - Intelligent suggestions for company websites, industry, and LinkedIn profiles
- **Review & Edit with AI Validation** - Manual verification with AI-powered suggestions
- **Settings Management** - Configure sender email and manage email templates
- **AI-Powered Email Personalization** - Automatically generates personalized email content
- **Email Preview & Confirmation** - Review AI-generated emails before sending
- **Smart Actions** - Three distinct processing paths:
  - Save Only
  - Save & Send Email Template 1
  - Save & Send Email Template 2
- **Success Feedback** - Beautiful animations and confirmation

### Design Highlights
- Clean, modern UI following Apple Human Interface Guidelines
- Smooth spring-based animations using Reanimated v3
- Professional gradient backgrounds
- Intuitive touch interactions with haptic-like feedback
- Fully responsive keyboard handling
- Clear visual distinction for AI suggestions
- Modal email preview with safety warnings

## Tech Stack

- **Framework**: React Native 0.76.7 with Expo SDK 53
- **Navigation**: React Navigation 7 (Native Stack)
- **State Management**: Zustand
- **Styling**: NativeWind (TailwindCSS for React Native)
- **Animations**: React Native Reanimated v3
- **Camera**: expo-camera
- **Photo Picker**: expo-image-picker
- **Image Processing**: expo-image-manipulator
- **OCR**: OpenAI GPT-4o Vision API

## Project Structure

```
/src
  /api
    card-service.ts       # Backend API integration with enrichment
  /components             # Reusable UI components (future)
  /navigation
    RootNavigator.tsx     # Main navigation configuration
  /screens
    HomeScreen.tsx        # Landing screen with hero CTA
    CameraScreen.tsx      # Card capture interface
    ReviewScreen.tsx      # Data verification with AI suggestions
    ActionScreen.tsx      # Action selection
    SuccessScreen.tsx     # Success confirmation
  /state
    cardStore.ts          # Zustand store for card & enrichment data
  /types
    card.ts               # TypeScript interfaces
```

## User Flow

1. **Home Screen** → Tap "Scan Business Card"
2. **Camera Screen** →
   - Take a live photo with alignment guides, OR
   - Choose an existing photo from your library
3. **Processing** → AI analyzes the image and extracts contact information
4. **Data Enrichment** → AI automatically suggests additional information
5. **Review Screen** →
   - Verify and edit parsed contact information
   - Review AI suggestions for company, website, industry, and LinkedIn
   - Approve individual suggestions with checkboxes
6. **Action Screen** → Choose processing action:
   - Save Only
   - Save & Send Template 1
   - Save & Send Template 2
7. **Success Screen** → Confirmation with options to scan another or return home

## OCR & AI Enrichment

The app uses **OpenAI GPT-4o Vision API** for real-time business card text extraction and intelligent data enrichment. The OCR functionality is **already implemented and working** - no additional setup needed!

### How It Works

#### 1. Card Scanning & OCR
1. User captures or selects a business card image
2. Image is converted to base64 format
3. Sent to OpenAI Vision API with structured prompt
4. AI extracts: name, title, company, email, phone, website, address

#### 2. Smart Company Name Imputation
- If company name is missing or generic
- AND email domain is not a free provider (gmail, yahoo, etc.)
- THEN extracts and formats company name from email domain
- Example: `john@acme-solutions.co.uk` → "Acme Solutions"

#### 3. AI Data Enrichment
- Uses extracted name, title, and company to suggest:
  - Official company name (if imputed)
  - Company website URL
  - Industry sector
  - LinkedIn profile/company page
- Only shows high-confidence suggestions
- User can selectively approve suggestions

#### 4. User Validation
- Parsed data displayed in editable fields
- AI suggestions shown with distinctive blue badges
- Checkbox approval for each suggestion
- Approved suggestions merge into final data
- Industry and LinkedIn added to notes field

The OpenAI API key is already configured in your Vibecode environment.

## Backend Integration (Optional)

If you want to save cards to your own backend or trigger email workflows, you can implement the `processCard` function in `/src/api/card-service.ts`.

### Required Backend Endpoint

#### POST /process-card
Receives: Card data (with merged AI suggestions) + action type
Returns: Success confirmation

```json
{
  "card_data": {
    "name": "John Smith",
    "title": "CEO",
    "company": "TechCorp",
    "email": "john@techcorp.com",
    "phone": "+1 555-123-4567",
    "website": "https://www.techcorp.com",
    "address": "123 Business Ave",
    "notes": "Industry: Technology\nLinkedIn: https://linkedin.com/company/techcorp"
  },
  "action_type": "SAVE_ONLY" | "SEND_EMAIL_1" | "SEND_EMAIL_2"
}
```

The card data sent to your backend includes all user-approved AI enrichment suggestions merged into the appropriate fields.

Currently, the app shows success messages without actually sending data. Implement your backend endpoint and uncomment the production code in `processCard()` to enable real saving/emailing.

## Current Status

**Version**: 2.0.0 - AI-Enhanced

✅ **Camera capture with professional UI**
✅ **Photo library picker**
✅ **Real-time AI OCR with OpenAI GPT-4o Vision**
✅ **Smart company name imputation from email domains**
✅ **AI-powered data enrichment suggestions**
✅ **Interactive suggestion approval with checkboxes**
✅ **Review and edit parsed data with AI validation**
✅ **Three action workflows**
✅ **Beautiful animations throughout**
✅ **Zero TypeScript errors**
✅ **Production-ready code**

### What Works Right Now

- Scan business cards by taking a photo or choosing from library
- AI automatically extracts all contact information
- Smart company name extraction from email domains
- AI suggests company website, industry, and LinkedIn
- Review and selectively approve AI suggestions
- Edit any field before saving
- Approved suggestions merge into final contact data
- Choose between 3 different action workflows
- See success confirmation with smooth animations

### What Needs Your Backend (Optional)

The `processCard` function currently shows success messages but doesn't actually save data or send emails. To enable this:

1. Set up your backend API endpoint
2. Update the `processCard` function in `/src/api/card-service.ts`
3. Uncomment the production code blocks

Note: The final data sent to your backend will include all user-approved AI enrichment suggestions.

## Customization

### Changing Colors
Update gradient colors in:
- `HomeScreen.tsx` (lines 82-84)
- `CameraScreen.tsx` (overlay colors)
- `ActionScreen.tsx` (header gradient)
- `SuccessScreen.tsx` (success color)

### Modifying Email Templates
The action types are defined in `/src/types/card.ts`. You can:
- Add more action types
- Rename existing templates
- Update descriptions in `ActionScreen.tsx`

### Styling
All styles use NativeWind (TailwindCSS). Update `tailwind.config.js` to customize:
- Color scheme
- Spacing
- Border radius
- Shadows

## Future Enhancements

Potential features for future versions:
- Card history gallery
- Search and filtering
- Batch card scanning
- Export to multiple CRM platforms
- Offline support with sync
- Advanced OCR with ML models
- Dark mode support
- Multi-language support
- Enhanced AI enrichment with more data sources
- Confidence scores for AI suggestions

## API Configuration

### Company Name Imputation
Free email providers excluded from imputation:
- gmail.com, yahoo.com, hotmail.com, outlook.com
- icloud.com, aol.com, mail.com, protonmail.com
- zoho.com, yandex.com

Add more providers in `/src/api/card-service.ts` if needed.

### AI Enrichment Settings
- Model: GPT-4o-2024-11-20
- Temperature: 0.3 (high confidence)
- Max tokens: 300
- Only shows suggestions with high confidence
- Fails gracefully if API unavailable

## Notes

- Camera permission is requested on first use
- Images are compressed to 1200px width for optimal processing
- All data is stored temporarily in Zustand state
- Mock API calls simulate 1.5-2 second processing time
- AI enrichment runs automatically after OCR
- Enrichment data stored separately from parsed data
- User can approve/reject individual suggestions
