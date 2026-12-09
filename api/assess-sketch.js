// Vercel serverless endpoint for opt-in Gemini sketch feedback.
// Configure GEMINI_API_KEY as a server-side environment variable. Never expose it in browser code.
const MODEL = "gemini-3.1-flash-lite";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "AI feedback is not configured. The offline self-review remains available." });

  try {
    const body = req.body || {};
    const match = typeof body.imageDataUrl === "string" &&
      body.imageDataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match || !ALLOWED.has(match[1])) return res.status(400).json({ error: "Provide a JPEG, PNG or WebP image." });
    const imageBytes = Buffer.from(match[2], "base64");
    if (!imageBytes.length || imageBytes.length > MAX_IMAGE_BYTES) return res.status(413).json({ error: "Image must be smaller than 5 MB." });

    const lessonTitle = String(body.lessonTitle || "Free drawing practice").slice(0, 120);
    const lessonInstructions = String(body.lessonInstructions || "").slice(0, 1200);
    const prompt = [
      "You are a kind, age-appropriate drawing tutor. Review the submitted learner pencil sketch.",
      "Give specific, constructive visual feedback about observable shape, proportion, placement, line quality, detail and shading.",
      "Do not infer the learner's identity, age, health, emotions, or other personal traits.",
      "Do not claim to compare with a reference image: none is supplied. Do not invent details that are not visible.",
      "Use encouraging language, no grades or harsh judgments. Focus on 2-4 actionable improvements.",
      "Return JSON only with keys: summary (string), strengths (array of strings), improvements (array of strings), nextExercise (string), encouragement (string).",
      "Lesson context: " + lessonTitle + ". Instructions: " + lessonInstructions
    ].join("\n");

    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent?key=" + encodeURIComponent(apiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: match[1], data: match[2] } }] }],
          generationConfig: { temperature: 0.25, responseMimeType: "application/json" }
        })
      }
    );
    if (!upstream.ok) {
      const detail = await upstream.text();
      return res.status(upstream.status === 429 ? 429 : 502).json({ error: upstream.status === 429 ? "AI service rate limit reached. Try later." : "The vision service could not assess this image.", detail: detail.slice(0, 400) });
    }
    const payload = await upstream.json();
    const output = payload.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!output) return res.status(502).json({ error: "The vision service returned no feedback." });
    let feedback;
    try { feedback = JSON.parse(output); } catch { return res.status(502).json({ error: "The vision service returned an unreadable response." }); }
    return res.status(200).json({
      model: MODEL,
      feedback: {
        summary: String(feedback.summary || "").slice(0, 800),
        strengths: Array.isArray(feedback.strengths) ? feedback.strengths.slice(0, 4).map(x => String(x).slice(0, 240)) : [],
        improvements: Array.isArray(feedback.improvements) ? feedback.improvements.slice(0, 4).map(x => String(x).slice(0, 300)) : [],
        nextExercise: String(feedback.nextExercise || "").slice(0, 500),
        encouragement: String(feedback.encouragement || "").slice(0, 300)
      },
      disclaimer: "AI-generated practice suggestions can be inaccurate. They are not a formal grade or validated measure of drawing ability."
    });
  } catch {
    return res.status(500).json({ error: "Unable to process the sketch right now." });
  }
};
