import { NextRequest, NextResponse } from "next/server";
import { pickFallbackTopic } from "@/data/fallbackCrosswords";

export async function POST(req: NextRequest) {
  let topic = "";
  try {
    const body = await req.json();
    topic = String(body.topic || "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!topic) {
    return NextResponse.json({ error: "Topic is required" }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    const fb = pickFallbackTopic(topic);
    return NextResponse.json({
      topic: fb.topic,
      clues: fb.clues,
      source: "fallback",
    });
  }

  const systemPrompt = `You are an educational crossword puzzle designer.
Given any topic (in English or Polish), generate a clean ENGLISH crossword word list to help the user learn key facts about that topic.
Rules:
- Return exactly 9 items.
- Each "answer" MUST be a single uppercase English word (letters A-Z only, NO spaces, NO hyphens, NO numbers, NO accents), length 4 to 12 letters.
- Choose answers that share common vowels (A, E, I, O, U) and consonants (R, S, T, N, L) so they intersect easily in a crossword.
- Each "clue" should be clear, educational, and concise (under 14 words).
- Each "funFact" should be 1–2 short sentences giving extra learning context.
- Return ONLY valid JSON matching the schema.`;

  const userPrompt = `Topic: "${topic}"

Return JSON:
{
  "title": "Clean English title for this topic",
  "clues": [
    { "answer": "WORD", "clue": "Short educational clue", "funFact": "One short extra fact." }
  ]
}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.7,
          },
        }),
      }
    );

    if (!response.ok) throw new Error(`Gemini HTTP ${response.status}`);
    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error("Empty Gemini response");

    const parsed = JSON.parse(rawText);
    if (!Array.isArray(parsed.clues) || parsed.clues.length < 4) {
      throw new Error("Insufficient clues returned");
    }

    return NextResponse.json({
      topic: String(parsed.title || topic),
      clues: parsed.clues,
      source: "gemini",
    });
  } catch (err) {
    console.error("Crossword fallback:", err);
    const fb = pickFallbackTopic(topic);
    return NextResponse.json({
      topic: fb.topic,
      clues: fb.clues,
      source: "fallback",
    });
  }
}
