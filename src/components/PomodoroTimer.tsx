import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Play, Pause, RotateCcw, Headphones, RefreshCw } from "lucide-react";
import type { TimerState } from "../types";
import { COMPLETION_MESSAGES } from "../data";

interface PomodoroTimerProps {
  timer: TimerState;
  onBack: () => void;
  onUpdate: (updates: Partial<TimerState>) => void;
  onComplete: () => void;
}

const DURATIONS = [25, 50];

export function PomodoroTimer({
  timer,
  onBack,
  onUpdate,
  onComplete,
}: PomodoroTimerProps) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [completionMsg, setCompletionMsg] = useState("");
  const [showCustomTimer, setShowCustomTimer] = useState(false);
  const [customHours, setCustomHours] = useState("0");
  const [customMinutes, setCustomMinutes] = useState(String(timer.duration));
  const [customSeconds, setCustomSeconds] = useState("0");

  const progress = 1 - timer.timeLeft / (timer.duration * 60);
  const ringRadius = 100;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference - progress * circumference;

  function formatTimerDisplay(totalSeconds: number) {
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (hours > 0) {
      return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function formatSessionLabel(totalSeconds: number) {
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (hours > 0) return `${hours}h ${mins}m ${secs}s session`;
    if (mins > 0) return `${mins}m ${secs}s session`;
    return `${secs}s session`;
  }

  const COMPLETION_QUOTE_STORAGE_KEY = "grindmode_completion_quote_queue";

  function getNextCompletionQuote(): string {
    try {
      const raw = localStorage.getItem(COMPLETION_QUOTE_STORAGE_KEY);
      let queue: number[] = raw ? JSON.parse(raw) : [];

      // If queue is empty or invalid, refill with a full shuffled set of all indices
      if (!Array.isArray(queue) || queue.length === 0) {
        queue = Array.from({ length: COMPLETION_MESSAGES.length }, (_, i) => i);
        for (let i = queue.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [queue[i], queue[j]] = [queue[j], queue[i]];
        }
      }

      const nextIdx = queue.pop() ?? 0;
      localStorage.setItem(COMPLETION_QUOTE_STORAGE_KEY, JSON.stringify(queue));

      const fn = COMPLETION_MESSAGES[nextIdx];
      return fn ? fn() : COMPLETION_MESSAGES[0]();
    } catch {
      const fn =
        COMPLETION_MESSAGES[
          Math.floor(Math.random() * COMPLETION_MESSAGES.length)
        ];
      return fn ? fn() : "";
    }
  }

  function handleNextCompletionQuote() {
    setCompletionMsg(getNextCompletionQuote());
  }

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    if (!timer.running || timer.completed || timer.endsAt == null) {
      return;
    }

    const syncRemainingTime = () => {
      const remaining = Math.max(
        0,
        Math.ceil((timer.endsAt! - Date.now()) / 1000),
      );

      if (remaining <= 0) {
        onUpdate({
          timeLeft: 0,
          running: false,
          completed: true,
          endsAt: null,
        });
        playPing();
        setCompletionMsg(getNextCompletionQuote());
        return;
      }

      onUpdate({ timeLeft: remaining });
    };

    syncRemainingTime();
    intervalRef.current = setInterval(syncRemainingTime, 1000);

    const handleResume = () => {
      if (document.visibilityState === "visible") {
        syncRemainingTime();
      }
    };

    window.addEventListener("focus", handleResume);
    document.addEventListener("visibilitychange", handleResume);

    return () => {
      window.removeEventListener("focus", handleResume);
      document.removeEventListener("visibilitychange", handleResume);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [timer.running, timer.completed, timer.endsAt]);

  function playPing() {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // AudioContext not available
    }
  }

  function toggleRunning() {
    if (timer.completed) return;

    if (timer.running) {
      onUpdate({ running: false, endsAt: null });
      return;
    }

    onUpdate({
      running: true,
      endsAt: Date.now() + timer.timeLeft * 1000,
    });
  }

  function resetTimer(dur?: number) {
    const d = dur ?? timer.duration;
    onUpdate({
      duration: d,
      timeLeft: d * 60,
      endsAt: null,
      running: false,
      completed: false,
    });
    setCompletionMsg("");
    setCustomHours("0");
    setCustomMinutes(String(d));
    setCustomSeconds("0");
    setShowCustomTimer(false);
  }

  function applyCustomTimer() {
    const hoursValue = Number.parseInt(customHours, 10);
    const minutesValue = Number.parseInt(customMinutes, 10);
    const secondsValue = Number.parseInt(customSeconds, 10);

    const safeHours =
      Number.isFinite(hoursValue) && hoursValue > 0 ? hoursValue : 0;
    const safeMinutes =
      Number.isFinite(minutesValue) && minutesValue > 0 ? minutesValue : 0;
    const safeSeconds =
      Number.isFinite(secondsValue) && secondsValue > 0 ? secondsValue : 0;
    const totalSeconds = safeHours * 3600 + safeMinutes * 60 + safeSeconds;

    if (totalSeconds < 1) return;

    onUpdate({
      duration: totalSeconds / 60,
      timeLeft: totalSeconds,
      endsAt: null,
      running: false,
      completed: false,
    });
    setCompletionMsg("");
    setShowCustomTimer(false);
  }

  return (
    /* Full-screen centered layout */
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] -mt-6 px-4 py-6">
      <div className="w-full max-w-sm mx-auto flex flex-col items-center gap-5">

        {/* Back button — top left of centered column */}
        <div className="w-full">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-slate-500 hover:text-slate-200 transition-colors duration-150 text-sm font-medium"
          >
            <ArrowLeft size={15} />
            Back
          </button>
        </div>

        {/* Subject / topic label */}
        <div className="text-center w-full">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-2.5 uppercase tracking-wider"
            style={{
              backgroundColor: `${timer.examColor}18`,
              border: `1px solid ${timer.examColor}35`,
              color: timer.examColor,
            }}
          >
            {timer.examName}
          </div>
          <h2 className="text-2xl font-bold text-white leading-tight break-words">
            {timer.topicName}
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">Focus session in progress</p>
        </div>

        {/* Timer ring — big and centered */}
        <div className="relative w-[260px] h-[260px] shrink-0">
          <svg
            width="260"
            height="260"
            viewBox="0 0 240 240"
            className="w-full h-full"
          >
            {/* Track */}
            <circle
              cx="120"
              cy="120"
              r={ringRadius}
              fill="none"
              stroke="rgba(129,140,248,0.08)"
              strokeWidth="10"
            />
            {/* Progress */}
            <circle
              cx="120"
              cy="120"
              r={ringRadius}
              fill="none"
              stroke={timer.completed ? "#34d399" : "#818cf8"}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="ring-progress transition-all duration-1000"
              style={{
                filter: `drop-shadow(0 0 14px ${timer.completed ? "rgba(52,211,153,0.7)" : "rgba(129,140,248,0.7)"})`,
              }}
            />
          </svg>

          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`font-mono-stat font-bold tracking-tight leading-none text-5xl ${
                timer.running && !timer.completed
                  ? "text-white"
                  : "text-slate-400"
              }`}
            >
              {formatTimerDisplay(timer.timeLeft)}
            </span>
            <span className="text-slate-600 text-xs mt-2 font-mono-stat">
              {formatSessionLabel(timer.timeLeft)}
            </span>
          </div>
        </div>

        {/* Completion message with Next quote button */}
        {timer.completed && completionMsg && (
          <div className="w-full px-5 py-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-center animate-fade-in">
            <p className="text-emerald-300 font-medium text-sm leading-relaxed whitespace-pre-line">
              &ldquo;{completionMsg}&rdquo;
            </p>
            <div className="flex justify-center mt-3 pt-2.5 border-t border-emerald-500/15">
              <button
                onClick={handleNextCompletionQuote}
                className="group inline-flex items-center gap-1.5 text-[0.68rem] font-semibold text-emerald-400/80 hover:text-emerald-200 transition-colors duration-200"
              >
                <RefreshCw
                  size={11}
                  className="transition-transform duration-300 group-hover:rotate-180"
                />
                Next quote
              </button>
            </div>
          </div>
        )}

        {/* Duration presets */}
        {!timer.running && !timer.completed && (
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <div className="flex gap-1 bg-[#161934] rounded-xl p-1 border border-[rgba(129,140,248,0.10)]">
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  onClick={() => resetTimer(d)}
                  className={`px-4 py-2 rounded-lg text-sm font-mono-stat font-bold transition-all duration-200 ${
                    timer.duration === d
                      ? "bg-indigo-500 text-white shadow-[0_0_12px_rgba(99,102,241,0.4)]"
                      : "text-slate-500 hover:text-white"
                  }`}
                >
                  {d}m
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowCustomTimer((open) => !open)}
              className="px-4 py-2 rounded-xl border border-[rgba(129,140,248,0.18)] bg-[rgba(99,102,241,0.08)] text-indigo-300 text-sm font-semibold transition-all duration-200 hover:bg-[rgba(99,102,241,0.15)]"
            >
              Custom
            </button>
          </div>
        )}

        {/* Custom timer inputs */}
        {!timer.running && !timer.completed && showCustomTimer && (
          <div className="w-full rounded-2xl border border-[rgba(129,140,248,0.15)] bg-[#0f1228] p-4 animate-fade-in">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-400/70 mb-3 text-center">
              Set custom focus time
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: customHours, set: setCustomHours, label: "Hrs" },
                { val: customMinutes, set: setCustomMinutes, label: "Min" },
                { val: customSeconds, set: setCustomSeconds, label: "Sec" },
              ].map(({ val, set, label }) => (
                <div key={label} className="flex flex-col gap-1">
                  <label className="text-[0.6rem] text-slate-600 uppercase tracking-wider text-center">{label}</label>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={val}
                    onChange={(e) => set(e.target.value)}
                    className="w-full bg-[#1a1f3a] border border-[rgba(129,140,248,0.15)] rounded-xl px-3 py-2.5 text-sm text-white text-center placeholder-slate-600 focus:outline-none focus:border-indigo-400/50"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-3 justify-center">
              <button
                onClick={applyCustomTimer}
                className="px-5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-colors"
              >
                Apply
              </button>
              <button
                onClick={() => setShowCustomTimer(false)}
                className="px-4 py-2 rounded-xl text-sm text-slate-500 hover:text-slate-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Main controls */}
        <div className="flex items-center gap-3 justify-center">
          {/* Reset */}
          <button
            onClick={() => resetTimer()}
            className="w-12 h-12 flex items-center justify-center rounded-full border border-[rgba(129,140,248,0.15)] text-slate-500 hover:text-slate-200 hover:border-[rgba(129,140,248,0.30)] transition-all duration-200"
          >
            <RotateCcw size={16} />
          </button>

          {/* Play / Pause / Done */}
          {!timer.completed ? (
            <button
              onClick={toggleRunning}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-bold text-base text-white transition-all duration-200"
              style={{
                background: timer.running
                  ? "rgba(129,140,248,0.15)"
                  : "linear-gradient(135deg, #6366f1, #818cf8)",
                border: timer.running
                  ? "1px solid rgba(129,140,248,0.3)"
                  : "none",
                boxShadow: timer.running
                  ? "none"
                  : "0 0 28px rgba(99,102,241,0.45)",
              }}
            >
              {timer.running ? <Pause size={20} /> : <Play size={20} />}
              {timer.running ? "Pause" : "Start"}
            </button>
          ) : (
            <button
              onClick={onComplete}
              className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-base transition-all duration-200 shadow-[0_0_24px_rgba(52,211,153,0.4)]"
            >
              ✓ Done
            </button>
          )}
        </div>

        {/* Spotify link */}
        <a
          href="https://spotify.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[rgba(129,140,248,0.12)] text-slate-500 hover:text-slate-300 hover:border-[rgba(129,140,248,0.25)] transition-all duration-200 text-sm"
        >
          <Headphones size={14} />
          Need a soundtrack?
        </a>

      </div>
    </div>
  );
}
