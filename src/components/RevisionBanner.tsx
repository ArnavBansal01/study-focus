import { useState } from "react";
import { AlertTriangle, X, Clock } from "lucide-react";
import type { RevisionReminder } from "../types";
import { getReminderStatusLabel } from "../storage";

interface RevisionBannerProps {
  reminders: RevisionReminder[];
  onDismiss: (id: string) => void;
  onSnooze: (id: string, hours?: number, days?: number) => void;
}

export function RevisionBanner({ reminders, onDismiss, onSnooze }: RevisionBannerProps) {
  const [snoozingId, setSnoozingId] = useState<string | null>(null);

  if (reminders.length === 0) return null;

  return (
    <div className="mb-6 space-y-2 animate-fade-in">
      {reminders.map((r) => {
        const statusLabel = getReminderStatusLabel(r.dueDate, r.isDateOnly);
        const isSnoozingThis = snoozingId === r.id;

        return (
          <div
            key={r.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 min-w-0 shadow-[0_0_15px_rgba(245,158,11,0.05)] transition-all duration-200"
          >
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <AlertTriangle size={15} className="text-amber-400 flex-shrink-0 mt-0.5 animate-pulse" />
              <div className="text-sm text-amber-200 min-w-0 break-words">
                <span className="font-semibold break-words">
                  {r.examName} — {r.topicName}
                </span>{" "}
                revision is <span className="font-bold text-amber-300">{statusLabel}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0">
              {isSnoozingThis ? (
                <div className="flex items-center gap-1.5 animate-scale-up">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mr-1 select-none">
                    Snooze:
                  </span>
                  <button
                    onClick={() => {
                      onSnooze(r.id, 3, undefined);
                      setSnoozingId(null);
                    }}
                    className="text-[10px] font-bold px-2 py-1 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/35 border border-amber-500/20 transition-all"
                  >
                    +3h
                  </button>
                  <button
                    onClick={() => {
                      onSnooze(r.id, 12, undefined);
                      setSnoozingId(null);
                    }}
                    className="text-[10px] font-bold px-2 py-1 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/35 border border-amber-500/20 transition-all"
                  >
                    +12h
                  </button>
                  <button
                    onClick={() => {
                      onSnooze(r.id, undefined, 1);
                      setSnoozingId(null);
                    }}
                    className="text-[10px] font-bold px-2 py-1 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/35 border border-amber-500/20 transition-all"
                  >
                    +1d
                  </button>
                  <button
                    onClick={() => setSnoozingId(null)}
                    className="text-[10px] font-medium text-slate-400 hover:text-slate-200 transition-colors ml-1"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setSnoozingId(r.id)}
                    className="flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 border border-amber-500/20 transition-all"
                    title="Snooze reminder"
                  >
                    <Clock size={11} />
                    Snooze
                  </button>
                  <button
                    onClick={() => onDismiss(r.id)}
                    className="flex items-center justify-center p-1 rounded-lg hover:bg-white/5 text-amber-600 hover:text-red-400 transition-colors"
                    title="Dismiss reminder permanently"
                  >
                    <X size={14} />
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
