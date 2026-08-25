import { Sparkles, CheckCircle2 } from "lucide-react";

interface PrescriptionWidgetProps {
  completed: boolean;
  onComplete: () => void;
}

export function PrescriptionWidget({ completed, onComplete }: PrescriptionWidgetProps) {
  const todayLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="relative mb-6 rounded-2xl overflow-hidden border border-amber-500/10 shadow-[0_4px_24px_rgba(245,158,11,0.03)]">
      {/* Clinically Styled Prescription Pad */}
      <div className="bg-[#fafaf7] text-slate-800 p-4 sm:p-5 rounded-2xl relative shadow-md font-mono-stat select-none border-b-4 border-amber-400">
        
        {/* Prescription header */}
        <div className="border-b-2 border-slate-700/20 pb-3 mb-3 flex items-start justify-between">
          <div className="min-w-0">
            <h4 className="text-sm font-extrabold text-blue-900 tracking-tight uppercase">
              🩺 DR. ARNAV'S GRIND CLINIC
            </h4>
            <p className="text-[0.62rem] text-slate-500 mt-0.5 leading-none">
              Specialty: Medical Exam Survival & Roastology
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 text-blue-700 font-bold text-sm">
              ℞
            </div>
          </div>
        </div>

        {/* Info row */}
        <div className="grid grid-cols-2 gap-2 text-[0.65rem] border-b border-slate-700/10 pb-2 mb-3.5 text-slate-600">
          <div>
            <span className="font-bold text-blue-900">PATIENT:</span> Sania
          </div>
          <div className="text-right">
            <span className="font-bold text-blue-900">DATE:</span> {todayLabel.split(",")[1]}
          </div>
        </div>

        {/* RX Script */}
        <div className="mb-4">
          <span className="text-lg font-bold text-blue-900 block mb-1">℞</span>
          <div className="pl-4 border-l-2 border-amber-400 py-1">
            <p className="text-xs font-bold text-slate-800 leading-snug">
              Focus session (25m minimum duration)
            </p>
            <p className="text-[0.65rem] text-slate-500 mt-1 leading-relaxed italic">
              Sig: Take 1 dose immediately. Focus on Pharmacology, Pathology, or Microbiology. Refills: Unlimited.
            </p>
          </div>
        </div>

        {/* Warning label */}
        <div className="text-[0.58rem] bg-amber-500/10 border border-amber-500/20 text-amber-900 p-2 rounded-lg mb-4 flex gap-1.5 items-center">
          <span className="shrink-0 font-bold uppercase">⚠️ Warning:</span>
          <span>Side effects include extreme brain power, high grades, and uncontrollable chips cravings.</span>
        </div>

        {/* Footer/Claim Button */}
        <div className="flex items-center justify-between border-t border-slate-700/10 pt-3">
          <span className="text-[0.58rem] text-slate-400 font-bold uppercase">
            Signature: Dr. Arnav Bansal
          </span>

          {completed ? (
            <div className="flex items-center gap-1 text-emerald-600 font-bold text-xs bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-300">
              <CheckCircle2 size={13} />
              <span>DOSE TAKEN!</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onComplete}
              className="flex items-center gap-1 text-xs font-extrabold uppercase px-3.5 py-1.5 bg-blue-900 text-white rounded-lg hover:bg-blue-950 transition-colors shadow-sm"
            >
              <Sparkles size={11} />
              <span>Claim Dose</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
