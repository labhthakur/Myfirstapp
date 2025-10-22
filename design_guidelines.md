# Meronote Design Guidelines

## Design Approach
**Selected Approach:** Design System (Utility-Focused Productivity)

**Justification:** Meronote is a productivity tool where efficiency, clarity, and trust are paramount. Drawing inspiration from Notion's organizational clarity, Linear's clean aesthetics, and modern SaaS patterns.

**Core Principles:**
- Clarity over decoration
- Efficiency in workflows
- Professional trustworthiness
- Information accessibility

---

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Primary Brand: 250 85% 60% (Vibrant Purple)
- Primary Hover: 250 85% 50%
- Background: 0 0% 100%
- Surface: 240 10% 98%
- Border: 240 6% 90%
- Text Primary: 240 10% 10%
- Text Secondary: 240 5% 45%
- Success: 142 76% 45%
- Warning: 38 92% 50%

**Dark Mode:**
- Primary Brand: 250 85% 65%
- Primary Hover: 250 85% 75%
- Background: 240 10% 8%
- Surface: 240 8% 12%
- Border: 240 6% 20%
- Text Primary: 0 0% 98%
- Text Secondary: 240 5% 65%
- Success: 142 76% 55%
- Warning: 38 92% 60%

### B. Typography

**Font Stack:** Inter (primary), System UI fallback via Google Fonts CDN

**Hierarchy:**
- Hero Headline: 3.5rem (56px) / font-bold / tracking-tight
- Section Headline: 2.25rem (36px) / font-bold
- Feature Title: 1.5rem (24px) / font-semibold
- Body Large: 1.125rem (18px) / font-normal / leading-relaxed
- Body: 1rem (16px) / font-normal / leading-normal
- Caption: 0.875rem (14px) / font-medium / text-secondary

### C. Layout System

**Spacing Units:** Tailwind units of 4, 8, 12, 16, 20, 24, 32 for consistent rhythm
- Component padding: p-4, p-6, p-8
- Section spacing: py-16, py-20, py-24
- Element gaps: gap-4, gap-6, gap-8
- Container: max-w-7xl with px-6 on mobile, px-8 on desktop

### D. Component Library

**Navigation:**
- Fixed header with blur backdrop (backdrop-blur-xl bg-white/80 dark:bg-gray-900/80)
- Logo left, primary CTA right, navigation center
- Mobile: Hamburger menu with slide-in drawer

**Hero Section:**
- Two-column layout on desktop (text left, visual right)
- Gradient mesh background (subtle purple/blue tones)
- Primary CTA + Secondary link
- Trust indicator (e.g., "Transcribe 10M+ minutes")
- Hero image: Dashboard preview showing transcription interface with waveform

**Feature Showcases:**
- Alternating two-column layouts (image-text, text-image)
- Icon + Title + Description cards in 3-column grid
- Screenshots/mockups with subtle shadows and rounded corners (rounded-xl)

**Transcription Demo:**
- Live waveform visualization
- Timestamped transcript preview with speaker labels
- AI summary sidebar with bullet points

**File Upload Component:**
- Drag-and-drop zone with dashed border
- File type icons (Heroicons: document, microphone, video-camera)
- Progress indicators with percentage

**Note Editor Preview:**
- Rich text toolbar (bold, italic, headings, lists)
- Split view: transcript left, AI summary right
- Highlight/bookmark functionality

**Pricing Cards:**
- 3-column grid (Free, Pro, Enterprise)
- Highlighted middle tier
- Feature comparison list with checkmarks

**Footer:**
- 4-column layout (Product, Resources, Company, Legal)
- Newsletter signup with inline form
- Social links (Heroicons: twitter, github, linkedin)

### E. Animations

**Minimal Motion:**
- Fade-in on scroll (opacity + slight y-transform)
- Button hover: scale-105 with smooth transition
- File upload: Bounce on drag-over
- Waveform: Subtle pulse during "recording" state

---

## Landing Page Structure

1. **Hero** (90vh): Headline + subheadline + dual CTAs + dashboard preview image
2. **Trust Bar** (auto-height): Logo strip of integration partners
3. **Key Features** (3-column grid): Transcription, Summarization, Organization
4. **Feature Deep Dive 1** (2-col): Audio transcription with waveform visual
5. **Feature Deep Dive 2** (2-col reversed): AI summarization with example output
6. **Feature Deep Dive 3** (2-col): Multi-format support with file type icons
7. **Testimonials** (2-col cards): User quotes with avatars
8. **Pricing** (3-col cards): Free, Pro, Enterprise tiers
9. **Final CTA** (centered): "Start Transcribing Free" with gradient background
10. **Footer** (4-col): Comprehensive navigation + newsletter

---

## Images

**Hero Image:** Dashboard screenshot showing:
- Clean editor interface with transcript
- Waveform visualization at top
- AI-generated summary sidebar
- Timestamp markers
- Professional color scheme matching brand

**Feature Images:**
- Audio waveform visualization (animated subtle pulse)
- YouTube video thumbnail with overlay showing summary extraction
- Folder organization interface
- Export format options (PDF, TXT icons)

**Placement:** Hero right side, alternating sides for feature sections, centered in demo sections