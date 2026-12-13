# QA bug findings

## Fixed: final match percentage not visible

- **Impact:** High. Candidates could complete tailoring without seeing the
  promised job-match percentage or ATS/gap results.
- **Cause:** Two issues contributed: the UI only parsed an explicit
  `Match estimate: NN/100` phrase, and the 6,000-token output limit could cut
  off a long response after the resume/change log but before ATS/GAPS.
- **Resolution:** Calculate from weighted requirement rows or points first,
  then use an explicit estimate as a fallback. Raise the response budget from
  6,000 to 12,000 tokens, detect Anthropic's `max_tokens` stop reason, require
  all result sections, and restore the last complete result when a response is
  truncated. Hide empty result cards instead of presenting blank panels.
- **Regression coverage:** `tests/playwright/match-score.spec.js` covers
  truncated follow-up recovery, hiding empty cards after an incomplete first
  response, and missing-score display.

## Previously fixed: progress panel visible before request

- **Impact:** Progress appeared idle on initial page load.
- **Cause:** `.progress-panel { display:flex }` overrode the `hidden` attribute.
- **Resolution:** Add an explicit `[hidden] { display:none }` rule and test the
  initial, active, and completed states.

## Previously fixed: follow-up results appeared unchanged

- **Impact:** Candidates could not tell whether their answers changed the
  resume or its checks.
- **Cause:** Follow-up UI state could be mistaken for old results, while model
  prompts did not require candidate-provided facts to be incorporated.
- **Resolution:** Require supported answers in the resume and change summary,
  display updated results, and scroll to the resume after success.

## Remaining risks

- The provider's scorecard and requirement classifications remain model-
  generated; the browser can calculate weights consistently but cannot verify
  the model extracted every job requirement correctly.
- Match percentages are estimates and must not be presented as hiring
  guarantees.
- Third-party CDN availability affects local PDF/DOCX processing and PDF
  export; browser tests should mock these dependencies or avoid those paths.
