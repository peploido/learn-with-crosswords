import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: NextRequest) {
  let topic = "";
  let message = "";
  let history: ChatMessage[] = [];
  let clientApiKey = "";
  try {
    const body = await req.json();
    topic = String(body.topic || "this topic");
    message = String(body.message || "").trim();
    history = Array.isArray(body.history) ? body.history.slice(-6) : [];
    clientApiKey = String(body.apiKey || "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!message) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const serverKey = (process.env.GEMINI_API_KEY || "").trim();
  const effectiveKey =
    clientApiKey ||
    (serverKey && serverKey !== "your_gemini_api_key_here" ? serverKey : "");

  if (!effectiveKey) {
    return NextResponse.json({
      reply: `Add your free GEMINI_API_KEY in Vercel Environment Variables (and Redeploy) or click the API Key button above to chat live with the AI tutor about ${topic}!`,
      source: "fallback",
    });
  }

  const systemPrompt = `You are a friendly, concise AI study tutor inside the app "Learn with Crosswords".
The user is currently solving a crossword about: "${topic}".
Answer in English in exactly 2 to 3 crisp, engaging sentences that add memorable extra context without spoiling unanswered crossword words unless the user explicitly asks.`;

  // Drop leading assistant/welcome messages so contents always starts with a "user" turn
  const firstUserIdx = history.findIndex((m) => m.role === "user");
  const validHistory = firstUserIdx >= 0 ? history.slice(firstUserIdx) : [];

  const contents = [
    ...validHistory.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const models = ["gemini-3.8-flash", "gemini-2.5-flash"];
  let lastError = "";

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(effectiveKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 220,
            },
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        lastError = `${model} HTTP ${response.status}: ${errText.slice(0, 140)}`;
        continue;
      }

      const data = await response.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (reply) {
        return NextResponse.json({ reply, source: "gemini", model });
      }
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
    }
  }

  return NextResponse.json({
    reply: `AI Tutor error (${lastError || "connection failed"}). Please try again!`,
    source: "fallback",
  });
}
