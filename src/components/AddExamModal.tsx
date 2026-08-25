import { useState } from "react";

interface AddExamModalProps {
  onSave: (name: string, day: string, color: string) => void;
  onClose: () => void;
}

const PRESET_COLORS = [
  "#ef4444", // Red
  "#f59e0b", // Yellow
  "#10b981", // Green
  "#8b5cf6", // Purple
  "#3b82f6", // Blue
  "#ec4899", // Pink
];

export function AddExamModal({ onSave, onClose }: AddExamModalProps) {
  const [name, setName] = useState("");
  const [day, setDay] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[0]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim(), day, color);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm rounded-2xl border border-blue-500/20 bg-[#0d1526] p-6 shadow-2xl text-white">
        <h3 className="text-sm font-bold mb-4 tracking-tight">
          📚 Add New Subject
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[0.65rem] text-slate-400 mb-1.5 uppercase font-semibold tracking-wider">
              Subject Name
            </label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ophthalmology..."
              required
              className="w-full bg-[#111d35] border border-blue-500/20 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
            />
          </div>

          <div>
            <label className="block text-[0.65rem] text-slate-400 mb-1.5 uppercase font-semibold tracking-wider">
              Exam Date (Optional)
            </label>
            <input
              type="date"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="w-full bg-[#111d35] border border-blue-500/20 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500/50"
            />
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
              Add Subject
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-700 bg-transparent text-slate-400 hover:text-white text-xs font-bold transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
