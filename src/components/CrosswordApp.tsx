"use client";

import React, { useState, useRef } from "react";
import {
  buildCrossword,
  CrosswordGrid,
  PlacedWord,
} from "@/lib/crosswordBuilder";
import {
  Search,
  Sparkles,
  Lightbulb,
  CheckCircle2,
  RotateCcw,
  Send,
  MessageSquare,
  Trophy,
  Loader2,
} from "lucide-react";

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_TOPICS = [
  "Partitions of Poland",
  "Harry Potter Books",
  "Twilight Movie",
  "Solar System",
];

export default function CrosswordApp() {
  const [topicInput, setTopicInput] = useState("");
  const [activeTopic, setActiveTopic] = useState("");
  const [aiSource, setAiSource] = useState<"gemini" | "fallback" | null>(null);
  const [loading, setLoading] = useState(false);

  const [grid, setGrid] = useState<CrosswordGrid | null>(null);
  const [userLetters, setUserLetters] = useState<Record<string, string>>({});
  const [checkedStatus, setCheckedStatus] = useState<Record<string, "correct" | "wrong">>({});
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number } | null>(null);
  const [direction, setDirection] = useState<"across" | "down">("across");
  const [solved, setSolved] = useState(false);

  // AI Tutor Chat
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  async function generateForTopic(topic: string) {
    const clean = topic.trim();
    if (!clean) return;
    setLoading(true);
    setSolved(false);
    setCheckedStatus({});
    setUserLetters({});
    setSelectedCell(null);
    try {
      const res = await fetch("/api/crossword", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: clean }),
      });
      const data = await res.json();
      const built = buildCrossword(data.clues || []);
      setGrid(built);
      setActiveTopic(data.topic || clean);
      setAiSource(data.source || "fallback");
      setChatMessages([
        {
          role: "assistant",
          content: `Welcome! I built a crossword about "${data.topic || clean}". Click any clue or ask me anything here, and I'll share 2 quick extra sentences to help it stick!`,
        },
      ]);
      if (built.words.length > 0) {
        const first = built.words[0];
        setSelectedCell({ r: first.row, c: first.col });
        setDirection(first.direction);
      }
    } finally {
      setLoading(false);
    }
  }

  function getActiveWord(): PlacedWord | null {
    if (!grid || !selectedCell) return null;
    const cell = grid.cells[selectedCell.r]?.[selectedCell.c];
    if (!cell) return null;
    const matching = cell.wordIds
      .map((id) => grid.words.find((w) => w.id === id)!)
      .filter(Boolean);
    return matching.find((w) => w.direction === direction) || matching[0] || null;
  }

  function isCellInActiveWord(r: number, c: number): boolean {
    const active = getActiveWord();
    if (!active) return false;
    if (active.direction === "across") {
      return r === active.row && c >= active.col && c < active.col + active.answer.length;
    }
    return c === active.col && r >= active.row && r < active.row + active.answer.length;
  }

  function focusCell(r: number, c: number) {
    setSelectedCell({ r, c });
    inputRefs.current[`${r},${c}`]?.focus();
  }

  function handleCellClick(r: number, c: number) {
    if (!grid) return;
    const cell = grid.cells[r][c];
    if (!cell.letter) return;
    if (selectedCell && selectedCell.r === r && selectedCell.c === c) {
      if (cell.wordIds.length > 1) {
        setDirection((d) => (d === "across" ? "down" : "across"));
      }
    } else {
      const hasCurrentDir = cell.wordIds.some(
        (id) => grid.words.find((w) => w.id === id)?.direction === direction
      );
      if (!hasCurrentDir && cell.wordIds.length > 0) {
        const firstDir = grid.words.find((w) => w.id === cell.wordIds[0])?.direction;
        if (firstDir) setDirection(firstDir);
      }
      setSelectedCell({ r, c });
    }
    inputRefs.current[`${r},${c}`]?.focus();
  }

  function moveCursor(r: number, c: number, dr: number, dc: number) {
    if (!grid) return;
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < grid.rows && nc >= 0 && nc < grid.cols) {
      if (grid.cells[nr][nc].letter) {
        focusCell(nr, nc);
        return;
      }
      nr += dr;
      nc += dc;
    }
  }

  function checkIfSolved(nextLetters: Record<string, string>) {
    if (!grid) return;
    let allCorrect = true;
    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.cols; c++) {
        const target = grid.cells[r][c].letter;
        if (target && nextLetters[`${r},${c}`] !== target) {
          allCorrect = false;
          break;
        }
      }
      if (!allCorrect) break;
    }
    if (allCorrect && grid.words.length > 0) {
      setSolved(true);
    }
  }

  function handleKeyDown(r: number, c: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (!grid) return;
    const key = e.key;

    if (key === "ArrowRight") {
      e.preventDefault();
      setDirection("across");
      moveCursor(r, c, 0, 1);
      return;
    }
    if (key === "ArrowLeft") {
      e.preventDefault();
      setDirection("across");
      moveCursor(r, c, 0, -1);
      return;
    }
    if (key === "ArrowDown") {
      e.preventDefault();
      setDirection("down");
      moveCursor(r, c, 1, 0);
      return;
    }
    if (key === "ArrowUp") {
      e.preventDefault();
      setDirection("down");
      moveCursor(r, c, -1, 0);
      return;
    }
    if (key === "Backspace") {
      e.preventDefault();
      const k = `${r},${c}`;
      const next = { ...userLetters };
      if (next[k]) {
        delete next[k];
        setUserLetters(next);
        setCheckedStatus((prev) => {
          const copy = { ...prev };
          delete copy[k];
          return copy;
        });
      } else {
        const dr = direction === "down" ? -1 : 0;
        const dc = direction === "across" ? -1 : 0;
        moveCursor(r, c, dr, dc);
      }
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      e.preventDefault();
      const letter = key.toUpperCase();
      const k = `${r},${c}`;
      const next = { ...userLetters, [k]: letter };
      setUserLetters(next);
      setCheckedStatus((prev) => {
        const copy = { ...prev };
        delete copy[k];
        return copy;
      });
      checkIfSolved(next);

      // Auto-advance along active word
      const active = getActiveWord();
      if (active) {
        const nr = active.direction === "down" ? r + 1 : r;
        const nc = active.direction === "across" ? c + 1 : c;
        if (grid.cells[nr]?.[nc]?.letter) {
          focusCell(nr, nc);
        }
      }
    }
  }

  function revealHint() {
    if (!grid) return;
    const active = getActiveWord();
    if (!active) return;

    // Reveal the first empty or incorrect letter in the active word
    for (let i = 0; i < active.answer.length; i++) {
      const r = active.direction === "across" ? active.row : active.row + i;
      const c = active.direction === "across" ? active.col + i : active.col;
      const k = `${r},${c}`;
      if (userLetters[k] !== active.answer[i]) {
        const next = { ...userLetters, [k]: active.answer[i] };
        setUserLetters(next);
        setCheckedStatus((prev) => ({ ...prev, [k]: "correct" }));
        focusCell(r, c);
        checkIfSolved(next);
        return;
      }
    }
  }

  function checkGrid() {
    if (!grid) return;
    const status: Record<string, "correct" | "wrong"> = {};
    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.cols; c++) {
        const target = grid.cells[r][c].letter;
        if (!target) continue;
        const k = `${r},${c}`;
        const val = userLetters[k];
        if (!val) continue;
        status[k] = val === target ? "correct" : "wrong";
      }
    }
    setCheckedStatus(status);
  }

  async function sendChat(text: string) {
    const clean = text.trim();
    if (!clean || chatLoading) return;
    const nextHistory: ChatMsg[] = [...chatMessages, { role: "user", content: clean }];
    setChatMessages(nextHistory);
    setChatInput("");
    setChatLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: activeTopic,
          message: clean,
          history: chatMessages,
        }),
      });
      const data = await res.json();
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply || "Keep exploring!" },
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Could not reach the AI tutor right now." },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  function askAboutClue(w: PlacedWord) {
    if (w.funFact && aiSource === "fallback") {
      setChatMessages((prev) => [
        ...prev,
        { role: "user", content: `Tell me 2 more sentences about clue ${w.number} (${w.direction}).` },
        { role: "assistant", content: w.funFact! },
      ]);
      return;
    }
    sendChat(`Give me 2 extra educational sentences about this clue (without spelling out the answer): "${w.clue}"`);
  }

  const acrossWords = grid?.words.filter((w) => w.direction === "across") || [];
  const downWords = grid?.words.filter((w) => w.direction === "down") || [];
  const activeWord = getActiveWord();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-amber-50/40 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Top Bar */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white grid grid-cols-2 grid-rows-2 p-2 gap-1 shadow-md">
              <span className="bg-white rounded-[2px]" />
              <span className="bg-indigo-300 rounded-[2px]" />
              <span className="bg-amber-300 rounded-[2px]" />
              <span className="bg-white rounded-[2px]" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                Learn with Crosswords
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Turn any topic into an interactive puzzle + AI tutor
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              generateForTopic(topicInput);
            }}
            className="flex items-center gap-2 w-full sm:w-auto"
          >
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="Any topic (e.g. Harry Potter...)"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !topicInput.trim()}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold shadow-sm inline-flex items-center gap-2 transition"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Generate
            </button>
          </form>
        </header>

        {/* Empty / Start State */}
        {!grid && !loading && (
          <div className="max-w-2xl mx-auto text-center py-16 sm:py-24 space-y-6">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5" /> AI-Powered Active Recall
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              What do you want to <span className="text-indigo-600">master today</span>?
            </h2>
            <p className="text-slate-600 text-base sm:text-lg max-w-lg mx-auto">
              Type any historical event, movie, book series, or science topic. Solve the crossword with your keyboard or mouse, use hints when stuck, and ask the AI tutor for extra context.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              {SUGGESTED_TOPICS.map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setTopicInput(t);
                    generateForTopic(t);
                  }}
                  className="px-4 py-2 rounded-full bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-sm font-semibold text-slate-700 shadow-sm transition"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="py-24 flex flex-col items-center gap-3 text-slate-600">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
            <p className="font-semibold">Building your crossword grid & clues...</p>
          </div>
        )}

        {/* Main Workspace */}
        {grid && !loading && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT: Crossword Grid + Toolbar */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-lg text-slate-900">{activeTopic}</h2>
                    {aiSource && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {aiSource === "gemini" ? "Live Gemini AI" : "Demo Mode"}
                      </span>
                    )}
                  </div>
                  {activeWord && (
                    <p className="text-xs sm:text-sm text-indigo-700 font-medium mt-0.5">
                      <span className="font-bold uppercase">
                        {activeWord.number} {activeWord.direction}:
                      </span>{" "}
                      {activeWord.clue}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={revealHint}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-800 text-xs font-bold transition"
                  >
                    <Lightbulb className="w-3.5 h-3.5" /> Hint
                  </button>
                  <button
                    onClick={checkGrid}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Check
                  </button>
                  <button
                    onClick={() => {
                      setUserLetters({});
                      setCheckedStatus({});
                      setSolved(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                    title="Clear grid"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {solved && (
                <div className="bg-emerald-600 text-white rounded-2xl p-4 flex items-center justify-between gap-3 shadow-md">
                  <div className="flex items-center gap-3">
                    <Trophy className="w-6 h-6 text-amber-300" />
                    <div>
                      <p className="font-bold">Crossword complete!</p>
                      <p className="text-xs text-emerald-100">
                        Ask the AI tutor on the right to dive deeper into any fact.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => generateForTopic(activeTopic)}
                    className="px-3 py-1.5 rounded-lg bg-white text-emerald-700 text-xs font-bold"
                  >
                    New Puzzle
                  </button>
                </div>
              )}

              {/* Grid */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3 sm:p-5 overflow-x-auto">
                <div
                  className="grid gap-1 mx-auto"
                  style={{
                    gridTemplateColumns: `repeat(${grid.cols}, minmax(30px, 42px))`,
                    width: "fit-content",
                  }}
                >
                  {grid.cells.map((row, r) =>
                    row.map((cell, c) => {
                      const key = `${r},${c}`;
                      if (!cell.letter) {
                        return (
                          <div
                            key={key}
                            className="aspect-square rounded-md bg-slate-100/70"
                          />
                        );
                      }
                      const isSelected = selectedCell?.r === r && selectedCell?.c === c;
                      const inWord = isCellInActiveWord(r, c);
                      const status = checkedStatus[key];

                      return (
                        <div
                          key={key}
                          onClick={() => handleCellClick(r, c)}
                          className={`relative aspect-square rounded-md border-2 transition cursor-pointer ${
                            isSelected
                              ? "border-indigo-600 bg-indigo-100 ring-2 ring-indigo-300"
                              : status === "correct"
                              ? "border-emerald-400 bg-emerald-50"
                              : status === "wrong"
                              ? "border-rose-400 bg-rose-50"
                              : inWord
                              ? "border-indigo-300 bg-indigo-50/70"
                              : "border-slate-300 bg-white hover:border-slate-400"
                          }`}
                        >
                          {cell.number && (
                            <span className="absolute top-0.5 left-1 text-[9px] font-bold text-slate-500 leading-none pointer-events-none">
                              {cell.number}
                            </span>
                          )}
                          <input
                            ref={(el) => {
                              inputRefs.current[key] = el;
                            }}
                            type="text"
                            maxLength={1}
                            value={userLetters[key] || ""}
                            onChange={() => {}}
                            onKeyDown={(e) => handleKeyDown(r, c, e)}
                            aria-label={`Row ${r + 1} Column ${c + 1}`}
                            className="w-full h-full text-center font-extrabold text-base sm:text-lg uppercase bg-transparent focus:outline-none caret-transparent cursor-pointer"
                          />
                        </div>
                      );
                    })
                  )}
                </div>
                <p className="text-center text-[11px] text-slate-400 mt-3">
                  Tip: Click a cell twice to switch Across / Down • Use arrow keys &amp; Backspace
                </p>
              </div>
            </div>

            {/* RIGHT: Clues + AI Tutor Chat */}
            <div className="lg:col-span-5 space-y-4">
              {/* Clues Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4 max-h-72 overflow-y-auto">
                {[
                  { label: "Across", list: acrossWords },
                  { label: "Down", list: downWords },
                ].map(({ label, list }) => (
                  <div key={label}>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                      {label}
                    </h3>
                    <div className="space-y-1.5">
                      {list.map((w) => {
                        const isActive = activeWord?.id === w.id;
                        return (
                          <div
                            key={w.id}
                            className={`flex items-start justify-between gap-2 p-2 rounded-xl text-sm cursor-pointer transition ${
                              isActive ? "bg-indigo-50 text-indigo-900" : "hover:bg-slate-50"
                            }`}
                            onClick={() => {
                              setDirection(w.direction);
                              focusCell(w.row, w.col);
                            }}
                          >
                            <span>
                              <strong className="mr-1.5">{w.number}.</strong>
                              {w.clue}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                askAboutClue(w);
                              }}
                              title="Ask AI Tutor for 2 more sentences"
                              className="shrink-0 p-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-600"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* AI Tutor Chat */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-80 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2 bg-indigo-50/50">
                  <MessageSquare className="w-4 h-4 text-indigo-600" />
                  <h3 className="font-bold text-sm text-slate-800">AI Study Tutor</h3>
                  <span className="text-[11px] text-slate-500 ml-auto">
                    2-sentence deep dives
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2.5 text-sm">
                  {chatMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl max-w-[90%] leading-relaxed ${
                        m.role === "user"
                          ? "bg-indigo-600 text-white ml-auto rounded-br-sm"
                          : "bg-slate-100 text-slate-800 mr-auto rounded-bl-sm"
                      }`}
                    >
                      {m.content}
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="bg-slate-100 text-slate-500 p-3 rounded-2xl w-fit text-xs inline-flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Thinking...
                    </div>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendChat(chatInput);
                  }}
                  className="p-2.5 border-t border-slate-100 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={`Ask more about ${activeTopic}...`}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    disabled={chatLoading || !chatInput.trim()}
                    className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white transition"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
