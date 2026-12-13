const MAX_PROMPT_CHARS = 150_000;

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "AI service is not configured. Add ANTHROPIC_API_KEY to the Vercel project environment." });
  }

  const prompt = req.body && req.body.prompt;
  if (typeof prompt !== "string" || prompt.trim().length < 50) {
    return res.status(400).json({ error: "A prompt of at least 50 characters is required." });
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    return res.status(413).json({ error: "The resume and job description are too long. Shorten them and try again." });
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "anthropic-version": "2023-06-01",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
        max_tokens: 6000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const responseBody = await response.text();
      console.error("Anthropic API returned status", response.status, responseBody);
      if (response.status === 429) {
        return res.status(429).json({ error: "The AI service is rate limited. Wait a moment and try again." });
      }
      return res.status(502).json({ error: "The AI service could not complete the request. Please try again." });
    }

    const result = await response.json();
    const text = Array.isArray(result.content)
      ? result.content.filter((part) => part.type === "text").map((part) => part.text).join("")
      : "";
    if (!text) {
      console.error("Anthropic API response did not contain text");
      return res.status(502).json({ error: "The AI service returned an empty response. Please try again." });
    }

    return res.status(200).json({ text });
  } catch (error) {
    console.error("Anthropic API request failed", error.message);
    return res.status(502).json({ error: "Could not reach the AI service. Please try again." });
  }
};
