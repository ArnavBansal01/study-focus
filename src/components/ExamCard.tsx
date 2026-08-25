import { ChevronRight, Clock, Edit2 } from "lucide-react";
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
  const doneHours = exam.topics
    .filter((t) => t.done)
    .reduce((s, t) => s + t.hours, 0);
  const progress = totalTopics > 0 ? (doneTopics / totalTopics) * 100 : 0;
  
  const isDateSet = !!exam.day;
  const daysLeft = isDateSet ? getDaysUntilExam(exam.day) : 999;

  const urgency = !isDateSet
    ? "NO DATE"
    : daysLeft === 0
      ? "TODAY"
      : daysLeft === 1
        ? "TOMORROW"
        : daysLeft < 0
          ? "OVERDUE"
          : `${daysLeft}d`;

  const urgencyColor = !isDateSet
    ? "bg-slate-500/10 text-slate-400 border border-slate-500/20"
    : daysLeft === 0
      ? "bg-red-500/20 text-red-400 border border-red-500/40"
      : daysLeft === 1
        ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
        : daysLeft < 0
          ? "bg-rose-500/20 text-rose-400 border border-rose-500/40"
          : "bg-blue-500/10 text-blue-400 border border-blue-500/20";

  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-[#0d1526] rounded-xl card-border card-hover p-4 sm:p-5 group relative overflow-hidden min-w-0"
    >
      {/* Left color accent */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl"
        style={{
          backgroundColor: exam.color,
          boxShadow: `0 0 12px ${exam.color}60`,
        }}
      />

      <div className="pl-3 min-w-0">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3 min-w-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1 min-w-0">
              <span
                className="text-xs font-mono-stat font-semibold px-2 py-0.5 rounded-md"
                style={{
                  backgroundColor: `${exam.color}20`,
                  color: exam.color,
                  border: `1px solid ${exam.color}40`,
                }}
              >
                {getExamDayLabel(exam.day).toUpperCase()}
              </span>
              <span
                className={`text-xs font-mono-stat font-bold px-2 py-0.5 rounded-md ${urgencyColor}`}
              >
                {urgency}
              </span>
            </div>
            <h3 className="text-lg font-outfit font-700 text-white leading-tight break-words">
              {exam.name}
            </h3>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            {onEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(e);
                }}
                className="p-1.5 rounded-lg border border-slate-800 bg-[#111d35] text-slate-400 hover:text-white hover:border-slate-500 transition-colors"
                title="Edit Exam"
              >
                <Edit2 size={13} />
              </button>
            )}
            <ChevronRight
              size={18}
              className="text-blue-400 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200"
            />
          </div>
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-3 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <Clock size={13} className="text-blue-400/60" />
            <span className="font-mono-stat text-sm text-slate-300 break-words">
              <span className="text-white font-semibold">
                {doneHours.toFixed(1)}
              </span>
              <span className="text-slate-500">/{totalHours.toFixed(1)}h</span>
            </span>
          </div>
          <div className="text-sm text-slate-400 break-words">
            <span className="text-white font-semibold">{doneTopics}</span>
            <span className="text-slate-500">/{totalTopics} topics</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-navy-700 rounded-full overflow-hidden bg-[#111d35]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              backgroundColor: exam.color,
              boxShadow: `0 0 8px ${exam.color}80`,
            }}
          />
        </div>
        <div className="flex flex-wrap justify-between gap-1 mt-1.5 min-w-0">
          <span className="text-xs text-slate-600 font-mono-stat break-words">
            {Math.round(progress)}% complete
          </span>
          {totalHours - doneHours > 0 && (
            <span className="text-xs text-slate-600 font-mono-stat break-words">
              {(totalHours - doneHours).toFixed(1)}h left
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
