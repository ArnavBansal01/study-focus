import { ChevronRight, Edit2 } from "lucide-react";
import type { Exam } from "../types";
import { getDaysUntilExam, getExamDayLabel } from "../storage";

interface ExamCardProps {
  exam: Exam;
  onClick: () => void;
  onEdit?: (e: React.MouseEvent) => void;
}

export function ExamCard({ exam, onClick, onEdit }: ExamCardProps) {
  const totalTopics = exam.topics.length;
  const doneTopics = exam.topics.filter((t) => t.done).length;
  const totalHours = exam.topics.reduce((s, t) => s + t.hours, 0);
  const doneHours = exam.topics.filter((t) => t.done).reduce((s, t) => s + t.hours, 0);
  const progress = totalTopics > 0 ? (doneTopics / totalTopics) * 100 : 0;

  const isDateSet = !!exam.day;
  const daysLeft = isDateSet ? getDaysUntilExam(exam.day) : 999;

  const urgency = !isDateSet
    ? null
    : daysLeft === 0
      ? { label: "TODAY", cls: "bg-rose-500/15 text-rose-400 border-rose-500/30" }
      : daysLeft === 1
        ? { label: "TOMORROW", cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" }
        : daysLeft < 0
          ? { label: "OVERDUE", cls: "bg-rose-500/15 text-rose-400 border-rose-500/30" }
          : { label: `${daysLeft}d left`, cls: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" };

  return (
    <button
      onClick={onClick}
      className="w-full text-left group relative overflow-hidden rounded-2xl card-hover"
      style={{
        background: "#0f1228",
        border: `1px solid rgba(129,140,248,0.10)`,
      }}
    >
      {/* Colored left bar */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl"
        style={{
          background: exam.color,
          boxShadow: `0 0 16px ${exam.color}60`,
        }}
      />

      <div className="pl-4 pr-3 py-3.5 flex items-center gap-3">
        {/* Left: name & meta */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <h3 className="text-base font-bold text-white leading-tight truncate">{exam.name}</h3>
            {urgency && (
              <span className={`pill ${urgency.cls} shrink-0`}>{urgency.label}</span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
            <span className="font-mono-stat">
              <span className="text-white font-semibold">{doneTopics}</span>/{totalTopics} topics
            </span>
            <span className="font-mono-stat">
              <span className="text-white font-semibold">{doneHours.toFixed(1)}</span>/{totalHours.toFixed(1)}h
            </span>
            {isDateSet && (
              <span className="truncate" style={{ color: exam.color }}>{getExamDayLabel(exam.day)}</span>
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-2.5 h-[3px] bg-[#1a1f3a] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${progress}%`,
                backgroundColor: exam.color,
                boxShadow: `0 0 6px ${exam.color}80`,
              }}
            />
          </div>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-1 shrink-0">
          {onEdit && (
            <button
              onClick={(e) => { e.stopPropagation(); onEdit(e); }}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-white/5 transition-all duration-150"
              title="Edit"
            >
              <Edit2 size={13} />
            </button>
          )}
          <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[rgba(129,140,248,0.08)] group-hover:bg-[rgba(129,140,248,0.15)] transition-all duration-200">
            <ChevronRight
              size={14}
              className="text-indigo-400 group-hover:translate-x-0.5 transition-transform duration-200"
            />
          </div>
        </div>
      </div>
    </button>
  );
}
