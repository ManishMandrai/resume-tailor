# AI Resume Tailor

Upload a resume, paste a job description, and get an AI-tailored, ATS-friendly
resume PDF in one of four professional templates — no login, no database.

## Tech Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- Gemini 1.5 Flash API (resume rewriting)
- PDF.js (extract text from uploaded PDFs)
- Mammoth.js (extract text from uploaded DOCX)
- @react-pdf/renderer (generate the final downloadable PDF)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add your Gemini API key

Get a free key (no credit card) at https://aistudio.google.com/app/apikey.

Copy the example env file and paste in your key:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_GEMINI_API_KEY=your_actual_key_here
```

> Note: the key is exposed client-side (`NEXT_PUBLIC_*`) because this app
> calls the Gemini API directly from the browser — there is no backend server.
> Don't use a key with billing/quota you're not comfortable exposing in a
> public deployment. For personal/local use this is fine.

### 3. Run the dev server

```bash
npm run dev
```

Open http://localhost:3000.

### 4. Build for production

```bash
npm run build
npm run start
```

## How it works

1. **Upload** — drag & drop a `.pdf` or `.docx` resume. Text is extracted
   entirely in the browser via PDF.js / Mammoth.js — the file never leaves
   your machine except for the extracted text sent to Gemini in step 3.
2. **Job description** — paste the full JD text.
3. **AI tailoring** — Gemini 1.5 Flash rewrites the summary, experience
   bullets, and skills to match the JD's language and keywords, returning
   structured JSON.
4. **Template** — pick from Minimal, Modern, Corporate, or Bold. The app
   auto-suggests one based on keywords in your original resume (tech →
   Minimal, finance/management → Corporate, marketing/sales → Bold,
   otherwise → Modern).
5. **Preview & download** — a live PDF preview renders in-browser
   (`@react-pdf/renderer`'s `PDFViewer`); click Download to save the file.

## Project structure

```
src/
  app/
    layout.tsx          Root layout, fonts, metadata
    page.tsx             Main orchestrating page (all steps/state)
    globals.css          Tailwind + global styles
  components/
    ui/
      Hero.tsx                Landing hero section
      StepProgress.tsx        Step indicator bar
      FileUploadZone.tsx       Drag-and-drop upload
      JobDescriptionInput.tsx  JD textarea
      LoadingSpinner.tsx       Gemini processing loader
      ErrorBanner.tsx          Error + retry UI
      TemplateCard.tsx         Template picker card w/ SVG preview
      PDFPreview.tsx           Live PDF preview + download button
    templates/
      MinimalTemplate.tsx
      ModernTemplate.tsx
      CorporateTemplate.tsx
      BoldTemplate.tsx
      index.ts                 Template registry/metadata
  lib/
    extractText.ts        PDF.js / Mammoth.js text extraction
    gemini.ts              Gemini API call + prompt + template suggestion
  types/
    resume.ts               Shared TypeScript types
```

## Notes on error handling

- **File read failure** — if PDF.js/Mammoth can't extract text (e.g. a
  scanned/image-only PDF), a clear inline error is shown and the user can
  try another file.
- **Gemini API failure** — network errors, bad API keys, or malformed JSON
  responses surface a banner with a **Retry** button that resubmits the same
  resume + JD.
- **PDF generation failure** — `PDFDownloadLink`'s `error` state is caught
  and a fallback message is shown so the user isn't stuck on an infinite
  spinner.

## Known limitations

- Scanned/image-based PDFs (no embedded text layer) cannot be read — OCR is
  out of scope.
- No persistence: refreshing the page clears all state (by design — no
  database, no auth).
- The Gemini key is a public/client env var; do not deploy with a
  high-quota production key on a public URL without your own rate limiting.
