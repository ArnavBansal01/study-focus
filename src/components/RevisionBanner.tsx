import { AlertTriangle, X } from "lucide-react";
import type { RevisionReminder } from "../types";
import { getOverdueDays } from "../storage";

interface RevisionBannerProps {
  reminders: RevisionReminder[];
  onDismiss: (reminder: RevisionReminder) => void;
}

export function RevisionBanner({ reminders, onDismiss }: RevisionBannerProps) {
  if (reminders.length === 0) return null;

  return (
    <div className="mb-6 space-y-2">
      {reminders.map((r) => {
        const overdue = getOverdueDays(r.dueDate);
        return (
          <div
            key={`${r.examId}-${r.topicId}`}
            className="flex flex-wrap items-start gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 min-w-0"
          >
            <AlertTriangle size={15} className="text-amber-400 flex-shrink-0" />
            <p className="text-sm text-amber-200 flex-1 min-w-0 break-words">
              <span className="font-semibold break-words">
                {r.examName} — {r.topicName}
              </span>{" "}
              revision{" "}
              {overdue === 0
                ? "due today"
                : `overdue by ${overdue} day${overdue !== 1 ? "s" : ""}`}
            </p>
            <button
              onClick={() => onDismiss(r)}
              className="text-amber-600 hover:text-amber-300 transition-colors flex-shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
