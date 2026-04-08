# Kairex

Kairex is a production-ready Next.js App Router application for global hospitality talent discovery, CV creation, employer wallet management, and authenticated user profiles.

## Stack

- Next.js 15
- TypeScript
- Tailwind CSS
- Firebase Auth
- Cloud Firestore

## Implemented Features

- Login landing page with:
  - username field
  - email field
  - Google sign-in
  - email magic-link authentication
- Protected dashboard and routed application pages:
  - `/dashboard`
  - `/find-talent`
  - `/create-cv`
  - `/employer-wallet`
  - `/profile`
- Find Talent with:
  - global hospitality role filters
  - country and city filtering
  - Firestore-backed published CV results
- Create CV with:
  - manual CV builder
  - AI voice-assisted CV builder using browser speech recognition and speech synthesis
  - multilingual voice locale selection
  - save and publish actions
- Employer Wallet with:
  - Firestore-backed balance
  - add funds
  - transaction history
- User Profile with:
  - account information
  - editable username
  - uploaded CV overview

## Firestore Collections

- `users`
- `cvs`
- `wallets`
- `walletTransactions`

## Environment Setup

Create `.env.local` from `.env.example` and add your Firebase web app values:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

## Firebase Setup

1. Create a Firebase project.
2. Enable Authentication:
   - Google provider
   - Email link sign-in
3. Add `localhost` and your production domain to Authorized Domains in Firebase Auth.
4. Create a Firestore database.
5. Deploy the included security rules and indexes:
   - `firestore.rules`
   - `firestore.indexes.json`

## How To Run

1. Install dependencies:

```bash
npm install
```

2. Add your Firebase config to `.env.local`.

3. Start the development server:

```bash
npm run dev
```

4. Open:

```bash
http://localhost:3000
```

5. Build for production verification:

```bash
npm run build
```

## Voice Feature Notes

- The AI voice-assisted CV builder uses browser-native speech APIs.
- Speech recognition and speech synthesis availability depends on browser support.
- Chrome-based browsers provide the best support today.

## Deployment

The app is ready for deployment on Vercel once Firebase environment variables and Firebase project configuration are set.
