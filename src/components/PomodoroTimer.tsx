import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Play, Pause, RotateCcw, Headphones } from "lucide-react";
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
  const ringRadius = 90;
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

    if (hours > 0) {
      return `${hours}h ${mins}m ${secs}s session`;
    }
    if (mins > 0) {
      return `${mins}m ${secs}s session`;
    }
    return `${secs}s session`;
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
        const msg =
          COMPLETION_MESSAGES[
            Math.floor(Math.random() * COMPLETION_MESSAGES.length)
          ];
        setCompletionMsg(msg());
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
    <div className="max-w-md mx-auto min-w-0">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 mb-8 min-w-0">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors duration-200 text-sm"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </div>

      {/* Topic label */}
      <div className="text-center mb-6">
        <div
          className="inline-flex max-w-full items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium mb-2 break-words"
          style={{
            backgroundColor: `${timer.examColor}15`,
            border: `1px solid ${timer.examColor}30`,
            color: timer.examColor,
          }}
        >
          {timer.examName}
        </div>
        <h2 className="mx-auto max-w-[18ch] text-xl sm:text-2xl font-bold text-white break-words leading-tight">
          {timer.topicName}
        </h2>
        <p className="text-slate-500 text-sm mt-1">Focus session in progress</p>
      </div>

      {/* Timer ring */}
      <div className="flex justify-center mb-6">
        <div className="relative w-full max-w-[200px] sm:max-w-[210px]">
          <svg
            width="200"
            height="200"
            viewBox="0 0 220 220"
            className="w-full h-auto"
          >
            <circle
              cx="110"
              cy="110"
              r={ringRadius}
              fill="none"
              stroke="rgba(59,130,246,0.08)"
              strokeWidth="8"
            />
            <circle
              cx="110"
              cy="110"
              r={ringRadius}
              fill="none"
              stroke={timer.completed ? "#10b981" : "#3b82f6"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="ring-progress transition-all duration-1000"
              style={{
                filter: `drop-shadow(0 0 12px ${timer.completed ? "rgba(16,185,129,0.6)" : "rgba(59,130,246,0.6)"})`,
              }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`font-mono-stat text-4xl sm:text-5xl font-bold tracking-tight leading-none ${
                timer.running && !timer.completed
                  ? "text-white"
                  : "text-slate-300"
              }`}
            >
              {formatTimerDisplay(timer.timeLeft)}
            </span>
            <span className="text-slate-500 text-xs sm:text-sm mt-1 font-mono-stat">
              {formatSessionLabel(timer.timeLeft)}
            </span>
          </div>
        </div>
      </div>

      {/* Completion message */}
      {timer.completed && completionMsg && (
        <div className="mb-6 px-5 py-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-center">
          <p className="text-emerald-300 font-medium text-sm leading-relaxed">
            {completionMsg}
          </p>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-5 min-w-0">
        {/* Duration selector */}
        {!timer.running && !timer.completed && (
          <>
            <div className="flex flex-wrap justify-center gap-1 bg-[#111d35] rounded-lg p-1 border border-blue-500/10 max-w-full">
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  onClick={() => resetTimer(d)}
                  className={`px-3 py-1.5 rounded-md text-sm font-mono-stat transition-all duration-200 ${
                    timer.duration === d
                      ? "bg-blue-500 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {d}m
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowCustomTimer((open) => !open)}
              className="px-4 py-2 rounded-xl border border-cyan-300/25 bg-cyan-400/10 text-cyan-200 text-sm font-semibold shadow-[0_0_18px_rgba(34,211,238,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-400/15 hover:text-cyan-100"
            >
              Custom
            </button>
          </>
        )}

        {/* Play/pause */}
        {!timer.completed ? (
          <button
            onClick={toggleRunning}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-all duration-200 glow-blue min-w-[8rem]"
          >
            {timer.running ? <Pause size={18} /> : <Play size={18} />}
            {timer.running ? "Pause" : "Start"}
          </button>
        ) : (
          <button
            onClick={onComplete}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold transition-all duration-200"
          >
            Done
          </button>
        )}

        {/* Reset */}
        <button
          onClick={() => resetTimer()}
          className="p-3 rounded-xl border border-blue-500/20 text-slate-400 hover:text-white hover:border-blue-500/40 transition-all duration-200 flex-shrink-0"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      {!timer.running && !timer.completed && showCustomTimer && (
        <div className="mb-5 mx-auto max-w-sm rounded-2xl border border-cyan-400/15 bg-[#0d1526] p-4 shadow-[0_0_24px_rgba(34,211,238,0.08)]">
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300 mb-3">
            Set custom focus time
          </p>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              min="1"
              max="24"
              value={customHours}
              onChange={(e) => setCustomHours(e.target.value)}
              placeholder="Hrs"
              className="min-w-0 bg-[#111d35] border border-cyan-400/20 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-300/50"
            />
            <input
              type="number"
              min="0"
              max="59"
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value)}
              placeholder="Min"
              className="min-w-0 bg-[#111d35] border border-cyan-400/20 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-300/50"
            />
            <input
              type="number"
              min="0"
              max="59"
              value={customSeconds}
              onChange={(e) => setCustomSeconds(e.target.value)}
              placeholder="Sec"
              className="flex-1 min-w-[7rem] bg-[#111d35] border border-cyan-400/20 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-300/50"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <button
              onClick={applyCustomTimer}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-white text-sm font-semibold shadow-[0_0_18px_rgba(59,130,246,0.24)] transition-all duration-200 hover:from-cyan-300 hover:to-blue-400"
            >
              Apply
            </button>
            <button
              onClick={() => setShowCustomTimer(false)}
              className="px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-white transition-colors duration-200"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Spotify */}
      <div className="text-center mt-6 px-2">
        <a
          href="https://spotify.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full max-w-[15rem] items-center justify-center gap-2 rounded-2xl border border-cyan-400/25 bg-cyan-400/10 px-4 py-3 text-cyan-200 shadow-[0_0_22px_rgba(34,211,238,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-300/45 hover:bg-cyan-400/15 hover:text-cyan-100"
        >
          <Headphones size={15} />
          <span className="text-sm font-semibold">Need a soundtrack?</span>
        </a>
        <p className="text-xs text-slate-500 mt-2">
          lo-fi hits different at 2am
        </p>
      </div>
    </div>
  );
}
