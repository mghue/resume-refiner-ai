# Resume Refiner AI

A responsive resume-analysis starter app. Upload a PDF, DOCX, or TXT resume, paste a job description, and receive a transparent keyword-overlap report with practical editing suggestions.

## Current capabilities

- PDF text extraction with `pdfjs-dist`
- DOCX text extraction with `mammoth`
- TXT upload and direct text entry
- Local keyword comparison (matched and missing terms)
- Actionable, evidence-focused resume suggestions
- Exportable plain-text report
- Responsive interface
- Resume and job-description text are processed in the browser; this version does not upload them to a server.

## Important scope note

This repository is a **new implementation** based on the Resume Refiner project description supplied by the project owner. It is not the original Firebase Studio source code.

The current analyzer is a lightweight keyword comparison, **not a generative-AI model, commercial ATS score, or hiring prediction**. Do not describe it as an AI-powered evaluation service until a model/API integration has actually been configured and tested.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

Create a production build:

```bash
npm run build
npm run preview
```

## Suggested next engineering milestones

1. Add Firebase Authentication and Firestore persistence with explicit user consent.
2. Add a secure server-side AI endpoint; keep provider API keys on the server, never in browser code.
3. Add structured analysis for skills, experience, education, projects, and role-specific evidence.
4. Add tests for file extraction, keyword matching, malformed files, and large documents.
5. Add privacy controls, deletion/export flows, rate limits, and deployment monitoring.

## Security and privacy

- Never commit `.env` files, service-account JSON, access tokens, or API secrets.
- This version intentionally does not persist uploaded resume contents.
- If cloud storage or AI processing is added, disclose what data is sent, obtain consent, restrict access, and provide deletion controls.
- Client-side keyword matching is a heuristic and may miss synonyms or context.

## Tech stack

React, TypeScript, Vite, PDF.js, Mammoth, Tailwind CSS, Lucide React.
