# Business acceptance criteria

These criteria define observable outcomes for the resume tailoring flow.

## BAC-01: Initial match percentage

**Given** a valid resume and job description  
**When** tailoring completes with a requirement scorecard  
**Then** the final resume and a visible percentage calculated from the weighted
scorecard are displayed.

## BAC-02: Weighted score fallback

**Given** the model omits `Match estimate: NN/100` but returns
`Weighted match: earned/possible points`  
**When** the response is rendered  
**Then** the browser calculates and displays the rounded percentage.

## BAC-03: Missing score data

**Given** the model returns neither a scorecard nor weighted points nor an
explicit percentage  
**When** generation completes  
**Then** the score area remains visible and explains that a percentage was not
provided; it must not display a fabricated score.

## BAC-04: Candidate answer updates resume

**Given** a candidate answers a gap question  
**When** the follow-up request completes successfully  
**Then** supported answer details appear in the updated resume and change
summary, and the previous resume is replaced.

## BAC-05: Candidate answer updates score and checks

**Given** a candidate answer supports a previously missing requirement  
**When** follow-up tailoring completes  
**Then** the same requirement weights are used, the requirement is marked
matched when evidence supports it, the percentage and ATS checks refresh, and
the resolved question is removed.

## BAC-06: Truthful match scoring

**Given** candidate answers add no evidence for a requirement  
**When** the resume is rescored  
**Then** that requirement remains a gap and the score is not increased merely
to reach 75% or 100%.

## BAC-07: Failed follow-up

**Given** a follow-up request fails or omits the required resume section  
**When** the response is handled  
**Then** the previous resume and checks remain available, an error is visible,
and submitted answers remain available for retry.

## BAC-08: Visible processing state

**Given** the candidate submits answers for re-fixing  
**When** the follow-up request starts  
**Then** the progress panel is visible in the viewport and indicates processing
until the request completes or fails.

## BAC-09: Question controls

**Given** any unresolved gap
**Then** Fitly phrases it as a Yes/No question and offers exactly one selectable Yes/No answer, with no free-text question field.

## BAC-10: Truncated model response

**Given** Anthropic stops at its output-token limit or omits any required result section
**When** the response stream ends
**Then** Fitly reports incomplete generation, does not present empty result cards as complete output, restores the prior complete resume and checks when available, and leaves follow-up answers retryable.
