# Fitly - AI Resume Tailor

Paste or upload a resume, add a job description, and get an ATS-safe, formatted PDF named `Name_Company_Resume.pdf`.

## Features
- Upload PDF, DOCX or TXT, or paste text
- Tailors the resume to the job description without inventing experience
- Self-audits for ATS rules and fixes issues and fixable gaps
- Asks honest follow-up questions for missing skills
- Automated checks (email, phone, headings, dates, page count)
- Downloads PDF, TXT or MD

## Deploy to Vercel
The AI request is sent to `api/tailor.js`, which calls the Anthropic API. The API key stays on the server and must never be added to `index.html`.
Deploy the whole repository to Vercel; GitHub Pages alone cannot run the API endpoint.

1. Import this repository into Vercel.
2. In the Vercel project settings, add `ANTHROPIC_API_KEY` as an environment variable for the environments you use, then redeploy.
3. Optionally set `ANTHROPIC_MODEL` to choose a model; the default is `claude-sonnet-5-5`.

The app also works locally with the Vercel CLI. Add `ANTHROPIC_API_KEY` to a local `.env` file (do not commit it), then run `vercel dev`.

The resume and job description are sent to Anthropic to generate the result. The app does not save them. Before sharing a public deployment, configure usage limits or abuse protection for the API endpoint to protect your Anthropic account from unexpected usage.

## Requirements and browser tests

Product requirements and business acceptance criteria are in `docs/`. Run the
Playwright regression tests with:

```sh
npm install
npx playwright install chromium
npm run test:e2e
```

The browser tests mock `/api/tailor`; they do not call Anthropic or require an
API key.
