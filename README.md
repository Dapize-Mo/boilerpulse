# BoilerPulse

A modern, intuitive dashboard for managing Brightspace assignments with calendar, list, and timeline views.

## Features

- **Multiple View Modes**: Switch between calendar, list, and timeline views
- **Course Management**: Organize assignments by course with color coding
- **Assignment Tracking**: Mark assignments as complete/incomplete, track grades
- **Brightspace Integration**: Import assignments from .ics or .csv exports
- **Dark Mode**: Full dark mode support
- **Real-time Sync**: Firebase-powered real-time data synchronization
- **Responsive Design**: Works great on desktop and mobile

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Backend**: Firebase (Firestore + Authentication)
- **Calendar**: FullCalendar.js
- **Routing**: React Router
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **File Parsing**: PapaCSV (CSV), ical.js (ICS)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Firebase project (free tier works fine)

### Setup Instructions

1. **Clone the repository**

```bash
git clone <repository-url>
cd boilerpulse
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up Firebase**

   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project (or use existing)
   - Enable **Authentication** → Enable Google sign-in provider
   - Enable **Firestore Database** → Start in production mode
   - Go to Project Settings → Add a Web App
   - Copy your Firebase configuration

4. **Configure environment variables**

   Create a `.env` file in the root directory:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

5. **Set up Firestore Security Rules**

   In Firebase Console → Firestore Database → Rules, use:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /courses/{courseId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }

    match /assignments/{assignmentId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

6. **Run the development server**

```bash
npm run dev
```

   Open [http://localhost:5173](http://localhost:5173) in your browser.

## Deployment

### Deploy to Vercel

1. **Install Vercel CLI** (optional)

```bash
npm i -g vercel
```

2. **Deploy via GitHub** (recommended)

   - Push your code to GitHub
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Add environment variables in Vercel dashboard
   - Deploy!

3. **Or deploy via CLI**

```bash
vercel
```

4. **Add environment variables**

   In Vercel Dashboard → Project Settings → Environment Variables, add all your Firebase config variables.

### Deploy to other platforms

The app is a static SPA and can be deployed to:
- Netlify
- Firebase Hosting
- GitHub Pages
- Any static hosting service

Build command: `npm run build`
Output directory: `dist`

## Usage Guide

### Adding Courses

1. Click "Add Course" on the Dashboard
2. Fill in course details (code, name, instructor, etc.)
3. Choose a color for easy identification
4. Optionally add Brightspace link

### Adding Assignments

1. Click "Add Assignment"
2. Select course, enter details, set due date
3. Assignment appears in all views

### Importing from Brightspace

1. Go to Brightspace Calendar → Export → Download .ics or .csv
2. Go to Import page in BoilerPulse
3. Upload the file
4. Review and import assignments

### View Modes

- **Calendar**: Month/week/day grid view with color-coded assignments
- **List**: Organized by day of the week
- **Timeline**: Grouped by urgency (overdue, today, tomorrow, this week, later)

## Project Structure

```
src/
├── components/        # Reusable UI components
│   ├── auth/         # Authentication components
│   ├── calendar/     # Calendar view components
│   ├── dashboard/    # Dashboard components
│   ├── assignments/  # Assignment management
│   └── common/       # Shared components (Button, Card, Modal)
├── contexts/         # React contexts (Auth, Theme)
├── lib/              # Third-party library configs (Firebase)
├── pages/            # Page components
├── services/         # API services (Firestore operations)
├── types/            # TypeScript type definitions
└── utils/            # Utility functions
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for your own purposes.

## Acknowledgments

- Built for Purdue students to better manage Brightspace assignments
- Inspired by Google Calendar and Notion's clean design
- Uses FullCalendar.js for the calendar interface
