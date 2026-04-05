# RideBoard Frontend

Performance-driven motorcycle ride event mobile app built with React Native and Expo.

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Navigation**: React Navigation (Bottom Tabs)
- **State Management**: TanStack Query
- **Authentication**: Firebase Auth
- **Internationalization**: react-i18next (English, Spanish, Vietnamese)
- **Theme**: Custom token-based theming (Performance Dark / Classic Warm)

## Setup

### Prerequisites

- Node.js 18+ and npm
- Expo CLI (installed via npx)
- iOS Simulator (Mac) or Android Emulator

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on specific platforms
npm run ios
npm run android
npm run web
```

### Web Deployment (Vercel)

This application supports compilation to standard Web via Expo Web. To deploy this frontend to Vercel:
1. Import this repository into Vercel.
2. In the "**Framework Preset**" dropdown, select "**Other**" (or leave empty).
3. Set the "**Build Command**" to: `npx expo export -p web`
4. Set the "**Output Directory**" to: `dist`
5. Vercel will automatically build and distribute the react-native application to the web edge.

### Firebase Configuration

Before running the app, update Firebase credentials in `src/config/index.ts`:

```typescript
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

## Project Structure

```
src/
├── components/      # Reusable UI components
├── screens/         # Screen components
├── theme/           # Theme system and tokens
├── i18n/            # Internationalization files
├── services/        # API services and Firebase
├── navigation/      # Navigation configuration
├── hooks/           # Custom React hooks
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
└── config/          # App configuration
```

## Design System

### Theme: Performance Dark (Default)

- **Primary**: Neon Green (`#39FF14`) - Actions, CTAs
- **Secondary**: Purple (`#8B5CF6`) - Premium emphasis
- **Gold**: `#FACC15` - Ratings, achievements

### Glow Rules

- Glow is applied **ONLY** to Primary CTA buttons
- Glow is **disabled** in Classic Warm theme
- No glow on cards, text, icons, badges, or secondary buttons

### Spacing Scale

4px base unit: 4, 8, 12, 16, 20, 24, 32,40

### Radius System

- Small controls: 12px
- Buttons: 14px
- Cards: 16px
- Hero containers: 20px

## Internationalization

The app supports three languages:

- **en**: English (default)
- **es**: Spanish
- **vi**: Vietnamese

All user-facing text must use i18n keys. No hardcoded strings allowed.

## Screens

1. **Login Screen** ✅ - Firebase email/password authentication
2. **Feed Screen** ✅ - Local ride events
3. **RideEvent Detail Screen** ✅ - Full ride information
4. **Create/Edit RideEvent Screen** ✅ - Single shared form
5. **Profile Screen** ✅ - User profile and rides
6. **Notifications Screen** ✅ - Activity notifications
7. **Onboarding Process** ✅ - User status detection and username selection

## Development Rules

### MUST DO

- Use theme tokens for all colors, spacing, and radii
- Follow spacing scale exactly (4px base)
- Apply glow ONLY to primary CTA buttons
- Use i18n for all user-facing text
- Maintain WCAG AA contrast minimums
- Minimum tap target 44x44px

### MUST NOT DO

- Hardcode hex color values
- Add glow to non-CTA elements
- Use arbitrary spacing values
- Hardcode user-facing strings
- Implement features not in specification

## Extending Legal Documents

The application dynamically fetches legal markdown documents via `GET /v1/legal/:documentType` (e.g. `privacy-policy`). 
Until the backend supplies them, the frontend falls back to standard `.md` placeholders residing in `assets/legal/`.

**To add a new document:**
1. Place your `markdown_file.md` in `assets/legal/`.
2. Update `src/services/legalService.ts` local fallback schema to require your new `.md` asset.
3. Open `src/screens/AboutScreen.tsx` and add a new entry to the `options` array:
   `{ title: 'Community Guidelines', documentType: 'community-guidelines' }`

## Implementation Order

1. ✅ Project Foundation & Setup
2. ✅ Design System Foundation
3. ✅ Core Reusable Components (PrimaryButton, SecondaryButton)
4. ✅ i18n Infrastructure
5. ✅ API Services Layer
6. ✅ Login Screen
7. ✅ Feed Screen
8. ✅ RideEvent Detail Screen
9. ✅ Create/Edit RideEvent Screen
10. ✅ Profile Screen
11. ✅ Notifications Screen
12. ✅ Onboarding Process

## Documentation

- `FRONTEND_MASTER_PROMPT.md` - Agent instructions
- `projectrules.md` - Core product rules
- `projectspec-frontend.md` - Screen specifications
- `rideboard-ui-design-system.md` - Design system details
- `agent-timeline-tasks.md` - Development timeline log

## License

ISC
