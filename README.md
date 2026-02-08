# 🎬 AI Educational Video Generator - Frontend

A stunning, premium web application for generating AI-powered educational videos with Manim animations and natural voiceovers.

![React](https://img.shields.io/badge/React-19.1-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-7.0-646CFF?logo=vite)
![Firebase](https://img.shields.io/badge/Firebase-12.0-FFCA28?logo=firebase)

## ✨ Features

- 🤖 **AI-Powered Generation** - Enter any topic and get a professional educational video
- 📊 **Real-Time Progress Tracking** - Watch your video being generated step-by-step
- 🎨 **Premium Dark Theme** - Glassmorphism design with smooth animations
- 📚 **Video Library** - Browse, search, and filter all generated videos
- ⬇️ **Easy Downloads** - Download videos directly or copy shareable links

## 🖥️ Screenshots

### Hero Section
Modern landing with animated gradient text and clear call-to-action.

### How It Works
Visual 5-step explainer of the AI video pipeline:
1. Choose Topic → 2. AI Scripting → 3. Manim Animation → 4. Voice Synthesis → 5. Final Video

### Video Library
Grid layout with search, duration filters, and video preview on hover.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/video-gen-ui.git
cd video-gen-ui

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## 🔧 Configuration

### Backend API
The app connects to the video generation backend. Update the API URL in the components if needed:

```javascript
// Current endpoint (in VideoForm.jsx and ProgressTracker.jsx)
https://video-gen-api.onrender.com/api/generate/
https://video-gen-api.onrender.com/api/status/{job_id}/
```

### Firebase
Firebase configuration is in `src/firebase.js`. Update with your own credentials for production:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  // ...
};
```

## 📁 Project Structure

```
video-gen-ui/
├── public/              # Static assets
├── src/
│   ├── components/
│   │   ├── Header.jsx         # Sticky navigation
│   │   ├── HowItWorks.jsx     # Pipeline explainer
│   │   ├── ProgressTracker.jsx # Real-time job status
│   │   ├── VideoForm.jsx      # Topic input & generation
│   │   ├── VideoPlayer.jsx    # Video playback & download
│   │   └── VideoLibrary.jsx   # Video grid with search
│   ├── App.jsx          # Main application layout
│   ├── App.css          # Legacy styles (deprecated)
│   ├── index.css        # Design system & utilities
│   ├── firebase.js      # Firebase configuration
│   └── main.jsx         # React entry point
├── index.html           # HTML template with SEO
├── package.json
└── vite.config.js
```

## 🎨 Design System

### Colors
| Variable | Value | Usage |
|----------|-------|-------|
| `--bg-primary` | `#0a0a1a` | Main background |
| `--accent-primary` | `#6366f1` | Primary actions |
| `--accent-secondary` | `#a855f7` | Gradients |
| `--accent-glow` | `#22d3ee` | Highlights |

### Typography
- **Headings**: Space Grotesk
- **Body**: Inter

### Components
- Glassmorphism cards with `backdrop-filter: blur(16px)`
- Gradient buttons with hover glow effects
- Animated progress indicators
- Skeleton loading states

## 🔗 API Integration

### Generate Video
```javascript
POST /api/generate/
{
  "topic": "How do black holes form?",
  "duration": 60
}

Response:
{
  "job_id": "uuid",
  "status_url": "/api/status/uuid/"
}
```

### Check Status
```javascript
GET /api/status/{job_id}/

Response:
{
  "status": "processing|completed|failed",
  "progress": "Generating video...",
  "firestore_doc_id": "doc_id" // when completed
}
```

## 🛠️ Tech Stack

- **Framework**: React 19 + Vite 7
- **Styling**: Vanilla CSS with custom properties
- **Database**: Firebase Firestore
- **HTTP Client**: Axios
- **Fonts**: Google Fonts (Inter, Space Grotesk)

## 📄 License

MIT License - feel free to use this project for your own purposes.

## 🙏 Acknowledgments

- **Backend**: Gemini AI, Manim, Edge TTS
- **Design**: Inspired by modern glassmorphism trends
- **Icons**: Emoji icons for universal compatibility
