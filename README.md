# Learn with Crosswords 🧩✨ (v2)

An AI-powered interactive crossword generator and micro-tutor built as a portfolio project for an **AI Product Manager**.

Type **any topic** (in English or Polish), solve a real intersecting crossword with keyboard or mouse, ask for **Hints** when stuck, and chat with the **AI Tutor** for 2 extra sentences of context on any clue or concept.

## ✨ What's New in v2
- **Reliable Dynamic Generation (`POST /api/crossword`):** Uses Gemini Structured JSON Schema with automatic model fallback (`gemini-2.5-flash` -> `gemini-2.0-flash`), markdown-fence stripping, and `force-dynamic` so Vercel never caches responses.
- **Clear Status & Optional Browser API Key:** If `GEMINI_API_KEY` is missing on Vercel, the app tells you clearly instead of silently falling back—and lets you paste a key directly in the ⚙️ **API Key** modal to test live generation immediately.
- **Fresh Starter Topics:** Ancient Egypt, Italian Cuisine, Space Exploration, Ocean Wonders, and World Capitals.

## 🚀 Deploy to Vercel
1. Push this repository to GitHub.
2. Import on [vercel.com](https://vercel.com) -> **Add New -> Project**.
3. Go to **Settings -> Environment Variables** and add `GEMINI_API_KEY` (from [Google AI Studio](https://aistudio.google.com/)).
4. **Important:** If you add the key after the first deploy, click **Redeploy** so the serverless functions pick it up.
