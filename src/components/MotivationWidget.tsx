import { RefreshCw } from "lucide-react";
import { MOTIVATION_LINES } from "../data";

interface MotivationWidgetProps {
  currentMood: string;
  currentQuoteIndex: number;
  onMoodChange: (mood: string) => void;
  onRotateQuote: () => void;
}

const MOOD_NAMES: Record<string, { label: string; icon: string }> = {
  confident: { label: "Confident", icon: "😎" },
  stressed: { label: "Stressed", icon: "😰" },
  sleepy: { label: "Sleepy", icon: "😴" },
  chips: { label: "Chips Hungry", icon: "🍿" },
};

export function MotivationWidget({
  currentMood,
  currentQuoteIndex,
  onMoodChange,
  onRotateQuote,
}: MotivationWidgetProps) {
  const index = currentQuoteIndex;
  const rotate = onRotateQuote;

  return (
    <div
      className="rounded-2xl px-4 py-4 flex flex-col gap-4 min-w-0 border border-cyan-400/15 bg-[linear-gradient(135deg,rgba(13,21,38,0.96),rgba(13,21,38,0.78))] shadow-[0_0_28px_rgba(34,211,238,0.08)]"
      style={{
        backdropFilter: "blur(12px)",
      }}
    >
      {/* Vibe check header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
        <div className="flex items-center gap-2">
          <p className="text-xs text-slate-500">Kindly select your vibe first.</p>
          <span className="text-[0.65rem] uppercase tracking-[0.2em] text-cyan-400 font-bold">
          🩺 Vibe Check
          </span>
        </div>
        <div className="flex flex-wrap gap-1">
          {Object.entries(MOOD_NAMES).map(([key, { icon, label }]) => (
            <button
              key={key}
              onClick={() => onMoodChange(key)}
              title={label}
              className={`text-xs px-2.5 py-1 rounded-full border transition-all duration-200 ${
                currentMood === key
                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-400/40 shadow-[0_0_8px_rgba(34,211,238,0.3)] scale-105"
                  : "bg-navy-950/40 text-slate-400 border-white/5 hover:border-slate-600 hover:text-white"
              }`}
            >
              <span className="mr-1">{icon}</span>
              <span className="text-[0.7rem] font-medium">{label.split(" ")[0]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center text-center gap-3 min-w-0">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-cyan-400/10 text-cyan-300 ring-1 ring-cyan-300/20 shrink-0">
          ✨
        </span>
        <div className="min-w-0 w-full">
          <p className="text-sm text-slate-300 italic leading-relaxed break-words select-none">
            "{MOTIVATION_LINES[index]}"
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end mt-1 pt-1 border-t border-white/5">
        <button
          onClick={rotate}
          className="group inline-flex h-8 px-3.5 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-slate-400 transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:text-white hover:bg-white/10"
          title="Show another quote"
        >
          <span className="font-semibold text-[0.7rem]">Show Another Quote</span>
          <RefreshCw
            size={12}
            className="transition-transform duration-200 group-hover:rotate-90"
          />
        </button>
      </div>
    </div>
  );
}
