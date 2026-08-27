import { RefreshCw } from "lucide-react";
import { MOTIVATION_LINES } from "../data";

interface MotivationWidgetProps {
  currentMood: string;
  currentQuoteIndex: number;
  onMoodChange: (mood: string) => void;
  onRotateQuote: () => void;
}

const MOOD_NAMES: Record<string, { label: string; icon: string; color: string }> = {
  confident: { label: "Confident", icon: "😎", color: "rgba(129,140,248,0.15)" },
  stressed:  { label: "Stressed",  icon: "😰", color: "rgba(251,113,133,0.15)" },
  sleepy:    { label: "Sleepy",    icon: "😴", color: "rgba(167,139,250,0.15)" },
  chips:     { label: "Chips",     icon: "🍿", color: "rgba(251,191,36,0.15)"  },
};

export function MotivationWidget({
  currentMood,
  currentQuoteIndex,
  onMoodChange,
  onRotateQuote,
}: MotivationWidgetProps) {
  return (
    <div className="rounded-2xl border border-[rgba(129,140,248,0.12)] bg-[#0f1228] overflow-hidden">
      {/* Mood bar */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[rgba(129,140,248,0.08)]">
        <span className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-indigo-400/70">
          🩺 Vibe Check
        </span>
        <div className="flex gap-1.5">
          {Object.entries(MOOD_NAMES).map(([key, { icon, label, color }]) => (
            <button
              key={key}
              onClick={() => onMoodChange(key)}
              title={label}
              className="relative flex items-center gap-1 text-[0.68rem] font-semibold px-2.5 py-1 rounded-full transition-all duration-200"
              style={{
                background: currentMood === key ? color : "transparent",
                border: currentMood === key
                  ? "1px solid rgba(129,140,248,0.3)"
                  : "1px solid transparent",
                color: currentMood === key ? "#e2e8f0" : "#64748b",
              }}
            >
              <span>{icon}</span>
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Quote */}
      <div className="px-5 py-4 flex items-start gap-3">
        <span className="text-xl shrink-0 mt-0.5">✨</span>
        <p className="text-sm text-slate-300 italic leading-relaxed select-none flex-1">
          &ldquo;{MOTIVATION_LINES[currentQuoteIndex]}&rdquo;
        </p>
      </div>

      {/* Footer */}
      <div className="flex justify-end px-4 pb-3">
        <button
          onClick={onRotateQuote}
          className="group inline-flex items-center gap-1.5 text-[0.68rem] font-semibold text-slate-500 hover:text-indigo-400 transition-colors duration-200"
        >
          <RefreshCw
            size={11}
            className="transition-transform duration-300 group-hover:rotate-180"
          />
          New quote
        </button>
      </div>
    </div>
  );
}
