# AI Resume Tailor

Free AI-powered resume tailoring tool that rewrites your resume to match any job description — no login, no paywall.

**Live app:** [https://airesume-xi.vercel.app/](https://airesume-xi.vercel.app/)

---

## What it does

Most resumes get rejected by ATS bots before a human ever sees them — not because the candidate isn't qualified, but because the resume doesn't speak the job's language. This tool fixes that.

1. **Upload your resume** — PDF or DOCX, parsed entirely client-side
2. **Add the job you're targeting** — paste a full job description, or just describe the role in plain text (e.g. "frontend developer at a fintech startup") with role suggestion chips to speed it up
3. **Answer a few clarifying questions** — the AI reads your resume against the job and asks 2–3 targeted questions to surface real experience you may have forgotten to mention, instead of just shuffling your existing bullet points
4. **Get your tailored resume** — rewritten content, optimized keywords, and a before/after ATS match score
5. **Pick a template** — minimal, modern, corporate, or bold
6. **Download your PDF** — polished, ATS-friendly, ready to send
7. **Cover letter + interview prep** — auto-generated cover letter and 8 interview questions mapped directly to your resume bullets

## Features

- 📄 **Resume parsing** — extracts text from PDF and DOCX files, nothing uploaded or stored on a server
- 🎯 **Two ways to target a job** — paste a real JD for best results, or describe the role if you don't have one yet
- 💬 **Clarifying questions** — AI identifies real gaps between your resume and the target role and asks before rewriting, so the output reflects real experience, not invented details
- 📊 **ATS score meter** — keyword match, formatting, action verbs, and quantification scored before and after tailoring
- 🎨 **4 resume templates** — auto-suggested based on your resume's industry signals
- ✉️ **Cover letter generator** — tailored to the same job, pulling your top achievements
- 🎤 **Interview prep** — behavioral, technical, situational, and role-specific questions, each tied to a resume bullet you can use as an answer hook
- 📥 **PDF export** — clean, ATS-friendly formatting
- 🔒 **Privacy-first** — resume text is processed in the browser and via API calls only; nothing is persisted server-side

## Tech stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **AI:** [Google Gemini](https://ai.google.dev/) (`gemini-2.5-flash`) for resume tailoring, clarifying questions, cover letters, and interview question generation
- **PDF parsing:** [`pdfjs-dist`](https://github.com/mozilla/pdf.js)
- **DOCX parsing:** [`mammoth`](https://github.com/mwilliamson/mammoth.js)
- **PDF generation:** [`@react-pdf/renderer`](https://react-pdf.org/)
- **Hosting:** [Vercel](https://vercel.com/)

## Running locally

```bash
git clone https://github.com/ManishMandrai/resume-tailor.git
cd resume-tailor
npm install
```

Create a `.env.local` file:

```
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

Then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Roadmap

- Application tracker (Applied → Interview → Rejected board)
- LinkedIn profile import
- More resume templates

## License

Free to use. Built solo as a side project — feedback and contributions welcome.

---

Built by **Manish Kumar** · Powered by Gemini
