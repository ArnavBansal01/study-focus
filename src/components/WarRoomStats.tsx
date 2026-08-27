import { Target, Clock, Zap } from "lucide-react";
import type { Exam } from "../types";
import { getDaysUntilExam } from "../storage";

interface WarRoomStatsProps {
  exams: Exam[];
}

export function WarRoomStats({ exams }: WarRoomStatsProps) {
  const allTopics = exams.flatMap((e) => e.topics);
  const totalTopics = allTopics.length;
  const doneTopics = allTopics.filter((t) => t.done).length;
  const totalHours = allTopics.reduce((s, t) => s + t.hours, 0);
  const doneHours = allTopics.filter((t) => t.done).reduce((s, t) => s + t.hours, 0);
  const remainingHours = totalHours - doneHours;

  const nextExam = exams
    .filter((e) => e.day)
    .map((e) => ({ ...e, daysLeft: getDaysUntilExam(e.day) }))
    .filter((e) => e.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft)[0];

  const overallProgress = totalTopics > 0 ? (doneTopics / totalTopics) * 100 : 0;

  return (
    <div className="mb-7">
      {/* Three stat pills in a horizontal strip */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-3">
        <StatTile
          icon={<Clock size={14} className="text-indigo-400" />}
          label="Hrs Left"
          value={remainingHours.toFixed(1)}
          unit="h"
          color="indigo"
        />
        <StatTile
          icon={<Target size={14} className="text-violet-400" />}
          label="Topics"
          value={`${doneTopics}/${totalTopics}`}
          unit=""
          color="violet"
        />
        <StatTile
          icon={<Zap size={14} className="text-amber-400" />}
          label="Next Exam"
          value={nextExam ? `${nextExam.daysLeft}d` : "—"}
          unit={nextExam ? nextExam.name.split(" ")[0] : ""}
          color="amber"
        />
      </div>

      {/* Overall progress bar */}
      <div className="rounded-xl bg-[#0f1228] border border-[rgba(129,140,248,0.10)] px-4 py-3 flex items-center gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[0.65rem] font-bold uppercase tracking-widest text-slate-500">
              Overall Progress
            </span>
            <span className="text-xs font-mono-stat font-bold text-indigo-400">
              {Math.round(overallProgress)}%
            </span>
          </div>
          <div className="h-1.5 bg-[#1a1f3a] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${overallProgress}%`,
                background: "linear-gradient(90deg, #818cf8, #a78bfa)",
                boxShadow: "0 0 10px rgba(129,140,248,0.5)",
              }}
            />
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-xs font-mono-stat font-bold text-white">
            {doneHours.toFixed(1)}
            <span className="text-slate-600 font-normal">/{totalHours.toFixed(1)}h</span>
          </div>
          <div className="text-[0.6rem] text-slate-600 uppercase tracking-wider mt-0.5">done</div>
        </div>
      </div>
    </div>
  );
}

interface StatTileProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  color: "indigo" | "violet" | "amber";
}

function StatTile({ icon, label, value, unit, color }: StatTileProps) {
  const colorStyles = {
    indigo: {
      bg: "rgba(99,102,241,0.07)",
      border: "rgba(99,102,241,0.18)",
    },
    violet: {
      bg: "rgba(139,92,246,0.07)",
      border: "rgba(139,92,246,0.18)",
    },
    amber: {
      bg: "rgba(251,191,36,0.06)",
      border: "rgba(251,191,36,0.16)",
    },
  };

  return (
    <div
      className="rounded-xl p-3 flex flex-col gap-1.5"
      style={{
        backgroundColor: colorStyles[color].bg,
        border: `1px solid ${colorStyles[color].border}`,
      }}
    >
      <div className="flex items-center gap-1.5 text-slate-500">
        {icon}
        <span className="text-[0.6rem] font-bold uppercase tracking-wider">{label}</span>
      </div>
      <div className="font-mono-stat font-bold text-white text-lg leading-none">{value}</div>
      {unit && (
        <div className="text-[0.6rem] text-slate-500 font-medium truncate">{unit}</div>
      )}
    </div>
  );
}
