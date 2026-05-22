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
        className="group ml-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/8 text-white shadow-[0_0_14px_rgba(255,255,255,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white/14 hover:shadow-[0_0_18px_rgba(255,255,255,0.18)]"
        title="Next quote"
      >
        <RefreshCw
          size={14}
          className="transition-transform duration-200 group-hover:rotate-90"
        />
      </button>
    </div>
  );
}
