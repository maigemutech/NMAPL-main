# NMA Properties

NMA Properties is a responsive real-estate website and administration portal for NMA Properties Management Ltd.

## Features

- Public project and property listings
- Project and property detail pages
- Unit availability tracking
- Property application and contact forms
- Terms and Privacy Policy pages
- Firebase Authentication and Cloud Firestore
- Role-based staff and administrator dashboard
- Cloudinary image and document uploads

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- A Firebase project with Authentication and Cloud Firestore enabled
- A Cloudinary account for dashboard uploads
- Firebase CLI for Firebase Hosting deployment

## Local setup

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Copy the environment template:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Update `.env.local` with the deployed Firebase web configuration and Cloudinary values. The repository also includes `firebase-applet-config.json` as a local fallback.

4. Start the application:

   ```powershell
   npm run dev
   ```

The development server runs at `http://localhost:3000`.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run lint` | Run TypeScript validation |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run clean` | Remove `dist/` |
| `npm run deploy` | Build and deploy Hosting and Firestore rules |

## Firebase setup

Enable Email/Password and Google authentication in Firebase Console. Enable Cloud Firestore and configure authorized domains for your production hostname.

Deploy only Firestore rules:

```powershell
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules
```

Deploy Hosting and rules together:

```powershell
npm run deploy
```

Firebase Hosting is configured in `firebase.json` to serve `dist/` and route React Router paths to `index.html`. The default project is defined in `.firebaserc`.

## Environment variables

The following variables are read at build time:

- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_DATABASE_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_MEASUREMENT_ID`
- `VITE_CLOUDINARY_CLOUD_NAME`
- `VITE_CLOUDINARY_UPLOAD_PRESET`

Never place private service-account credentials or server-only secrets in `VITE_*` variables: Vite embeds these values in the browser bundle.

## Routes

- `/` - Home
- `/projects` and `/projects/:id` - Projects
- `/properties` and `/properties/:id` - Properties
- `/application` - Property application
- `/contact` - Contact form
- `/about` - Company information
- `/terms` - Terms and Conditions
- `/privacy` - Privacy Policy
- `/login` - Authentication
- `/dashboard` - Staff and administrator dashboard

## Security checklist

- Review and deploy `firestore.rules` before production use.
- Restrict Cloudinary unsigned uploads with an upload-preset allowlist.
- Add the production domain to Firebase Authentication authorized domains.
- Enable Firebase App Check when its providers are configured for the project.
- Review public listing and dashboard role assumptions before accepting real customer data.
- Remove or rotate credentials that have been exposed outside the intended environment.

## Project structure

```text
src/
  components/       Shared UI components
  context/          React providers
  lib/              Firebase and inventory utilities
  pages/            Routed pages
  App.tsx           Application routes
firebase.json       Firebase Hosting and Firestore configuration
.firebaserc         Default Firebase project
firestore.rules     Firestore authorization rules
.env.example        Public build-time configuration template
```
