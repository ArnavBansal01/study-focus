import { Target, Clock, Zap } from "lucide-react";
import type { Exam } from "../types";
import { getDaysUntilExam, getExamDayLabel } from "../storage";

interface WarRoomStatsProps {
  exams: Exam[];
}

export function WarRoomStats({ exams }: WarRoomStatsProps) {
  const allTopics = exams.flatMap((e) => e.topics);
  const totalTopics = allTopics.length;
  const doneTopics = allTopics.filter((t) => t.done).length;
  const totalHours = allTopics.reduce((s, t) => s + t.hours, 0);
  const doneHours = allTopics
    .filter((t) => t.done)
    .reduce((s, t) => s + t.hours, 0);
  const remainingHours = totalHours - doneHours;

  const nextExam = exams
    .map((e) => ({ ...e, daysLeft: getDaysUntilExam(e.day) }))
    .sort((a, b) => a.daysLeft - b.daysLeft)[0];

  return (
    <div className="relative mb-8">
      {/* Radial glow behind stats */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 80% at 50% 0%, rgba(59,130,246,0.08) 0%, transparent 70%)",
        }}
      />

      {/* Next exam alert */}
      {nextExam && nextExam.daysLeft <= 1 && (
        <div
          className="mb-4 flex flex-wrap items-center gap-3 px-4 py-3 rounded-xl border"
          style={{
            backgroundColor: `${nextExam.color}10`,
            borderColor: `${nextExam.color}40`,
          }}
        >
          <Zap size={16} style={{ color: nextExam.color }} />
          <span
            className="text-sm font-semibold break-words"
            style={{ color: nextExam.color }}
          >
            {nextExam.name} is {nextExam.daysLeft === 0 ? "TODAY" : "TOMORROW"}{" "}
            — {getExamDayLabel(nextExam.day)}
          </span>
          <span className="ml-0 sm:ml-auto text-xs font-mono-stat text-red-400 font-bold animate-pulse">
            URGENT
          </span>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          label="Hours Remaining"
          value={remainingHours.toFixed(1)}
          unit="hrs"
          icon={<Clock size={16} className="text-blue-400" />}
          color="blue"
        />
        <StatCard
          label="Topics Done"
          value={`${doneTopics}/${totalTopics}`}
          unit=""
          icon={<Target size={16} className="text-emerald-400" />}
          color="emerald"
        />
        <StatCard
          label="Next Exam"
          value={nextExam ? nextExam.name : "—"}
          unit={nextExam ? `in ${nextExam.daysLeft}d` : ""}
          icon={<Zap size={16} className="text-amber-400" />}
          color="amber"
          small
        />
      </div>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  color: "blue" | "emerald" | "amber";
  small?: boolean;
}

function StatCard({ label, value, unit, icon, color, small }: StatCardProps) {
  const colorMap = {
    blue: "rgba(59,130,246,0.08)",
    emerald: "rgba(16,185,129,0.08)",
    amber: "rgba(245,158,11,0.08)",
  };
  const borderMap = {
    blue: "rgba(59,130,246,0.2)",
    emerald: "rgba(16,185,129,0.2)",
    amber: "rgba(245,158,11,0.2)",
  };

  return (
    <div
      className="rounded-xl p-4 min-w-0"
      style={{
        backgroundColor: colorMap[color],
        border: `1px solid ${borderMap[color]}`,
      }}
    >
      <div className="flex flex-wrap items-center gap-1.5 mb-2 text-slate-400 min-w-0">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wider break-words">
          {label}
        </span>
      </div>
      <div className="font-mono-stat font-bold leading-none min-w-0">
        <span
          className={`${small ? "text-lg" : "text-2xl"} text-white break-words`}
        >
          {value}
        </span>
        {unit && (
          <span className="block sm:inline text-sm text-slate-500 sm:ml-1 font-normal break-words">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}
