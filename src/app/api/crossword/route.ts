import { NextRequest, NextResponse } from "next/server";
import { matchDemoTopic } from "@/data/fallbackCrosswords";

export const dynamic = "force-dynamic";

function stripCodeFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

async function callGemini(apiKey: string, topic: string) {
  const models = ["gemini-2.5-flash", "gemini-2.0-flash"];

  const systemPrompt = `You are an educational crossword puzzle designer.
Given ANY topic (written in English, Polish, or any other language), generate an ENGLISH crossword word list to help the user learn key facts about that topic.
Rules:
- Return exactly 10 items.
- Each "answer" MUST be a single uppercase English word (letters A-Z only, NO spaces, NO hyphens, NO numbers, NO accents), length 4 to 12 letters.
- Pick words that share common vowels (A, E, I, O, U) and consonants (R, S, T, N, L) so they intersect well in a crossword grid.
- Each "clue" must be clear, educational, and concise (under 14 words).
- Each "funFact" must be 1 to 2 short engaging sentences with extra context.`;

  const userPrompt = `Create a crossword puzzle for the topic: "${topic}".`;

  const responseSchema = {
    type: "OBJECT",
    properties: {
      title: { type: "STRING" },
      clues: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            answer: { type: "STRING" },
            clue: { type: "STRING" },
            funFact: { type: "STRING" },
          },
          required: ["answer", "clue", "funFact"],
        },
      },
    },
    required: ["title", "clues"],
  };

  let lastError = "Unknown Gemini error";

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: "user", parts: [{ text: userPrompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              responseSchema,
              temperature: 0.75,
            },
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        lastError = `${model} HTTP ${response.status}: ${errText.slice(0, 180)}`;
        continue;
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        lastError = `${model} returned empty content`;
        continue;
      }

      const parsed = JSON.parse(stripCodeFences(rawText));
      if (!Array.isArray(parsed.clues) || parsed.clues.length < 4) {
        lastError = `${model} returned too few clues`;
        continue;
      }

      return {
        ok: true as const,
        topic: String(parsed.title || topic),
        clues: parsed.clues,
        model,
      };
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
    }
  }

  return { ok: false as const, error: lastError };
}

export async function POST(req: NextRequest) {
  let topic = "";
  let clientApiKey = "";
  try {
    const body = await req.json();
    topic = String(body.topic || "").trim();
    clientApiKey = String(body.apiKey || "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!topic) {
    return NextResponse.json({ error: "Please enter a topic." }, { status: 400 });
  }

  const serverKey = (process.env.GEMINI_API_KEY || "").trim();
  const effectiveKey =
    clientApiKey ||
    (serverKey && serverKey !== "your_gemini_api_key_here" ? serverKey : "");

  // 1. If we have a Gemini API key, generate dynamically for ANY topic!
  if (effectiveKey) {
    const aiResult = await callGemini(effectiveKey, topic);
    if (aiResult.ok) {
      return NextResponse.json({
        topic: aiResult.topic,
        clues: aiResult.clues,
        source: "gemini",
        model: aiResult.model,
      });
    }

    // If API key failed, check if there's a matching demo topic, otherwise return real error!
    const demo = matchDemoTopic(topic);
    if (demo) {
      return NextResponse.json({
        topic: demo.topic,
        clues: demo.clues,
        source: "fallback",
        warning: `Gemini API failed (${aiResult.error}). Showing built-in demo for "${demo.topic}".`,
      });
    }

    return NextResponse.json(
      {
        error: `Gemini API error: ${aiResult.error}. Please check your GEMINI_API_KEY.`,
      },
      { status: 502 }
    );
  }

  // 2. No API key configured: serve matching starter demo or clearly explain how to enable custom topics
  const demo = matchDemoTopic(topic);
  if (demo) {
    return NextResponse.json({
      topic: demo.topic,
      clues: demo.clues,
      source: "fallback",
      warning:
        "Running in Demo Mode (no GEMINI_API_KEY found). Add GEMINI_API_KEY in Vercel Settings -> Environment Variables (and Redeploy) or click API Key above to generate crosswords for ANY custom topic.",
    });
  }

  return NextResponse.json(
    {
      error:
        "No GEMINI_API_KEY configured! To generate custom crosswords for any topic, add GEMINI_API_KEY in Vercel (Settings -> Environment Variables -> Redeploy) or click the 'API Key' button in the top right.",
    },
    { status: 400 }
  );
}
