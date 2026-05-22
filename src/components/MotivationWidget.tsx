import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { MOTIVATION_LINES } from "../data";

export function MotivationWidget() {
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * MOTIVATION_LINES.length),
  );

  const rotate = () => {
    setIndex((i) => (i + 1) % MOTIVATION_LINES.length);
  };

  return (
    <div
      className="rounded-2xl px-4 py-4 flex flex-col gap-3 min-w-0 border border-cyan-400/15 bg-[linear-gradient(135deg,rgba(13,21,38,0.96),rgba(13,21,38,0.78))] shadow-[0_0_28px_rgba(34,211,238,0.08)]"
      style={{
        backdropFilter: "blur(12px)",
      }}
    >
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-cyan-400/10 text-cyan-300 ring-1 ring-cyan-300/20 shrink-0">
          ⚡
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[0.7rem] uppercase tracking-[0.22em] text-cyan-200/70 font-semibold">
            Fresh push
          </p>
          <p className="text-sm text-slate-300 italic leading-snug break-words mt-0.5">
            "{MOTIVATION_LINES[index]}"
          </p>
        </div>
      </div>

      <button
        onClick={rotate}
        className="group inline-flex w-auto self-start items-center justify-center gap-1.5 rounded-full border border-cyan-300/20 bg-gradient-to-r from-cyan-400/15 to-blue-500/15 px-3 py-2 text-xs font-semibold text-cyan-100 shadow-[0_0_14px_rgba(34,211,238,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-300/35 hover:from-cyan-400/20 hover:to-blue-500/18 hover:text-white"
        title="Next quote"
      >
        <RefreshCw size={12} className="transition-transform duration-200 group-hover:rotate-90" />
        <span>New quote</span>
      </button>
    </div>
  );
}
