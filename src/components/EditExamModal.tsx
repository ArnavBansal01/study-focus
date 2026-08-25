import { useState } from "react";
import type { Exam } from "../types";

interface EditExamModalProps {
  exam: Exam;
  onSave: (id: string, name: string, day: string, color: string) => void;
  onClose: () => void;
  onDelete?: (id: string) => void;
}

const PRESET_COLORS = [
  "#ef4444", // Pathology Red
  "#f59e0b", // FMT Yellow
  "#10b981", // Micro Green
  "#8b5cf6", // Pharma Purple
  "#3b82f6", // Sky Blue
  "#ec4899", // Pink
];

export function EditExamModal({ exam, onSave, onClose, onDelete }: EditExamModalProps) {
  const [name, setName] = useState(exam.name);
  const [day, setDay] = useState(exam.day);
  const [color, setColor] = useState(exam.color);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(exam.id, name.trim(), day, color);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-blue-500/20 bg-[#0d1526] p-6 shadow-2xl text-white">
        <h3 className="text-sm font-bold mb-4 tracking-tight">
          ✏️ Edit Subject Settings
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[0.65rem] text-slate-400 mb-1.5 uppercase font-semibold tracking-wider">
              Subject Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-[#111d35] border border-blue-500/20 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
            />
          </div>

          <div>
            <label className="block text-[0.65rem] text-slate-400 mb-1.5 uppercase font-semibold tracking-wider">
              Exam Date
            </label>
            <input
              type="date"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="w-full bg-[#111d35] border border-blue-500/20 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
            />
            <p className="text-[0.62rem] text-slate-500 mt-1 leading-snug">
              Select the shifted exam date. Leave blank if unset.
            </p>
          </div>

          <div>
            <label className="block text-[0.65rem] text-slate-400 mb-2 uppercase font-semibold tracking-wider">
              Accent Color
            </label>
            <div className="flex flex-wrap gap-2.5">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full transition-all duration-200 border-2 ${
                    color === c ? "scale-110 border-white shadow-[0_0_12px_rgba(255,255,255,0.4)]" : "border-transparent"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-400 hover:to-cyan-300 text-white text-xs font-bold transition-all duration-200 shadow-[0_0_18px_rgba(59,130,246,0.2)]"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-700 bg-transparent text-slate-400 hover:text-white text-xs font-bold transition-colors"
            >
              Cancel
            </button>
          </div>

          {onDelete && (
            <div className="border-t border-white/5 pt-3.5">
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Delete "${exam.name}"? All topics and reminders in this subject will be permanently deleted.`)) {
                    onDelete(exam.id);
                  }
                }}
                className="w-full py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold transition-all duration-200"
              >
                Delete Subject
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
