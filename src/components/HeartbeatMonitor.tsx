import { Activity } from "lucide-react";

interface HeartbeatMonitorProps {
  overdueCount: number;
  goalsCompleted: number;
  goalsTotal: number;
}

export function HeartbeatMonitor({ overdueCount, goalsCompleted, goalsTotal }: HeartbeatMonitorProps) {
  let speed = "1.5s";
  let status = "Vitals: Stable (Locked In)";
  let color = "text-emerald-400";
  let glowColor = "rgba(16,185,129,0.3)";

  if (overdueCount > 0) {
    speed = "0.6s";
    status = `Vitals: Tachycardia (${overdueCount} Overdue Revisions!)`;
    color = "text-rose-400";
    glowColor = "rgba(244,63,94,0.4)";
  } else if (goalsCompleted === 0 && goalsTotal > 0) {
    speed = "2.8s";
    status = "Vitals: Bradycardia (Awaiting Action)";
    color = "text-amber-400";
    glowColor = "rgba(245,158,11,0.3)";
  } else if (goalsCompleted === goalsTotal && goalsTotal > 0) {
    speed = "1.1s";
    status = "Vitals: Peak Brain Performance!";
    color = "text-cyan-400";
    glowColor = "rgba(34,211,238,0.4)";
  }

  return (
    <div className="rounded-xl border border-blue-500/10 bg-[#0d1526] p-3.5 flex items-center justify-between gap-4 mb-5 shadow-[0_0_18px_rgba(59,130,246,0.04)]">
      <div className="flex items-center gap-2.5 min-w-0">
        <Activity className={`${color} shrink-0 animate-pulse`} size={16} />
        <div className="min-w-0">
          <span className="text-[0.62rem] uppercase tracking-widest text-slate-500 font-mono-stat block">
            Grind Monitor
          </span>
          <span className={`text-xs font-semibold font-mono-stat truncate block ${color}`}>
            {status}
          </span>
        </div>
      </div>
      <div className="flex-1 max-w-[120px] sm:max-w-[180px] h-8 relative overflow-hidden flex items-center shrink-0">
        <svg viewBox="0 0 100 30" className={`w-full h-full ${color}`} preserveAspectRatio="none">
          <line x1="0" y1="15" x2="100" y2="15" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" strokeDasharray="1 2" />
          <path
            d="M0,15 L35,15 L40,8 L45,22 L50,2 L55,28 L60,15 L100,15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="heartbeat-path"
            style={{
              animation: `heartbeat-anim ${speed} linear infinite`,
              filter: `drop-shadow(0 0 4px ${glowColor})`,
            }}
          />
        </svg>
      </div>
    </div>
  );
}
