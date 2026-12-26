const { test, expect } = require("@playwright/test");

const resume = [
  "Taylor Candidate",
  "Seattle, WA",
  "206-555-0182",
  "taylor@example.com",
  "A resume with enough work details and experience to meet the request validation minimum.",
].join("\n");
const jobDescription =
  "A detailed job description with more than fifty characters for this acceptance test.";

function responseText({ summary, changes, scorecard, questions }) {
  return [
    "===RESUME===",
    "Taylor Candidate",
    "Seattle, WA | 206-555-0182 | taylor@example.com",
    "PROFESSIONAL SUMMARY",
    summary,
    "SKILLS",
    "JavaScript",
    "WORK EXPERIENCE",
    "Engineer",
    "EDUCATION",
    "Bachelors",
    "===CHANGES===",
    changes,
    "===ATS===",
    "PASS: standard headings and contact details.",
    "===GAPS===",
    scorecard,
    "===COMPANY===",
    "Acme",
    "===QUESTIONS===",
    questions,
  ].join("\n");
}

async function submitResume(page) {
  await page.goto("/");
  await page.locator("#resume").fill(resume);
  await page.locator("#jd").fill(jobDescription);
  await page.locator("#contact-city").fill("Seattle, WA");
  await page.locator("#go").click();
}

test("shows a final percentage from weighted points when no estimate is reported", async ({
  page,
}) => {
  const result = responseText({
    summary: "Experienced engineer.",
    changes: "Tailored the summary.",
    scorecard: [
      "Weighted match: 5/9 points",
      "Matched keywords: JavaScript",
      "Remaining gaps: Cloud operations",
    ].join("\n"),
    questions: "NONE",
  });

  await page.route("**/api/tailor", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ text: result }),
    }),
  );
  await submitResume(page);

  await expect(page.locator("#match-score")).toHaveText(
    "Estimated job match: 56% (based on the reported requirement scorecard; not a hiring guarantee).",
  );
  await expect(page.locator("#match-score")).toBeVisible();
});

test("uses the explicit estimate when the response has no scorecard", async ({
  page,
}) => {
  const result = responseText({
    summary: "Experienced engineer.",
    changes: "Tailored the summary.",
    scorecard: "Match estimate: 78/100\nRemaining gaps: None.",
    questions: "NONE",
  });
  await page.route("**/api/tailor", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ text: result }),
    }),
  );

  await submitResume(page);
  await expect(page.locator("#match-score")).toHaveText(
    "Estimated job match: 78% (based on the reported requirement scorecard; not a hiring guarantee).",
  );
});

test("refreshes the score and final resume after candidate gap answers", async ({
  page,
}) => {
  const initial = responseText({
    summary: "Experienced engineer.",
    changes: "Tailored the summary.",
    scorecard: [
      "Match estimate: 56/100",
      "REQUIREMENT SCORECARD",
      "[CRITICAL] [MATCHED] - JavaScript: used in current role",
      "[IMPORTANT] [GAP] - cloud deployments: no resume evidence",
      "[PREFERRED] [GAP] - monitoring tools: no resume evidence",
      "Weighted match: 5/9 points",
    ].join("\n"),
    questions: "[YES_NO] Have you managed cloud deployments?",
  });
  const updated = responseText({
    summary: "Engineer with candidate-confirmed cloud deployment experience.",
    changes: "Added cloud deployment experience from the candidate's answer.",
    scorecard: [
      "Match estimate: 89/100",
      "REQUIREMENT SCORECARD",
      "[CRITICAL] [MATCHED] - JavaScript: used in current role",
      "[IMPORTANT] [MATCHED] - cloud deployments: candidate confirmed experience",
      "[PREFERRED] [GAP] - monitoring tools: no resume evidence",
      "Weighted match: 8/9 points",
    ].join("\n"),
    questions: "NONE",
  });
  let requestCount = 0;
  let followupPrompt = "";
  await page.route("**/api/tailor", async (route) => {
    requestCount += 1;
    if (requestCount === 3) {
      followupPrompt = (await route.request().postDataJSON()).prompt;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ text: requestCount < 3 ? initial : updated }),
    });
  });

  await submitResume(page);
  await expect(page.locator("#match-score")).toContainText("56%");
  await expect(page.locator("#qcard")).toBeVisible();
  await expect(page.locator(".gap-question textarea")).toHaveCount(0);
  await expect(page.locator('.gap-question input[value="Yes"]')).toHaveCount(1);
  await expect(page.locator('.gap-question input[value="No"]')).toHaveCount(1);
  await page.locator('.gap-question input[value="Yes"]').check();
  await page.locator("#apply").click();

  await expect(page.locator("#r")).toContainText(
    "candidate-confirmed cloud deployment experience",
  );
  await expect(page.locator("#c")).toContainText(
    "Added cloud deployment experience",
  );
  await expect(page.locator("#a")).toContainText("PASS: standard headings");
  await expect(page.locator("#g")).toContainText("Weighted match: 8/9 points");
  await expect(page.locator("#match-score")).toContainText("89%");
  await expect(page.locator("#qcard")).toBeHidden();
  await expect(page.locator("#run-summary")).toContainText(
    "updated resume, match estimate, and checks are ready",
  );
  expect(followupPrompt).toContain(
    "Question: Have you managed cloud deployments?\nAnswer: Yes",
  );
  expect(requestCount).toBe(3);
});

test("shows processing while the follow-up request is pending", async ({
  page,
}) => {
  const initial = responseText({
    summary: "Experienced engineer.",
    changes: "Tailored the summary.",
    scorecard: [
      "Match estimate: 56/100",
      "REQUIREMENT SCORECARD",
      "[CRITICAL] [MATCHED] - JavaScript: used in current role",
      "[IMPORTANT] [GAP] - cloud deployments: no resume evidence",
      "[PREFERRED] [GAP] - monitoring tools: no resume evidence",
      "Weighted match: 5/9 points",
    ].join("\n"),
    questions: "[YES_NO] Have you managed cloud deployments?",
  });
  let requestCount = 0;
  let releaseFollowup;
  let followupStarted;
  const started = new Promise((resolve) => {
    followupStarted = resolve;
  });
  await page.route("**/api/tailor", async (route) => {
    requestCount += 1;
    if (requestCount === 3) {
      followupStarted();
      await new Promise((resolve) => {
        releaseFollowup = async () => {
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ text: initial }),
          });
          resolve();
        };
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ text: initial }),
    });
  });

  await submitResume(page);
  await expect(page.locator("#qcard")).toBeVisible();
  await page.locator('.gap-question input[value="Yes"]').check();
  await page.locator("#apply").click();
  await started;
  await expect(page.locator("#progress-panel")).toBeVisible();
  await expect(page.locator("#progress-label")).toHaveText(
    "Step 2 of 2: auditing ATS rules and fixing gaps...",
  );
  await expect(page.locator("#apply")).toBeDisabled();
  await releaseFollowup();
  await expect(page.locator("#progress-panel")).toBeHidden();
  expect(requestCount).toBe(3);
});

test("restores complete results when Anthropic truncates the follow-up", async ({
  page,
}) => {
  const initial = responseText({
    summary: "Experienced engineer.",
    changes: "Original complete change summary.",
    scorecard: [
      "Match estimate: 56/100",
      "REQUIREMENT SCORECARD",
      "[CRITICAL] [MATCHED] - JavaScript: used in current role",
      "[IMPORTANT] [GAP] - cloud deployments: no resume evidence",
      "[PREFERRED] [GAP] - monitoring tools: no resume evidence",
      "Weighted match: 5/9 points",
    ].join("\n"),
    questions: "[YES_NO] Have you managed cloud deployments?",
  });
  let requestCount = 0;
  await page.route("**/api/tailor", async (route) => {
    requestCount += 1;
    if (requestCount < 3) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ text: initial }),
      });
      return;
    }

    const partial =
      "===RESUME===\nTaylor Candidate\nPROFESSIONAL SUMMARY\nPartially generated.\n===CHANGES===\nThe response stopped before ATS and GAPS.";
    const events = [
      { type: "content_block_delta", delta: { type: "text_delta", text: partial } },
      {
        type: "message_delta",
        delta: { stop_reason: "max_tokens", stop_sequence: null },
      },
      { type: "message_stop" },
    ];
    await route.fulfill({
      status: 200,
      headers: { "content-type": "text/event-stream; charset=utf-8" },
      body: events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(""),
    });
  });

  await submitResume(page);
  const originalResume = await page.locator("#r").textContent();
  await expect(page.locator("#match-score")).toContainText("56%");
  await page.locator('.gap-question input[value="Yes"]').check();
  await page.locator("#apply").click();

  await expect(page.locator("#err")).toContainText(
    "reached its output limit before finishing",
  );
  await expect(page.locator("#r")).toHaveText(originalResume);
  await expect(page.locator("#c")).toContainText(
    "Original complete change summary.",
  );
  await expect(page.locator("#a")).toContainText("PASS: standard headings");
  await expect(page.locator("#g")).toContainText("Weighted match: 5/9 points");
  await expect(page.locator("#match-score")).toContainText("56%");
  await expect(page.locator("#qcard")).toBeVisible();
  await expect(
    page.locator('.gap-question input[value="Yes"]'),
  ).toBeChecked();
});

test("does not show empty result cards after an incomplete first response", async ({
  page,
}) => {
  const partial =
    "===RESUME===\nTaylor Candidate\nPROFESSIONAL SUMMARY\nPartially generated.\n===CHANGES===\nThe response stopped before ATS and GAPS.";
  await page.route("**/api/tailor", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ text: partial }),
    }),
  );

  await submitResume(page);

  await expect(page.locator("#err")).toContainText(
    "response was incomplete",
  );
  await expect(page.locator("#resume-card")).toBeHidden();
  await expect(page.locator("#changes-card")).toBeHidden();
  await expect(page.locator("#ats-card")).toBeHidden();
  await expect(page.locator("#gaps-card")).toBeHidden();
  await expect(page.locator("#lint-card")).toBeHidden();
});

test("keeps the final score visible when the AI omits a usable score", async ({
  page,
}) => {
  const result = responseText({
    summary: "Experienced engineer.",
    changes: "Tailored the summary.",
    scorecard: "Remaining gaps: Cloud operations.",
    questions: "NONE",
  });
  await page.route("**/api/tailor", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ text: result }),
    }),
  );

  await submitResume(page);
  await expect(page.locator("#match-score")).toBeVisible();
  await expect(page.locator("#match-score")).toContainText(
    "Match percentage unavailable",
  );
});
