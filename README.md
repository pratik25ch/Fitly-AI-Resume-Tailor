# Fitly - AI Resume Tailor

Paste or upload a resume, add a job description, and get an ATS-safe, formatted PDF named `Name_Company_Resume.pdf`.

## Features
- Upload PDF, DOCX or TXT, or paste text
- Tailors the resume to the job description without inventing experience
- Self-audits for ATS rules and fixes issues and fixable gaps
- Asks honest follow-up questions for missing skills
- Automated checks (email, phone, headings, dates, page count)
- Downloads PDF, TXT or MD

## Important: how the AI part works
`index.html` is a single file. The AI calls (`claude.use("sample")`) and downloads (`claude.use("downloads")`) only work inside Claude's hosted artifact runtime.
Opening this file locally or on GitHub Pages shows the website, but the Tailor button will not work.

To host it yourself, replace the `sample` call in the script with a request to your own backend that calls the Anthropic API.
Never put an API key in front-end code.

## Run locally
Open `index.html` in a browser (UI only).
