# Fitly product requirements

## Purpose

Fitly tailors a candidate's resume to a job description, reports an honest
requirement match, and produces an ATS-friendly downloadable resume without
inventing candidate history.

## Users

- Job seekers who want to tailor an existing resume to a specific role.
- Job seekers who need to review unsupported requirements and provide truthful
  additional evidence.

## Functional requirements

| ID | Requirement |
| --- | --- |
| FR-01 | Accept resume text and a job description; reject either input when it is shorter than 50 characters. |
| FR-02 | Generate an ATS-friendly resume, change summary, ATS checklist, requirement scorecard, remaining gaps, and follow-up questions. |
| FR-03 | Accept candidate contact details and use them consistently in the resume and PDF header. |
| FR-04 | Stream generation progress and preserve existing results until replacement sections arrive. |
| FR-05 | Present every gap question as an answerable Yes/No question with mutually exclusive Yes/No choices. |
| FR-06 | Incorporate relevant candidate answers into the resume and change summary, while preserving the original resume's supported content. |
| FR-07 | Suppress already answered questions and allow new unresolved questions to be presented. |
| FR-08 | Use a consistent weighted requirement scorecard to calculate and display the final job-match percentage. |
| FR-09 | Refresh the resume, change summary, ATS checklist, scorecard, percentage, and question state after follow-up answers. |
| FR-10 | Download the latest final resume as PDF, TXT, or Markdown. |
| FR-11 | Accept a result only when all required output sections are complete; if generation is truncated, show an error and restore prior results instead of showing blank or partial result cards as final. |

## Non-functional requirements

- Never fabricate employers, dates, degrees, tools, results, metrics, or
  qualifications.
- Keep the API key server-side.
- Make active progress and errors perceivable to keyboard and assistive-
  technology users.
- Preserve existing usable results if a follow-up request fails.
- Treat the match percentage as an estimate, not a hiring guarantee.

## Match-score contract

The `GAPS` section starts with `Match estimate: NN/100` and includes weighted
scorecard rows of the form:

```text
[CRITICAL] [MATCHED] - requirement: supporting evidence
[IMPORTANT] [GAP] - requirement: evidence still missing
[PREFERRED] [MATCHED] - requirement: supporting evidence
Weighted match: earned/possible points
```

Weights are critical = 5, important = 3, and preferred = 1. The browser
calculates the percentage from scorecard rows when available, otherwise from
the weighted-points line, then falls back to the explicit estimate. If the
provider omits all usable score data, the page must show an explicit
unavailable state instead of hiding the result area.

The UI requires non-empty `RESUME`, `CHANGES`, `ATS`, `GAPS`, `COMPANY`, and
`QUESTIONS` sections before treating generation as complete. Anthropic
`max_tokens` termination is an incomplete result, even if part of the resume
was streamed.

Follow-up requests must reuse the prior requirements and weights. Explicit
candidate answers may provide new evidence; supported additions must not be
silently dropped or decrease the score merely because of a fresh recalculation.
No answers are not evidence. Scores must never be inflated to meet a target.

## Product boundary

Fitly provides resume-writing assistance and an estimated comparison, not
employment, legal, or hiring advice. Candidates are responsible for confirming
that every generated statement is accurate.
