# Learn with Crosswords 🧩✨

An AI-powered interactive crossword generator and micro-tutor built as a portfolio project for an **AI Product Manager**.

Type any topic (e.g., *Partitions of Poland*, *Twilight movie*, *Harry Potter books*, *Space Exploration*), solve a real intersecting crossword with keyboard or mouse, ask for **Hints** when stuck, and chat with the **AI Tutor** to get 2 extra sentences of context on any clue or concept.

## ✨ Key Features
- **AI Crossword Generation (`POST /api/crossword`):** Uses **Gemini API** (`gemini-2.5-flash`) with **Structured JSON Output** to produce 8–10 clean, single-word answers and educational clues.
- **Real Intersecting Grid Algorithm (`src/lib/crosswordBuilder.ts`):** Client-side layout engine that places words Across and Down on a dynamic grid so they genuinely intersect.
- **Full Keyboard & Mouse Controls:** Click any cell, toggle Across/Down, type letters (auto-advance), Backspace, and arrow keys navigation.
- **Hint System:** Reveal a single letter (*Hint Letter*) or check your whole puzzle (*Check Grid*) whenever you get stuck.
- **Contextual AI Tutor Chat (`POST /api/chat`):** Side panel chat that answers follow-up questions about the topic—or explains any clue in **2–3 concise sentences** when you click the ✨ *Tell me more* button.
- **Zero-Config Fallback:** Works out of the box without an API key using curated demo crosswords for *Harry Potter Books*, *Twilight Movie*, and *Partitions of Poland*.

## 🚀 Deploy to Vercel
1. Push this repository to GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import your repo.
3. Add Environment Variable: `GEMINI_API_KEY` (free from [Google AI Studio](https://aistudio.google.com/)).
4. Click **Deploy**!

## 💻 Local Development
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).
