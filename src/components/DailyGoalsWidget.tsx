import { useState } from "react";
import { CheckCircle2, Circle, Plus, Trash2, ClipboardList } from "lucide-react";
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

  return (
    <div className="rounded-2xl border border-blue-500/10 bg-[#0d1526] p-4.5 mb-6 shadow-[0_0_18px_rgba(59,130,246,0.04)]">
      <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-3.5">
        <div className="flex items-center gap-2">
          <ClipboardList size={16} className="text-blue-400" />
          <span className="text-sm font-bold text-white tracking-tight">
            Daily Habits Checklist
          </span>
        </div>
        <span className="text-xs font-mono-stat text-slate-400 bg-white/5 px-2 py-0.5 rounded-full">
          {completedCount}/{goals.length} done
        </span>
      </div>

      <div className="space-y-2 mb-3.5">
        {goals.length === 0 ? (
          <p className="text-xs text-slate-500 py-3 text-center">No goals set for today.</p>
        ) : (
          goals.map((g) => (
            <div
              key={g.id}
              className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border transition-all duration-200 ${
                g.done
                  ? "bg-navy-950/20 border-white/5 opacity-55"
                  : "bg-[#111d35]/40 border-blue-500/10 hover:border-blue-500/20"
              }`}
            >
              <button
                onClick={() => onToggleGoal(g.id)}
                className="flex items-center gap-2 text-left min-w-0"
              >
                {g.done ? (
                  <CheckCircle2 size={15} className="text-blue-400 shrink-0" />
                ) : (
                  <Circle size={15} className="text-slate-600 hover:text-blue-400 shrink-0" />
                )}
                <span className={`text-xs font-medium break-words ${g.done ? "line-through text-slate-500" : "text-slate-200"}`}>
                  {g.name}
                </span>
              </button>
              
              <button
                onClick={() => onDeleteGoal(g.id)}
                className="text-slate-700 hover:text-red-400/80 transition-colors shrink-0 p-1"
                title="Delete goal"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))
        )}
      </div>

      {!isAdding ? (
        <button
          onClick={() => setIsAdding(true)}
          className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-dashed border-blue-500/20 bg-blue-500/5 text-blue-300 hover:bg-blue-500/10 hover:border-blue-500/30 transition-all duration-200 text-xs font-semibold"
        >
          <Plus size={13} />
          <span>Add Custom Habit</span>
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            autoFocus
            type="text"
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            placeholder="e.g. Do 10 pushups..."
            className="flex-1 bg-[#111d35] border border-blue-500/20 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
          />
          <button
            type="submit"
            className="px-3 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded-xl font-bold transition-colors"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAdding(false);
              setNewGoal("");
            }}
            className="px-2.5 text-slate-500 hover:text-slate-300 text-xs transition-colors"
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}
