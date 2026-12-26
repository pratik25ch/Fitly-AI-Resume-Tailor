---
name: fitly-bug-finding
description: Investigate Fitly regressions with reproducible browser checks, root-cause analysis, and focused Playwright regression tests.
---

# Fitly bug-finding skill

Use this skill to diagnose UI, streaming, scorecard, question-answer, and
download regressions in Fitly.

## Workflow

1. Reproduce the reported issue in a browser before changing code.
2. Trace the full user flow, including streamed and final response rendering,
   not only the isolated element or handler.
3. Check DOM state, visibility, current text, request payload, and browser
   console/network errors.
4. Identify the root cause and add the smallest fix that preserves previous
   results on failed or malformed responses.
5. Add a focused Playwright regression test under `tests/playwright/`.
   Intercept `/api/tailor`; never use production API credentials or send
   candidate data to a live provider in tests.
6. Run `npm run test:e2e` after installing the configured Playwright browser.
   Record environmental failures separately from application failures.
7. Update `docs/qa/bug-findings.md` for confirmed defects and
   `docs/acceptance-criteria.md` if observable behavior changes.

## Review checklist

- Is the final state visible after a successful request?
- Does a follow-up update the resume, changes, ATS checks, scorecard, and
  percentage?
- Does the score derive from the stable requirement weights, with explicit
  handling when no usable score data is returned?
- Are prior results retained and errors surfaced when a request fails?
- Are assertions about actual user-visible outcomes rather than implementation
  details?
