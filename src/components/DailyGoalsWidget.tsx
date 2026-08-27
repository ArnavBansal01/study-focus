import { useState } from "react";
import { CheckCircle2, Circle, Plus, Trash2 } from "lucide-react";
import type { DailyGoal } from "../types";

interface DailyGoalsWidgetProps {
  goals: DailyGoal[];
  onToggleGoal: (id: string) => void;
  onAddGoal: (name: string) => void;
  onDeleteGoal: (id: string) => void;
}

export function DailyGoalsWidget({
  goals,
  onToggleGoal,
  onAddGoal,
  onDeleteGoal,
}: DailyGoalsWidgetProps) {
  const [newGoal, setNewGoal] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = newGoal.trim();
    if (!name) return;
    onAddGoal(name);
    setNewGoal("");
    setIsAdding(false);
  }

  const completedCount = goals.filter((g) => g.done).length;
  const pct = goals.length > 0 ? (completedCount / goals.length) * 100 : 0;

  return (
    <div className="rounded-2xl border border-[rgba(129,140,248,0.10)] bg-[#0f1228] mb-6 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(129,140,248,0.08)]">
        <div className="flex items-center gap-2">
          <span className="text-base">📋</span>
          <span className="text-sm font-bold text-white tracking-tight">Daily Habits</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Mini progress bar */}
          <div className="w-20 h-1.5 bg-[#1a1f3a] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${pct}%`,
                background: "linear-gradient(90deg, #818cf8, #a78bfa)",
              }}
            />
          </div>
          <span className="text-xs font-mono-stat text-slate-500">
            {completedCount}/{goals.length}
          </span>
        </div>
      </div>

      {/* Goals list */}
      <div className="px-3 py-2">
        {goals.length === 0 ? (
          <p className="text-xs text-slate-600 py-4 text-center">No habits set for today.</p>
        ) : (
          <div className="divide-y divide-[rgba(129,140,248,0.05)]">
            {goals.map((g) => (
              <div
                key={g.id}
                className={`flex items-center gap-2.5 py-2.5 group transition-opacity duration-200 ${g.done ? "opacity-45" : ""}`}
              >
                <button
                  onClick={() => onToggleGoal(g.id)}
                  className="shrink-0 text-slate-600 hover:text-indigo-400 transition-colors duration-150"
                >
                  {g.done ? (
                    <CheckCircle2 size={16} className="text-indigo-400" />
                  ) : (
                    <Circle size={16} />
                  )}
                </button>
                <span
                  className={`flex-1 text-sm min-w-0 break-words leading-snug transition-all duration-200 ${
                    g.done ? "line-through text-slate-500" : "text-slate-200"
                  }`}
                >
                  {g.name}
                </span>
                <button
                  onClick={() => onDeleteGoal(g.id)}
                  className="shrink-0 opacity-0 group-hover:opacity-100 text-slate-700 hover:text-rose-400 transition-all duration-150 p-1"
                  title="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add row */}
      <div className="px-3 pb-3">
        {!isAdding ? (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center gap-2 py-2 rounded-lg text-xs text-slate-600 hover:text-indigo-400 hover:bg-[rgba(99,102,241,0.05)] transition-all duration-150 border border-dashed border-[rgba(129,140,248,0.12)] justify-center font-semibold"
          >
            <Plus size={12} />
            Add habit
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2 mt-1">
            <input
              autoFocus
              type="text"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              placeholder="e.g. 10 pushups..."
              className="flex-1 min-w-0 bg-[#1a1f3a] border border-[rgba(129,140,248,0.2)] rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-400/50"
            />
            <button
              type="submit"
              className="px-3 bg-indigo-500 hover:bg-indigo-400 text-white text-xs rounded-lg font-bold transition-colors"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => { setIsAdding(false); setNewGoal(""); }}
              className="px-2 text-slate-500 hover:text-slate-300 text-xs"
            >
              ✕
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
