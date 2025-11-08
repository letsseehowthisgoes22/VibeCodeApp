# BizScan Pro

A beautiful, production-ready business card scanner app with intelligent action routing. Built with React Native and Expo.

## Features

### Core Functionality
- **Camera Capture** - Professional card scanning with alignment guides
- **OCR Processing** - Automatic text recognition and data parsing
- **Review & Edit** - Manual verification and editing of parsed data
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

## Tech Stack

- **Framework**: React Native 0.76.7 with Expo SDK 53
- **Navigation**: React Navigation 7 (Native Stack)
- **State Management**: Zustand
- **Styling**: NativeWind (TailwindCSS for React Native)
- **Animations**: React Native Reanimated v3
- **Camera**: expo-camera
- **Image Processing**: expo-image-manipulator

## Project Structure

```
/src
  /api
    card-service.ts       # Backend API integration
  /components             # Reusable UI components (future)
  /navigation
    RootNavigator.tsx     # Main navigation configuration
  /screens
    HomeScreen.tsx        # Landing screen with hero CTA
    CameraScreen.tsx      # Card capture interface
    ReviewScreen.tsx      # Data verification and editing
    ActionScreen.tsx      # Action selection
    SuccessScreen.tsx     # Success confirmation
  /state
    cardStore.ts          # Zustand store for card data
  /types
    card.ts               # TypeScript interfaces
```

## User Flow

1. **Home Screen** → Tap "Scan Business Card"
2. **Camera Screen** → Capture card photo with alignment guide
3. **Review Screen** → Verify and edit parsed contact information
4. **Action Screen** → Choose processing action:
   - Save Only
   - Save & Send Template 1
   - Save & Send Template 2
5. **Success Screen** → Confirmation with options to scan another or return home

## Backend Integration

The app is ready to connect to your backend API. Update the following in `/src/api/card-service.ts`:

```typescript
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || "your-api-url";
const API_KEY = process.env.EXPO_PUBLIC_API_KEY || "your-api-key";
```

### Required API Endpoints

#### POST /scan-card
Receives: Image file (multipart/form-data)
Returns: Parsed business card data

```json
{
  "success": true,
  "parsed_data": {
    "name": "John Smith",
    "title": "CEO",
    "company": "TechCorp",
    "email": "john@techcorp.com",
    "phone": "+1 555-123-4567",
    "website": "www.techcorp.com",
    "address": "123 Business Ave"
  }
}
```

#### POST /process-card
Receives: Card data + action type
Returns: Success confirmation

```json
{
  "card_data": { ... },
  "action_type": "SAVE_ONLY" | "SEND_EMAIL_1" | "SEND_EMAIL_2"
}
```

## Environment Variables

Add these to your `.env` file:

```
EXPO_PUBLIC_API_BASE_URL=https://your-backend-api.com/api
EXPO_PUBLIC_API_KEY=your-api-key-here
```

## Current Status

**Version**: 1.0.0 - MVP Complete

The app is fully functional with mock data. To enable live backend integration:

1. Uncomment the production code blocks in `/src/api/card-service.ts`
2. Add your API credentials to environment variables
3. Test the endpoints with your backend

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

## Notes

- Camera permission is requested on first use
- Images are compressed to 1200px width for optimal processing
- All data is stored temporarily in Zustand state
- Mock API calls simulate 1.5-2 second processing time
