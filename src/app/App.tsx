import { useState, useMemo, useRef, useEffect } from "react";
import {
  BookMarked, BookOpen, Search, Plus, Eye, Pencil, Trash2,
  X, Check, MessageCircle, Send, RefreshCw, Calendar, ChevronUp, ChevronDown,
} from "lucide-react";
import { format } from "date-fns";

// ── Types ─────────────────────────────────────────────────────────────────────

interface Word {
  id: string;
  word: string;
  meaning: string;
  example: string;
  createdAt: number;
}

interface ChatMessage {
  id: string;
  role: "bot" | "user";
  text: string;
  timestamp: number;
}

// ── Sample data ───────────────────────────────────────────────────────────────

const SAMPLE_WORDS: Word[] = [
  {
    id: "1",
    word: "Eloquent",
    meaning: "Fluent or persuasive in speaking or writing.",
    example: "She gave an eloquent speech that moved the entire audience.",
    createdAt: Date.now() - 86400000 * 4,
  },
  {
    id: "2",
    word: "Resilient",
    meaning: "Able to recover quickly from difficulties; tough.",
    example: "He remained resilient despite facing many challenges throughout his career.",
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: "3",
    word: "Ambiguous",
    meaning: "Open to more than one interpretation; not having one obvious meaning.",
    example: "The instructions were ambiguous, so nobody knew what to do.",
    createdAt: Date.now() - 86400000,
  },
];

// ── Bot logic ─────────────────────────────────────────────────────────────────

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function botGreet(words: Word[]): string {
  if (words.length === 0) {
    return "Hello! 👋 Add some words to your vocabulary list first, then come back here to practice using them in conversation!";
  }
  const w = pickRandom(words);
  return `Hello! 👋 I'm your practice partner. Let's use your vocabulary!\n\nToday's word: **${w.word}** — ${w.meaning}\n\nCan you write a sentence using "${w.word}"?`;
}

function botReply(userText: string, words: Word[], currentWord: string | null): { text: string; nextWord: string | null } {
  const lower = userText.toLowerCase();

  if (
    lower.includes("hello") || lower.includes("hi") || lower.includes("hey")
  ) {
    if (words.length === 0) {
      return { text: "Hi there! Add some words to your vocabulary list first so we can practice together. 📚", nextWord: null };
    }
    const w = pickRandom(words);
    return {
      text: `Hi! Great to see you! 😊 Let's practice.\n\n**${w.word}** — ${w.meaning}\n\nTry using "${w.word}" in a sentence!`,
      nextWord: w.word,
    };
  }

  if (lower.includes("new word") || lower.includes("next word") || lower.includes("another word")) {
    if (words.length === 0) {
      return { text: "You haven't added any words yet. Head to the Vocabulary tab and add some words first! 📖", nextWord: null };
    }
    const w = pickRandom(words);
    return {
      text: `Sure! Here's a new one.\n\n**${w.word}** — ${w.meaning}\n\nWrite a sentence using "${w.word}"!`,
      nextWord: w.word,
    };
  }

  if (lower.includes("help") || lower.includes("what can you do")) {
    return {
      text: "I can help you practice your vocabulary! Here's what you can do:\n\n• Write sentences using your saved words\n• Ask for a new word to practice\n• Quiz yourself on meanings\n\nType **quiz me** to test your knowledge, or just write a sentence with your current word!",
      nextWord: currentWord,
    };
  }

  if (lower.includes("quiz") || lower.includes("test me")) {
    if (words.length === 0) {
      return { text: "No words to quiz you on yet! Add words to your vocabulary list first. 📖", nextWord: null };
    }
    const w = pickRandom(words);
    return {
      text: `Quiz time! 🎯\n\nWhat does **"${w.word}"** mean?\n\nType your answer and I'll reveal the correct meaning!`,
      nextWord: w.word,
    };
  }

  if (currentWord && lower.includes(currentWord.toLowerCase())) {
    const praise = pickRandom([
      "Excellent sentence! You used the word perfectly. 🎉",
      "Well done! That's a great use of the word. ⭐",
      "Fantastic! Your sentence makes perfect sense. 👏",
      "Great job! You've got a strong grasp of this word. 🌟",
    ]);
    if (words.length === 0) {
      return { text: `${praise}\n\nAdd more words to practice more!`, nextWord: null };
    }
    const next = pickRandom(words.filter(w => w.word !== currentWord) || words);
    return {
      text: `${praise}\n\nReady for the next one?\n\n**${next.word}** — ${next.meaning}\n\nUse "${next.word}" in a sentence!`,
      nextWord: next.word,
    };
  }

  // Check if any vocab word appears in the user message
  const matched = words.find(w => lower.includes(w.word.toLowerCase()));
  if (matched) {
    return {
      text: `Nice! I see you used **"${matched.word}"** — ${matched.meaning}. Great sentence! 👍\n\nWant to try another word? Type "new word"!`,
      nextWord: matched.word,
    };
  }

  if (currentWord) {
    const hint = words.find(w => w.word === currentWord);
    const hintText = hint ? `\n\n💡 Hint: ${hint.example}` : "";
    return {
      text: `Good effort! Try to include the word **"${currentWord}"** in your sentence.${hintText}`,
      nextWord: currentWord,
    };
  }

  return {
    text: `Interesting! Type **"new word"** to get a vocabulary word to practice, or **"quiz me"** to test yourself. 😊`,
    nextWord: null,
  };
}

// ── EmptyState ────────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-5">
      <div className="w-24 h-24 rounded-2xl bg-blue-50 flex items-center justify-center">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <rect x="8" y="4" width="28" height="36" rx="3" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.5" />
          <rect x="12" y="4" width="28" height="36" rx="3" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.5" />
          <line x1="18" y1="16" x2="34" y2="16" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="18" y1="22" x2="34" y2="22" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="18" y1="28" x2="28" y2="28" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="18" cy="16" r="1.5" fill="#2563eb" />
          <circle cx="18" cy="22" r="1.5" fill="#2563eb" />
          <circle cx="18" cy="28" r="1.5" fill="#2563eb" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-slate-600 text-base font-semibold">No vocabulary added yet.</p>
        <p className="text-slate-400 text-sm mt-1">Add your first word above to get started.</p>
      </div>
    </div>
  );
}

// ── WordCard ──────────────────────────────────────────────────────────────────

interface WordCardProps {
  entry: Word;
  expanded: boolean;
  editing: boolean;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSaveEdit: (updated: Omit<Word, "id" | "createdAt">) => void;
  onCancelEdit: () => void;
}

function WordCard({ entry, expanded, editing, onView, onEdit, onDelete, onSaveEdit, onCancelEdit }: WordCardProps) {
  const [editWord, setEditWord] = useState(entry.word);
  const [editMeaning, setEditMeaning] = useState(entry.meaning);
  const [editExample, setEditExample] = useState(entry.example);

  const handleSave = () => {
    if (!editWord.trim() || !editMeaning.trim()) return;
    onSaveEdit({ word: editWord.trim(), meaning: editMeaning.trim(), example: editExample.trim() });
  };

  const startEdit = () => {
    setEditWord(entry.word);
    setEditMeaning(entry.meaning);
    setEditExample(entry.example);
    onEdit();
  };

  if (editing) {
    return (
      <div className="bg-white rounded-xl border-2 border-blue-200 shadow-sm p-5">
        <div className="flex flex-col gap-3">
          <input value={editWord} onChange={(e) => setEditWord(e.target.value)} placeholder="Word"
            className="w-full px-4 py-2.5 rounded-lg bg-blue-50 border border-blue-100 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-sm" />
          <input value={editMeaning} onChange={(e) => setEditMeaning(e.target.value)} placeholder="Meaning"
            className="w-full px-4 py-2.5 rounded-lg bg-blue-50 border border-blue-100 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-sm" />
          <input value={editExample} onChange={(e) => setEditExample(e.target.value)} placeholder="Example sentence"
            className="w-full px-4 py-2.5 rounded-lg bg-blue-50 border border-blue-100 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-sm" />
          <div className="flex gap-2 pt-1">
            <button onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 active:scale-95 transition-all">
              <Check size={14} /> Save
            </button>
            <button onClick={onCancelEdit}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-200 active:scale-95 transition-all">
              <X size={14} /> Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-100 transition-all duration-200">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          {/* Left: word info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-slate-800">{entry.word}</h3>
              <span className="flex items-center gap-1 text-[11px] text-slate-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full">
                <Calendar size={10} />
                {format(new Date(entry.createdAt), "MMM d, yyyy")}
              </span>
            </div>
            <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">{entry.meaning}</p>

            {expanded && entry.example && (
              <div className="mt-3 pl-3 border-l-2 border-blue-200">
                <p className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-1">Example</p>
                <p className="text-slate-600 text-sm italic leading-relaxed">{entry.example}</p>
              </div>
            )}
          </div>

          {/* Right: actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button onClick={onView} title="View example"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 active:scale-95 transition-all">
              {expanded ? <ChevronUp size={13} /> : <Eye size={13} />}
              View
            </button>
            <button onClick={startEdit} title="Edit word"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 active:scale-95 transition-all">
              <Pencil size={13} /> Edit
            </button>
            <button onClick={onDelete} title="Delete word"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-500 bg-red-50 hover:bg-red-100 active:scale-95 transition-all">
              <Trash2 size={13} /> Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── BotText (renders **bold** markdown) ───────────────────────────────────────

function BotText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**")
          ? <strong key={i}>{part.slice(2, -2)}</strong>
          : part.split("\n").map((line, j, arr) => (
            <span key={`${i}-${j}`}>{line}{j < arr.length - 1 ? <br /> : null}</span>
          ))
      )}
    </span>
  );
}

// ── ConversationTab ───────────────────────────────────────────────────────────

function ConversationTab({ words }: { words: Word[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: "0", role: "bot", text: botGreet(words), timestamp: Date.now() },
  ]);
  const [input, setInput] = useState("");
  const [currentWord, setCurrentWord] = useState<string | null>(() => {
    if (words.length === 0) return null;
    return pickRandom(words).word;
  });
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: "user", text, timestamp: Date.now() };
    const { text: botText, nextWord } = botReply(text, words, currentWord);
    const botMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: "bot", text: botText, timestamp: Date.now() + 1 };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setCurrentWord(nextWord);
    setInput("");
  };

  const reset = () => {
    const greet = botGreet(words);
    setMessages([{ id: Date.now().toString(), role: "bot", text: greet, timestamp: Date.now() }]);
    setCurrentWord(words.length > 0 ? pickRandom(words).word : null);
    setInput("");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat header */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden flex flex-col" style={{ height: "520px" }}>
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-gradient-to-r from-blue-600 to-blue-500 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <MessageCircle size={15} className="text-white" />
            </div>
            <div>
              <p className="text-white text-sm font-bold leading-tight">Vocabulary Practice</p>
              <p className="text-blue-100 text-xs">Practice using your words in sentences</p>
            </div>
          </div>
          <button onClick={reset} title="Restart conversation"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition-all">
            <RefreshCw size={12} /> Restart
          </button>
        </div>

        {/* Quick actions */}
        <div className="flex gap-2 px-4 py-2.5 bg-blue-50/50 border-b border-slate-100 overflow-x-auto">
          {["New word", "Quiz me", "Help"].map((label) => (
            <button key={label} onClick={() => { setInput(label); }}
              className="shrink-0 px-3 py-1 rounded-full bg-white border border-blue-100 text-blue-600 text-xs font-semibold hover:bg-blue-50 hover:border-blue-200 transition-all">
              {label}
            </button>
          ))}
          {currentWord && (
            <span className="shrink-0 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold border border-blue-200">
              Current: {currentWord}
            </span>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 scroll-smooth">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "bot" && (
                <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mr-2 mt-0.5">
                  <BookOpen size={12} className="text-blue-600" />
                </div>
              )}
              <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-br-md"
                  : "bg-slate-50 text-slate-700 border border-slate-100 rounded-bl-md"
              }`}>
                {msg.role === "bot" ? <BotText text={msg.text} /> : msg.text}
                <p className={`text-[10px] mt-1 ${msg.role === "user" ? "text-blue-200" : "text-slate-300"}`}>
                  {format(new Date(msg.timestamp), "h:mm a")}
                </p>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-slate-100 px-4 py-3 flex gap-2 bg-white rounded-b-2xl">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type a sentence or ask for a new word..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-sm"
          />
          <button onClick={send} disabled={!input.trim()}
            className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all shrink-0">
            <Send size={15} />
          </button>
        </div>
      </div>

      {/* Tips */}
      <div className="mt-4 bg-blue-50 rounded-xl border border-blue-100 p-4">
        <p className="text-xs font-semibold text-blue-700 mb-2">💡 Practice Tips</p>
        <ul className="text-xs text-blue-600 space-y-1">
          <li>• Type a sentence using the current word shown above</li>
          <li>• Say <strong>"new word"</strong> to get a different vocabulary word</li>
          <li>• Say <strong>"quiz me"</strong> to test your knowledge of meanings</li>
        </ul>
      </div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────

type Tab = "vocabulary" | "conversation";
type SortOrder = "az" | "za" | "newest" | "oldest";

export default function App() {
  const [words, setWords] = useState<Word[]>(SAMPLE_WORDS);
  const [tab, setTab] = useState<Tab>("vocabulary");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("az");
  const [newWord, setNewWord] = useState("");
  const [newMeaning, setNewMeaning] = useState("");
  const [newExample, setNewExample] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const sortedFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = q
      ? words.filter(w => w.word.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q))
      : [...words];

    list.sort((a, b) => {
      if (sortOrder === "az") return a.word.localeCompare(b.word);
      if (sortOrder === "za") return b.word.localeCompare(a.word);
      if (sortOrder === "newest") return b.createdAt - a.createdAt;
      return a.createdAt - b.createdAt;
    });
    return list;
  }, [words, search, sortOrder]);

  const handleAdd = () => {
    if (!newWord.trim()) { setError("Please enter a word."); return; }
    if (!newMeaning.trim()) { setError("Please enter the meaning."); return; }
    setError("");
    const entry: Word = {
      id: Date.now().toString(),
      word: newWord.trim(),
      meaning: newMeaning.trim(),
      example: newExample.trim(),
      createdAt: Date.now(),
    };
    setWords(prev => [entry, ...prev]);
    setNewWord("");
    setNewMeaning("");
    setNewExample("");
  };

  const handleDelete = (id: string) => {
    setWords(prev => prev.filter(w => w.id !== id));
    if (expandedId === id) setExpandedId(null);
    if (editingId === id) setEditingId(null);
  };

  const handleSaveEdit = (id: string, updated: Omit<Word, "id" | "createdAt">) => {
    setWords(prev => prev.map(w => w.id === id ? { ...w, ...updated } : w));
    setEditingId(null);
  };

  return (
    <div className="min-h-screen bg-[#f4f7ff]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* ── Header ── */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-20 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shrink-0 shadow-sm shadow-blue-200">
            <BookMarked size={17} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-bold text-slate-800 leading-tight truncate">My English Vocabulary Tracker</h1>
            <p className="text-[11px] text-slate-400 font-medium">Learn one new word every day</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="bg-blue-50 text-blue-600 text-xs font-bold px-2.5 py-1 rounded-full border border-blue-100">
              {words.length} {words.length === 1 ? "word" : "words"}
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-2xl mx-auto px-4 flex gap-1 pb-0">
          {([
            { key: "vocabulary", label: "Vocabulary", icon: BookOpen },
            { key: "conversation", label: "Practice Chat", icon: MessageCircle },
          ] as { key: Tab; label: string; icon: React.ElementType }[]).map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
                tab === key
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}>
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-5">

        {tab === "vocabulary" && (
          <>
            {/* ── Add Word Card ── */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center">
                  <Plus size={13} className="text-white" />
                </div>
                <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Add New Word</h2>
              </div>

              <div className="flex flex-col gap-2.5">
                <input type="text" value={newWord}
                  onChange={(e) => { setNewWord(e.target.value); setError(""); }}
                  placeholder="Enter a new English word"
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-sm" />
                <input type="text" value={newMeaning}
                  onChange={(e) => { setNewMeaning(e.target.value); setError(""); }}
                  placeholder="Enter the meaning"
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-sm" />
                <input type="text" value={newExample}
                  onChange={(e) => setNewExample(e.target.value)}
                  placeholder="Write a sentence using this word"
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-sm" />

                {error && <p className="text-red-500 text-xs font-medium px-1">{error}</p>}

                <button onClick={handleAdd}
                  className="w-full mt-1 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 active:scale-[0.98] transition-all shadow-sm shadow-blue-200 flex items-center justify-center gap-2">
                  <Plus size={15} /> Add Word
                </button>
              </div>
            </div>

            {/* ── Search + Sort ── */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search a word..."
                  className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-white border border-slate-100 shadow-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all text-sm" />
                {search && (
                  <button onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    <X size={13} />
                  </button>
                )}
              </div>

              <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                className="px-3 py-2.5 rounded-xl bg-white border border-slate-100 shadow-sm text-slate-600 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-300 transition-all cursor-pointer">
                <option value="az">A → Z</option>
                <option value="za">Z → A</option>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>

            {/* ── List header ── */}
            {words.length > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <BookOpen size={13} className="text-slate-400" />
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {search
                      ? `${sortedFiltered.length} result${sortedFiltered.length !== 1 ? "s" : ""} for "${search}"`
                      : "Your Vocabulary"}
                  </span>
                </div>
                {!search && (
                  <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                    <ChevronUp size={12} /><ChevronDown size={12} />
                    Sorted {sortOrder === "az" ? "A–Z" : sortOrder === "za" ? "Z–A" : sortOrder === "newest" ? "newest first" : "oldest first"}
                  </div>
                )}
              </div>
            )}

            {/* ── Cards / Empty ── */}
            {sortedFiltered.length === 0 ? (
              words.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="flex flex-col items-center py-12 gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
                    <Search size={22} className="text-slate-300" />
                  </div>
                  <p className="text-slate-400 text-sm">No words match your search.</p>
                </div>
              )
            ) : (
              <div className="flex flex-col gap-2.5">
                {sortedFiltered.map((entry) => (
                  <WordCard
                    key={entry.id}
                    entry={entry}
                    expanded={expandedId === entry.id}
                    editing={editingId === entry.id}
                    onView={() => setExpandedId(prev => prev === entry.id ? null : entry.id)}
                    onEdit={() => { setEditingId(entry.id); setExpandedId(null); }}
                    onDelete={() => handleDelete(entry.id)}
                    onSaveEdit={(updated) => handleSaveEdit(entry.id, updated)}
                    onCancelEdit={() => setEditingId(null)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {tab === "conversation" && <ConversationTab words={words} />}
      </main>

      <footer className="max-w-2xl mx-auto px-4 py-8 text-center">
        <p className="text-xs text-slate-300">Keep learning, one word at a time.</p>
      </footer>
    </div>
  );
}
