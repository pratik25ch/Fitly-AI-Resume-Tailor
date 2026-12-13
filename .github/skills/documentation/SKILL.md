---
name: fitly-documentation
description: Maintain Fitly's product requirements, business acceptance criteria, and user-facing behavior documentation alongside code changes.
---

# Fitly documentation skill

Use this skill when changing Fitly product behavior or documenting its quality
requirements.

## Workflow

1. Read `README.md`, `docs/requirements.md`, and `docs/acceptance-criteria.md`
   before proposing or changing product behavior.
2. Keep requirements implementation-neutral and give each requirement a stable
   `FR-NN` identifier.
3. Write acceptance criteria as observable Given/When/Then outcomes with
   stable `BAC-NN` identifiers.
4. Document user-visible failures, causes, fixes, and regression coverage in
   `docs/qa/bug-findings.md`.
5. Update the requirements or criteria whenever implementation changes their
   behavior; do not leave contradictory documentation.
6. Describe match scores as estimates and never document a guaranteed score or
   fabricated candidate qualifications.
7. Prefer concise, testable statements and link each resolved defect to its
   Playwright test.

## Completion checks

- Every new behavior has at least one acceptance criterion.
- Score parsing and fallback behavior match the match-score contract.
- Documentation reflects the latest application behavior.
