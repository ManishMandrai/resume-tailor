<div align="center">

# 📄 AI Resume Tailor

### Rewrite your resume to match any job, in minutes.
Free, no login, no paywall.

[![Live App](https://img.shields.io/badge/🚀_Live_App-airesume--xi.vercel.app-6C8EEF?style=for-the-badge)](https://airesume-xi.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

</div>

---

## 🎯 Why

Most resumes get filtered out by ATS bots before a human reads them. Often the candidate is qualified, but the resume doesn't use the job's language. This tool fixes that without inventing experience you don't have.

## ⚙️ How It Works

| Step | What happens |
|---|---|
| **1. Upload** | PDF or DOCX, parsed in your browser |
| **2. Target a job** | Paste a full job description, or just describe the role ("frontend developer at a fintech startup") |
| **3. Answer 2–3 questions** | The AI finds real gaps between your resume and the role and asks about them before rewriting |
| **4. Get your resume** | Rewritten content, optimized keywords, and a before/after ATS score |
| **5. Pick a template and download** | Minimal, modern, corporate or bold, exported as an ATS-friendly PDF |
| **6. Prep** | A tailored cover letter and 8 interview questions tied to your resume bullets |

## ✨ Features

- 📄 **Client-side parsing** of PDF and DOCX files, with nothing uploaded to a server
- 💬 **Clarifying questions** so the output reflects real experience, not invented details
- 📊 **ATS score meter** covering keyword match, formatting, action verbs and quantification
- 🎨 **4 templates**, auto-suggested from your resume's industry signals
- ✉️ **Cover letter generator** that pulls your top achievements
- 🎤 **Interview prep** with behavioral, technical, situational and role-specific questions, each linked to a resume bullet
- 📥 **PDF export** with clean, ATS-friendly formatting

## 🛠️ Tech Stack

| Layer | Tools |
|---|---|
| **Framework** | Next.js 16 (App Router, Turbopack), TypeScript |
| **Styling** | Tailwind CSS |
| **AI** | Google Gemini (`gemini-2.5-flash`): tailoring, questions, cover letters, interview prep |
| **Parsing** | `pdfjs-dist` (PDF), `mammoth` (DOCX) |
| **Export** | `@react-pdf/renderer` |
| **Hosting** | Vercel |

## 🚀 Run Locally

```bash
git clone https://github.com/ManishMandrai/resume-tailor.git
cd resume-tailor
npm install
```

Create `.env.local`:

```env
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

```bash
npm run dev        # http://localhost:3000
```

## 🗺️ Roadmap

- [ ] Application tracker (Applied → Interview → Rejected)
- [ ] LinkedIn profile import
- [ ] More resume templates

---

<div align="center">

Free to use · Built solo as a side project · Feedback and contributions welcome

Built by **Manish Kumar** · [Portfolio](https://devmanishhh.vercel.app/) · [GitHub](https://github.com/ManishMandrai) · [LinkedIn](https://www.linkedin.com/in/manish-mandrai/)

</div>
