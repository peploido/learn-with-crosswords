import { NextRequest, NextResponse } from "next/server";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: NextRequest) {
  let topic = "";
  let message = "";
  let history: ChatMessage[] = [];
  try {
    const body = await req.json();
    topic = String(body.topic || "this topic");
    message = String(body.message || "").trim();
    history = Array.isArray(body.history) ? body.history.slice(-6) : [];
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!message) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return NextResponse.json({
      reply: `Great question about ${topic}! Add your free GEMINI_API_KEY in Vercel Environment Variables to unlock live AI tutor explanations, or click any clue's sparkle icon to reveal its built-in fun fact.`,
      source: "fallback",
    });
  }

  const systemPrompt = `You are a friendly, concise AI study tutor inside the app "Learn with Crosswords".
The user is currently solving a crossword about: "${topic}".
Answer in English in exactly 2 to 3 crisp, engaging sentences that add memorable extra context without spoiling unanswered crossword words unless the user explicitly asks.`;

  const contents = [
    ...history.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 200,
          },
        }),
      }
    );

    if (!response.ok) throw new Error(`Gemini HTTP ${response.status}`);
    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!reply) throw new Error("Empty reply");

    return NextResponse.json({ reply, source: "gemini" });
  } catch (err) {
    console.error("Chat fallback:", err);
    return NextResponse.json({
      reply: `I had trouble reaching the AI tutor right now, but keep going with the ${topic} crossword—you're doing great!`,
      source: "fallback",
    });
  }
}
