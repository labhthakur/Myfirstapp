# Meronote - AI-Powered Transcription & Note-Taking

## Overview
Meronote is a comprehensive AI-powered transcription and note-taking application inspired by Notta and NoteGPT. It enables users to transform audio files and YouTube videos into searchable, intelligent notes with AI-generated summaries, key points, and action items.

## Core Features

### 1. Audio Transcription
- Upload audio files (MP3, WAV, M4A, MP4)
- Automatic transcription using OpenAI Whisper API
- Support for files up to 25MB
- Drag-and-drop file upload interface

### 2. YouTube Transcription
- Extract transcripts from any YouTube video
- Generate AI summaries from video content
- Preserve video source links for reference

### 3. AI-Powered Summaries
- Automatic summary generation using GPT-5
- Extract key points and insights
- Identify action items from content
- On-demand summary regeneration

### 4. Note Management
- Organize all transcriptions in one place
- Search functionality across all notes
- View notes by type (audio, YouTube, text)
- Track creation dates and durations

### 5. Export Capabilities
- Export notes as TXT files
- Export notes as PDF documents
- Preserve formatting and metadata

## Technology Stack

### Frontend
- **React** with TypeScript
- **Wouter** for routing
- **TanStack Query** for data fetching and caching
- **Shadcn UI** component library
- **Tailwind CSS** for styling
- **Lucide React** for icons

### Backend
- **Express.js** server
- **OpenAI API** for transcription (Whisper) and summarization (GPT-5)
- **Multer** for file uploads
- **In-memory storage** for data persistence

### AI Integration
- **OpenAI Whisper** (whisper-1) for audio transcription
- **OpenAI GPT-5** for intelligent summarization
- Structured JSON output for reliable data extraction

## Project Structure

```
/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/           # Shadcn UI components
│   │   │   ├── app-sidebar.tsx
│   │   │   ├── file-dropzone.tsx
│   │   │   ├── theme-provider.tsx
│   │   │   └── theme-toggle.tsx
│   │   ├── pages/
│   │   │   ├── dashboard.tsx
│   │   │   ├── upload.tsx
│   │   │   ├── notes.tsx
│   │   │   └── note-detail.tsx
│   │   ├── App.tsx
│   │   └── index.css
│   └── index.html
├── server/
│   ├── routes.ts
│   ├── storage.ts
│   └── openai.ts
├── shared/
│   └── schema.ts
└── design_guidelines.md
```

## Data Model

### Note Schema
```typescript
{
  id: string (UUID)
  title: string
  sourceType: 'audio' | 'youtube' | 'text'
  sourceUrl?: string
  transcript: string
  summary?: string
  keyPoints?: string[]
  actionItems?: string[]
  timestamps?: Array<{time: number, text: string}>
  duration?: number (seconds)
  createdAt: timestamp
  updatedAt: timestamp
}
```

## API Endpoints

- `GET /api/notes` - Get all notes
- `GET /api/notes/:id` - Get specific note
- `POST /api/transcribe/audio` - Transcribe audio file
- `POST /api/transcribe/youtube` - Transcribe YouTube video
- `POST /api/notes/:id/summarize` - Generate AI summary
- `GET /api/notes/:id/export?format=txt|pdf` - Export note

## Environment Variables

- `OPENAI_API_KEY` - OpenAI API key for Whisper and GPT-5 access
- `SESSION_SECRET` - Secret for session management

## Design System

### Colors
- **Primary**: Purple (250 85% 60%) - Brand color for CTAs and accents
- **Background**: White/Dark gray - Adaptive light/dark mode
- **Text**: Hierarchical (Primary, Secondary, Tertiary)

### Typography
- **Font**: Inter (Google Fonts)
- **Scale**: From 14px (captions) to 56px (hero headlines)

### Components
- Consistent spacing using Tailwind units (4, 6, 8, 12, 16, 20, 24)
- Elevated hover states for interactive elements
- Loading skeletons for async operations
- Empty states for better UX

## User Flows

### Audio Transcription Flow
1. Navigate to Upload page
2. Drag and drop audio file or click to browse
3. Click "Start Transcription"
4. System uploads file and calls Whisper API
5. Redirects to note detail page with transcript
6. User can generate AI summary on demand

### YouTube Transcription Flow
1. Navigate to Upload page > YouTube tab
2. Paste YouTube URL
3. Click "Transcribe Video"
4. System extracts transcript and generates summary
5. Redirects to note detail page

### Note Management Flow
1. View all notes in library
2. Search by title or content
3. Filter by type
4. Click note to view details
5. Generate summary if not exists
6. Export as TXT or PDF

## Development

### Running the App
```bash
npm run dev
```
The app runs on port 5000 with hot reloading enabled.

### Key Features Implementation

#### File Upload
- Uses HTML5 drag-and-drop API
- FormData for multipart uploads
- Client-side validation for file size and type

#### AI Summarization
- Structured prompts for consistent output
- JSON response format for reliable parsing
- Error handling with user-friendly messages

#### Dark Mode
- System preference detection
- LocalStorage persistence
- Smooth theme transitions

## Recent Changes
- October 22, 2025: Initial MVP implementation with core transcription and note-taking features
- Implemented sidebar navigation with Shadcn components
- Added comprehensive search and filtering
- Integrated OpenAI Whisper and GPT-5 APIs
- Built export functionality (TXT/PDF)

## Future Enhancements
- Real-time audio recording from microphone
- Speaker identification and labeling
- Mind map generation from summaries
- Collaborative sharing features
- Additional export formats (DOCX, SRT subtitles)
- Integration with Notion/Google Docs
- Mobile responsive optimizations
- Batch processing for multiple files
