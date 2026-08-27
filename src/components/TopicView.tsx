import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Play,
  Trash2,
  Edit2,
  ClipboardList,
  HelpCircle,
  AlertTriangle,
  Calendar,
  X,
  BookOpen,
} from "lucide-react";
import type { Exam, Topic, RevisionReminder } from "../types";
import { getExamDayLabel, getDueReminders, getReminderStatusLabel } from "../storage";

interface TopicViewProps {
  exam: Exam;
  onBack: () => void;
  onToggleTopic: (topicId: string, done: boolean) => void;
  // onToggleRevision kept for API compatibility (not yet wired to UI)
  onToggleRevision?: (topicId: string, revised: boolean) => void;
  onAddTopic: (name: string, hours: number) => void;
  onDeleteTopic: (topicId: string) => void;
  onStartTimer: (topic: Topic) => void;
  reminders: RevisionReminder[];
  onAddReminder: (examId: string, topicId: string, dueDate: string, isDateOnly: boolean) => void;
  onDeleteReminder: (reminderId: string) => void;
  onEditReminder: (reminderId: string, newDueDate: string, isDateOnly: boolean) => void;
  onSnoozeReminder: (reminderId: string, hours?: number, days?: number) => void;
  onEditExam?: () => void;
  onToggleChecklistItem: (itemId: string) => void;
  onAddChecklistItem: (name: string) => void;
  onDeleteChecklistItem: (itemId: string) => void;
  onToggleResetChecklistDaily: (enabled: boolean) => void;
}

export function TopicView({
  exam,
  onBack,
  onToggleTopic,
  onAddTopic,
  onDeleteTopic,
  onStartTimer,
  reminders,
  onAddReminder,
  onDeleteReminder,
  onEditReminder,
  onSnoozeReminder,
  onEditExam,
  onToggleChecklistItem,
  onAddChecklistItem,
  onDeleteChecklistItem,
  onToggleResetChecklistDaily,
}: TopicViewProps) {
  const [addingTopic, setAddingTopic] = useState(false);
  const [newTopicName, setNewTopicName] = useState("");
  const [newTopicHours, setNewTopicHours] = useState("");
  const [reminderTarget, setReminderTarget] = useState<string | null>(null);
  const [justCompleted, setJustCompleted] = useState<string | null>(null);

  const [newChecklistItem, setNewChecklistItem] = useState("");
  const [isAddingChecklistItem, setIsAddingChecklistItem] = useState(false);
  const [showDescription, setShowDescription] = useState(false);

  const [editingReminderId, setEditingReminderId] = useState<string | null>(null);
  const [editDueDate, setEditDueDate] = useState("");
  const [editIsDateOnly, setEditIsDateOnly] = useState(false);

  const [activeTab, setActiveTab] = useState<"topics" | "checklist" | "reminders">("topics");

  const checklist = exam.checklist ?? [];
  const resetChecklistDaily = exam.resetChecklistDaily ?? false;
  const completedChecklistCount = checklist.filter((item) => item.done).length;

  const subjectDueReminders = reminders.filter(
    (r) => r.examId === exam.id && getDueReminders([r]).length > 0
  );

  const subjectReminders = reminders
    .filter((r) => r.examId === exam.id)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  function handleChecklistSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = newChecklistItem.trim();
    if (!name) return;
    onAddChecklistItem(name);
    setNewChecklistItem("");
    setIsAddingChecklistItem(false);
  }

  const totalTopics = exam.topics.length;
  const doneTopics = exam.topics.filter((t) => t.done).length;
  const totalHours = exam.topics.reduce((s, t) => s + t.hours, 0);
  const doneHours = exam.topics
    .filter((t) => t.done)
    .reduce((s, t) => s + t.hours, 0);
  const progress = totalTopics > 0 ? (doneTopics / totalTopics) * 100 : 0;

  const circumference = 2 * Math.PI * 38;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  function handleToggle(topic: Topic) {
    const nextDone = !topic.done;
    onToggleTopic(topic.id, nextDone);
    if (nextDone) {
      setJustCompleted(topic.id);
      setReminderTarget(topic.id);
      setTimeout(() => setJustCompleted(null), 2000);
    } else {
      if (reminderTarget === topic.id) setReminderTarget(null);
    }
  }

  function handleAddTopic() {
    const name = newTopicName.trim();
    const hours = parseFloat(newTopicHours);
    if (!name || isNaN(hours) || hours < 0) return;
    onAddTopic(name, hours);
    setNewTopicName("");
    setNewTopicHours("");
    setAddingTopic(false);
  }

  function getTopicRemindersCount(topicId: string) {
    return reminders.filter((r) => r.examId === exam.id && r.topicId === topicId).length;
  }

  const noteStyle: Record<string, string> = {
    asaan: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    "ho jayega": "bg-blue-500/15 text-blue-400 border-blue-500/30",
    "vast — plan carefully": "bg-red-500/15 text-red-400 border-red-500/30",
  };

  function getNoteStyle(note: string) {
    return (
      noteStyle[note] || "bg-slate-500/15 text-slate-400 border-slate-500/30"
    );
  }

  return (
    <div className="min-w-0">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 mb-6 min-w-0">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors duration-200 text-sm min-w-0"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <span className="text-slate-700">/</span>
        <span
          className="text-sm font-semibold break-words"
          style={{ color: exam.color }}
        >
          {exam.name}
        </span>
      </div>

      {/* Subject due reminders banner */}
      {subjectDueReminders.length > 0 && (
        <div className="mb-6 space-y-2 animate-fade-in">
          {subjectDueReminders.map((r) => {
            const statusLabel = getReminderStatusLabel(r.dueDate, r.isDateOnly);
            return (
              <div
                key={r.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 min-w-0"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <AlertTriangle size={15} className="text-amber-400 flex-shrink-0 mt-0.5 animate-pulse" />
                  <p className="text-sm text-amber-200 min-w-0 break-words font-medium">
                    Revision due for topic <span className="font-semibold text-white">{r.topicName}</span> is <span className="font-semibold text-amber-300">{statusLabel}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0">
                  <button
                    onClick={() => onSnoozeReminder(r.id, 3, undefined)}
                    className="text-[10px] font-bold px-2 py-1 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/35 border border-amber-500/20 transition-all"
                  >
                    Snooze +3h
                  </button>
                  <button
                    onClick={() => onSnoozeReminder(r.id, undefined, 1)}
                    className="text-[10px] font-bold px-2 py-1 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/35 border border-amber-500/20 transition-all"
                  >
                    Snooze +1d
                  </button>
                  <button
                    onClick={() => onDeleteReminder(r.id)}
                    className="text-[11px] font-medium text-slate-400 hover:text-red-400 transition-colors ml-1 px-1"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Exam header card */}
      <div className="bg-[#0d1526] rounded-xl card-border p-4 sm:p-6 mb-6 flex flex-col sm:flex-row items-center gap-5 sm:gap-6 min-w-0">
        {/* Ring */}
        <div className="relative flex-shrink-0">
          <svg width="96" height="96" viewBox="0 0 96 96">
            <circle
              cx="48"
              cy="48"
              r="38"
              fill="none"
              stroke="rgba(59,130,246,0.1)"
              strokeWidth="6"
            />
            <circle
              cx="48"
              cy="48"
              r="38"
              fill="none"
              stroke={exam.color}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="ring-progress transition-all duration-700"
              style={{ filter: `drop-shadow(0 0 6px ${exam.color}80)` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono-stat text-xl font-bold text-white leading-none">
              {Math.round(progress)}%
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex-1 min-w-0 w-full">
          <div className="flex flex-wrap items-center gap-2 mb-1 min-w-0">
            <div
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: exam.color,
                boxShadow: `0 0 6px ${exam.color}`,
              }}
            />
            <h2 className="text-xl font-bold text-white break-words">
              {exam.name}
            </h2>
            <span className="text-slate-500 text-sm break-words">
              — {getExamDayLabel(exam.day)}
            </span>
            {onEditExam && (
              <button
                onClick={onEditExam}
                className="p-1 rounded-lg border border-slate-700 bg-[#111d35] text-slate-400 hover:text-white hover:border-slate-500 transition-colors shrink-0 ml-1.5"
                title="Edit Exam"
              >
                <Edit2 size={12} />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-4 sm:gap-5 mt-3 min-w-0">
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">
                Topics
              </div>
              <div className="font-mono-stat font-bold text-white break-words">
                {doneTopics}
                <span className="text-slate-600">/{totalTopics}</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">
                Hours Done
              </div>
              <div className="font-mono-stat font-bold text-white break-words">
                {doneHours.toFixed(1)}
                <span className="text-slate-600 break-words">
                  /{totalHours.toFixed(1)}h
                </span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">
                Saved
              </div>
              <div className="font-mono-stat font-bold text-emerald-400 break-words">
                {doneHours.toFixed(1)}h
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Premium Tab Navigation */}
      <div className="flex border-b border-slate-800/80 mb-6 gap-2 sm:gap-4 overflow-x-auto scrollbar-none">
        {/* Topics Tab */}
        <button
          onClick={() => setActiveTab("topics")}
          className="flex items-center gap-2 py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold transition-all duration-300 relative border-b-2 outline-none select-none shrink-0"
          style={{
            borderColor: activeTab === "topics" ? exam.color : "transparent",
            color: activeTab === "topics" ? "white" : "#94a3b8",
            textShadow: activeTab === "topics" ? `0 0 8px ${exam.color}50` : "none",
          }}
        >
          <BookOpen size={14} style={{ color: activeTab === "topics" ? exam.color : "#64748b" }} />
          <span>Topics</span>
          <span className="text-[10px] font-mono-stat px-1.5 py-0.5 rounded-full bg-white/5 text-slate-400">
            {totalTopics}
          </span>
          {activeTab === "topics" && (
            <span
              className="absolute bottom-[-2px] left-0 right-0 h-[2px] rounded-full blur-[1px]"
              style={{ backgroundColor: exam.color, boxShadow: `0 0 8px ${exam.color}` }}
            />
          )}
        </button>

        {/* Checklist Tab */}
        <button
          onClick={() => setActiveTab("checklist")}
          className="flex items-center gap-2 py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold transition-all duration-300 relative border-b-2 outline-none select-none shrink-0"
          style={{
            borderColor: activeTab === "checklist" ? exam.color : "transparent",
            color: activeTab === "checklist" ? "white" : "#94a3b8",
            textShadow: activeTab === "checklist" ? `0 0 8px ${exam.color}50` : "none",
          }}
        >
          <ClipboardList size={14} style={{ color: activeTab === "checklist" ? exam.color : "#64748b" }} />
          <span>Checklist</span>
          <span className="text-[10px] font-mono-stat px-1.5 py-0.5 rounded-full bg-white/5 text-slate-400">
            {completedChecklistCount}/{checklist.length}
          </span>
          {activeTab === "checklist" && (
            <span
              className="absolute bottom-[-2px] left-0 right-0 h-[2px] rounded-full blur-[1px]"
              style={{ backgroundColor: exam.color, boxShadow: `0 0 8px ${exam.color}` }}
            />
          )}
        </button>

        {/* Reminders Tab */}
        <button
          onClick={() => setActiveTab("reminders")}
          className="flex items-center gap-2 py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold transition-all duration-300 relative border-b-2 outline-none select-none shrink-0"
          style={{
            borderColor: activeTab === "reminders" ? exam.color : "transparent",
            color: activeTab === "reminders" ? "white" : "#94a3b8",
            textShadow: activeTab === "reminders" ? `0 0 8px ${exam.color}50` : "none",
          }}
        >
          <Calendar size={14} style={{ color: activeTab === "reminders" ? exam.color : "#64748b" }} />
          <span>Reminders</span>
          <span className="text-[10px] font-mono-stat px-1.5 py-0.5 rounded-full bg-white/5 text-slate-400">
            {subjectReminders.length}
          </span>
          {activeTab === "reminders" && (
            <span
              className="absolute bottom-[-2px] left-0 right-0 h-[2px] rounded-full blur-[1px]"
              style={{ backgroundColor: exam.color, boxShadow: `0 0 8px ${exam.color}` }}
            />
          )}
        </button>
      </div>

      {/* Subject Checklist Tab Content */}
      {activeTab === "checklist" && (
        <div
          className="rounded-2xl border bg-[#0d1526] p-4.5 mb-6 shadow-[0_0_18px_rgba(59,130,246,0.04)] transition-all duration-300 animate-fade-in"
          style={{ borderColor: `${exam.color}20` }}
        >
        <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-3.5">
          <div className="flex items-center gap-2">
            <ClipboardList size={16} style={{ color: exam.color }} />
            <span className="text-sm font-bold text-white tracking-tight">
              {exam.name} Daily Checklist
            </span>
          </div>
          <span className="text-xs font-mono-stat text-slate-400 bg-white/5 px-2 py-0.5 rounded-full">
            {completedChecklistCount}/{checklist.length} done
          </span>
        </div>

        {/* Checklist items */}
        <div className="space-y-2 mb-4">
          {checklist.length === 0 ? (
            <p className="text-xs text-slate-500 py-3 text-center">
              No checklist items yet. Add daily habits/tasks for this subject below!
            </p>
          ) : (
            checklist.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border transition-all duration-200 ${
                  item.done
                    ? "bg-navy-950/20 border-white/5 opacity-55"
                    : "bg-[#111d35]/40 border-blue-500/10 hover:border-blue-500/20"
                }`}
                style={!item.done ? { borderColor: `${exam.color}15` } : undefined}
              >
                <button
                  onClick={() => onToggleChecklistItem(item.id)}
                  className="flex items-center gap-2 text-left min-w-0"
                >
                  {item.done ? (
                    <CheckCircle2 size={15} style={{ color: exam.color }} className="shrink-0" />
                  ) : (
                    <Circle
                      size={15}
                      className="text-slate-600 hover:text-blue-400 shrink-0"
                      style={{ color: "var(--hover-color)" } as React.CSSProperties}
                    />
                  )}
                  <span className={`text-xs font-medium break-words ${item.done ? "line-through text-slate-500" : "text-slate-200"}`}>
                    {item.name}
                  </span>
                </button>
                
                <button
                  onClick={() => onDeleteChecklistItem(item.id)}
                  className="text-slate-700 hover:text-red-400/80 transition-colors shrink-0 p-1"
                  title="Delete item"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Add item interface */}
        <div className="mb-4">
          {!isAddingChecklistItem ? (
            <button
              onClick={() => setIsAddingChecklistItem(true)}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-dashed text-xs font-semibold transition-all duration-200"
              style={{
                borderColor: `${exam.color}25`,
                color: exam.color,
                backgroundColor: `${exam.color}05`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = `${exam.color}10`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = `${exam.color}05`;
              }}
            >
              <Plus size={13} />
              <span>Add Subject Habit / Task</span>
            </button>
          ) : (
            <form onSubmit={handleChecklistSubmit} className="flex gap-2">
              <input
                autoFocus
                type="text"
                value={newChecklistItem}
                onChange={(e) => setNewChecklistItem(e.target.value)}
                placeholder="e.g. Draw 1 liver diagram, Revise flashcards..."
                className="flex-1 bg-[#111d35] border rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none"
                style={{ borderColor: `${exam.color}25` }}
              />
              <button
                type="submit"
                className="px-3 text-white text-xs rounded-xl font-bold transition-all duration-200 animate-pulse"
                style={{ backgroundColor: exam.color }}
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAddingChecklistItem(false);
                  setNewChecklistItem("");
                }}
                className="px-2.5 text-slate-500 hover:text-slate-300 text-xs transition-colors"
              >
                Cancel
              </button>
            </form>
          )}
        </div>

        {/* Daily reset option and description */}
        <div className="border-t border-white/5 pt-3 mt-2 flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={resetChecklistDaily}
                onChange={(e) => onToggleResetChecklistDaily(e.target.checked)}
                className="sr-only peer"
              />
              <div className="relative w-8 h-4 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-4 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"
                style={{
                  backgroundColor: resetChecklistDaily ? exam.color : undefined
                }}
              />
              <span className="text-xs font-semibold text-slate-300">
                Reset checklist every day
              </span>
            </label>
            
            <button
              type="button"
              onClick={() => setShowDescription(!showDescription)}
              className="text-slate-500 hover:text-slate-300 transition-colors p-1"
              title="Show description"
            >
              <HelpCircle size={14} />
            </button>
          </div>

          {showDescription && (
            <p className="text-[0.68rem] text-slate-400 bg-white/5 p-2 rounded-lg leading-normal animate-fade-in border border-white/5 mt-1.5">
              <strong>What is this option?</strong> When enabled, all items in this subject-specific checklist will automatically uncheck at the start of each day. Turn this on if these are recurring routines you want to complete daily for this subject (e.g., active recall, drawing diagrams). Otherwise, leave it disabled for single-use checklists.
            </p>
          )}
        </div>
      </div>
    )}

      {/* Topics Tab Content */}
      {activeTab === "topics" && (
        <div className="animate-fade-in">
      <div className="space-y-2 mb-4">
        {exam.topics.length === 0 && (
          <div className="text-center py-12 text-slate-600">
            <p className="text-sm">No topics yet. Add some below.</p>
          </div>
        )}

        {exam.topics.map((topic) => (
          <div key={topic.id}>
            <div
              className={`bg-[#0d1526] rounded-xl card-border p-4 flex flex-col sm:flex-row sm:items-center gap-3 transition-all duration-200 min-w-0 ${
                topic.done && topic.revised
                  ? "opacity-50"
                  : "hover:border-blue-500/30"
              } ${justCompleted === topic.id ? "scale-[1.01]" : ""}`}
            >
              {/* Checkbox */}
              <div className="flex flex-wrap gap-2 flex-shrink-0">
                <button
                  onClick={() => handleToggle(topic)}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-200"
                  style={{
                    backgroundColor: topic.done ? `${exam.color}20` : "#111d35",
                    borderColor: topic.done
                      ? `${exam.color}40`
                      : "rgba(71,85,105,0.6)",
                    color: topic.done ? exam.color : "#94a3b8",
                  }}
                >
                  {topic.done ? (
                    <CheckCircle2 size={14} style={{ color: exam.color }} />
                  ) : (
                    <Circle size={14} className="text-slate-500" />
                  )}
                  Covered
                </button>

                <button
                  onClick={() => setReminderTarget(reminderTarget === topic.id ? null : topic.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                    getTopicRemindersCount(topic.id) > 0
                      ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-300 hover:bg-cyan-400/20"
                      : "border-slate-600/60 bg-[#111d35] text-slate-400 hover:border-cyan-400/30 hover:text-cyan-300"
                  }`}
                >
                  {getTopicRemindersCount(topic.id) > 0 ? (
                    <CheckCircle2 size={14} className="text-cyan-300" />
                  ) : (
                    <Circle size={14} className="text-slate-500" />
                  )}
                  Revision {getTopicRemindersCount(topic.id) > 0 ? `(${getTopicRemindersCount(topic.id)})` : ""}
                </button>
              </div>

              {/* Topic name */}
              <div className="flex-1 min-w-0 w-full sm:w-auto">
                <span
                  className={`text-sm font-medium transition-all duration-200 ${
                    topic.done
                      ? "line-through text-slate-600"
                      : "text-slate-200"
                  }`}
                >
                  {topic.name}
                </span>
                {topic.note && (
                  <span
                    className={`mt-2 sm:mt-0 sm:ml-2 inline-flex max-w-full text-xs px-1.5 py-0.5 rounded-md border break-words ${getNoteStyle(topic.note)}`}
                  >
                    {topic.note}
                  </span>
                )}
                {getTopicRemindersCount(topic.id) > 0 && (
                  <span className="mt-2 sm:mt-0 sm:ml-2 inline-flex max-w-full text-xs px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 break-words">
                    {getTopicRemindersCount(topic.id)} reminder{getTopicRemindersCount(topic.id) !== 1 ? 's' : ''} set
                  </span>
                )}
              </div>

              {/* Hours */}
              <div className="flex items-center gap-1 text-slate-500 sm:mr-2 self-start sm:self-auto shrink-0">
                <Clock size={12} />
                <span className="font-mono-stat text-xs">
                  {topic.hours > 0 ? `${topic.hours}h` : "—"}
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:ml-auto justify-end min-w-0">
                {!topic.done && (
                  <button
                    onClick={() => onStartTimer(topic)}
                    className="group flex-1 sm:flex-none inline-flex items-center justify-center gap-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-500 to-cyan-400 border border-blue-300/30 px-3.5 py-2 rounded-xl transition-all duration-200 shadow-[0_0_18px_rgba(59,130,246,0.28)] hover:shadow-[0_0_24px_rgba(59,130,246,0.42)] hover:-translate-y-0.5 hover:from-blue-400 hover:to-cyan-300 min-w-0"
                  >
                    <Play
                      size={11}
                      className="drop-shadow-[0_0_6px_rgba(255,255,255,0.25)]"
                    />
                    <span className="whitespace-normal break-words">Focus</span>
                  </button>
                )}

                <button
                  onClick={() => onDeleteTopic(topic.id)}
                  className="text-slate-700 hover:text-red-400 transition-colors duration-200"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            {/* Custom Reminders Configurator */}
            {reminderTarget === topic.id && (
              <div
                className="mt-2 ml-0 sm:ml-8 bg-[#111d35]/95 rounded-2xl p-4 border border-amber-500/20 min-w-0 shadow-xl space-y-4 animate-scale-up"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1.5 uppercase tracking-wider">
                    ⏰ Revision Scheduler: {topic.name}
                  </h4>
                  <button
                    onClick={() => setReminderTarget(null)}
                    className="text-slate-400 hover:text-white text-xs font-semibold"
                  >
                    Done
                  </button>
                </div>

                {/* Currently Set Reminders for this Topic */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block mb-1">
                    Scheduled Reminders:
                  </span>
                  {reminders.filter((r) => r.examId === exam.id && r.topicId === topic.id).length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No reminders scheduled for this topic.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {reminders
                        .filter((r) => r.examId === exam.id && r.topicId === topic.id)
                        .map((r) => {
                          const label = getReminderStatusLabel(r.dueDate, r.isDateOnly);
                          return (
                            <div
                              key={r.id}
                              className="inline-flex items-center gap-1.5 text-xs bg-amber-500/10 text-amber-400 border border-amber-500/25 px-2.5 py-1 rounded-lg"
                            >
                              <span>{label}</span>
                              <button
                                onClick={() => onDeleteReminder(r.id)}
                                className="text-amber-700 hover:text-red-400 transition-colors"
                                title="Remove reminder"
                              >
                                <X size={11} />
                              </button>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                {/* Add new reminders form */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/5">
                  {/* Relative Schedule */}
                  <div className="space-y-2 col-span-1">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">
                      Quick Add:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => {
                          const d = new Date();
                          d.setHours(d.getHours() + 3);
                          onAddReminder(exam.id, topic.id, d.toISOString(), false);
                        }}
                        className="text-[10px] font-bold px-2 py-1.5 rounded-lg bg-[#0d1526] hover:bg-[#15233c] text-slate-300 border border-slate-700/50 transition-colors"
                      >
                        +3 hours
                      </button>
                      <button
                        onClick={() => {
                          const d = new Date();
                          d.setDate(d.getDate() + 1);
                          d.setHours(0, 0, 0, 0);
                          onAddReminder(exam.id, topic.id, d.toISOString(), true);
                        }}
                        className="text-[10px] font-bold px-2 py-1.5 rounded-lg bg-[#0d1526] hover:bg-[#15233c] text-slate-300 border border-slate-700/50 transition-colors"
                      >
                        +1 day
                      </button>
                      <button
                        onClick={() => {
                          const d = new Date();
                          d.setDate(d.getDate() + 3);
                          d.setHours(0, 0, 0, 0);
                          onAddReminder(exam.id, topic.id, d.toISOString(), true);
                        }}
                        className="text-[10px] font-bold px-2 py-1.5 rounded-lg bg-[#0d1526] hover:bg-[#15233c] text-slate-300 border border-slate-700/50 transition-colors"
                      >
                        +3 days
                      </button>
                      <button
                        onClick={() => {
                          const d = new Date();
                          d.setDate(d.getDate() + 7);
                          d.setHours(0, 0, 0, 0);
                          onAddReminder(exam.id, topic.id, d.toISOString(), true);
                        }}
                        className="text-[10px] font-bold px-2 py-1.5 rounded-lg bg-[#0d1526] hover:bg-[#15233c] text-slate-300 border border-slate-700/50 transition-colors"
                      >
                        +7 days
                      </button>
                    </div>

                    <div className="pt-1.5">
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block mb-1">
                        Custom Relative:
                      </span>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          id={`custom-val-${topic.id}`}
                          placeholder="e.g. 5"
                          min="1"
                          className="w-16 bg-[#0d1526] border border-slate-700/50 rounded-lg px-2 py-1 text-xs text-white placeholder-slate-700 focus:outline-none"
                        />
                        <select
                          id={`custom-unit-${topic.id}`}
                          className="bg-[#0d1526] border border-slate-700/50 rounded-lg px-2 py-1 text-xs text-slate-300 focus:outline-none"
                        >
                          <option value="hours">Hours</option>
                          <option value="days">Days</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            const valEl = document.getElementById(`custom-val-${topic.id}`) as HTMLInputElement;
                            const unitEl = document.getElementById(`custom-unit-${topic.id}`) as HTMLSelectElement;
                            const val = parseInt(valEl?.value || "");
                            if (isNaN(val) || val <= 0) return;
                            const d = new Date();
                            if (unitEl?.value === "hours") {
                              d.setHours(d.getHours() + val);
                              onAddReminder(exam.id, topic.id, d.toISOString(), false);
                            } else {
                              d.setDate(d.getDate() + val);
                              d.setHours(0, 0, 0, 0);
                              onAddReminder(exam.id, topic.id, d.toISOString(), true);
                            }
                            valEl.value = "";
                          }}
                          className="text-[10px] font-bold px-3 py-1 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20 transition-all shrink-0"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Dates Selection */}
                  <div className="space-y-2 col-span-1">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">
                      Specific Calendar Date:
                    </span>
                    <div className="space-y-2">
                      <div className="flex gap-2 items-center">
                        <input
                          type="date"
                          id={`cal-date-${topic.id}`}
                          className="flex-1 bg-[#0d1526] border border-slate-700/50 rounded-lg px-2.5 py-1 text-xs text-slate-300 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const dateEl = document.getElementById(`cal-date-${topic.id}`) as HTMLInputElement;
                            if (!dateEl?.value) return;
                            const d = new Date(`${dateEl.value}T00:00:00`);
                            onAddReminder(exam.id, topic.id, d.toISOString(), true);
                            dateEl.value = "";
                          }}
                          className="text-[10px] font-bold px-3 py-1 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20 transition-all"
                        >
                          Add Date
                        </button>
                      </div>

                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block pt-1">
                        Specific Date & Time:
                      </span>
                      <div className="flex gap-2 items-center">
                        <input
                          type="datetime-local"
                          id={`cal-datetime-${topic.id}`}
                          className="flex-1 bg-[#0d1526] border border-slate-700/50 rounded-lg px-2.5 py-1 text-xs text-slate-300 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const dtEl = document.getElementById(`cal-datetime-${topic.id}`) as HTMLInputElement;
                            if (!dtEl?.value) return;
                            const d = new Date(dtEl.value);
                            onAddReminder(exam.id, topic.id, d.toISOString(), false);
                            dtEl.value = "";
                          }}
                          className="text-[10px] font-bold px-3 py-1 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20 transition-all"
                        >
                          Add Time
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-slate-500 italic mt-2 leading-relaxed border-t border-white/5 pt-2">
                  * Select and add multiple dates/times if you want to revise this topic multiple times. Overdue reminders show on your dashboard.
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add topic */}
      {!addingTopic ? (
        <button
          onClick={() => setAddingTopic(true)}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-cyan-300/20 bg-cyan-400/10 text-cyan-200 shadow-[0_0_22px_rgba(34,211,238,0.16)] hover:-translate-y-0.5 hover:bg-cyan-400/15 hover:text-cyan-100 hover:border-cyan-300/35 transition-all duration-200 text-sm font-semibold"
        >
          <Plus size={15} />
          <span>Add Topic</span>
        </button>
      ) : (
        <div className="bg-[#0d1526] rounded-xl card-border p-4 min-w-0">
          <div className="flex flex-col sm:flex-row gap-3 mb-3 min-w-0">
            <input
              autoFocus
              type="text"
              value={newTopicName}
              onChange={(e) => setNewTopicName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddTopic()}
              placeholder="Topic name..."
              className="w-full flex-1 min-w-0 bg-[#111d35] border border-blue-500/20 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
            />
            <input
              type="number"
              value={newTopicHours}
              onChange={(e) => setNewTopicHours(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddTopic()}
              placeholder="hrs"
              className="w-full sm:w-20 bg-[#111d35] border border-blue-500/20 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 font-mono-stat"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleAddTopic}
              className="flex-1 sm:flex-none px-4 py-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white text-sm rounded-lg transition-all duration-200 font-semibold shadow-[0_0_18px_rgba(59,130,246,0.24)]"
            >
              Add
            </button>
            <button
              onClick={() => {
                setAddingTopic(false);
                setNewTopicName("");
                setNewTopicHours("");
              }}
              className="flex-1 sm:flex-none px-4 py-2 text-slate-500 hover:text-slate-300 text-sm rounded-lg transition-colors duration-200"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      </div>
    )}

      {/* Subject Active Reminders Tab Content */}
      {activeTab === "reminders" && (
        <div className="animate-fade-in pb-4">
          <div className="flex items-center gap-2 mb-4">
            <Calendar size={16} className="text-amber-400" />
            <h3 className="text-sm font-bold text-slate-200 tracking-tight">
              Revision Reminders Set
            </h3>
            <span className="text-xs font-mono-stat text-slate-500 bg-white/5 px-2 py-0.5 rounded-full ml-1">
              {subjectReminders.length} scheduled
            </span>
          </div>

        {subjectReminders.length === 0 ? (
          <p className="text-xs text-slate-500 italic py-2">
            No active revision reminders scheduled for this subject.
          </p>
        ) : (
          <div className="space-y-2">
            {subjectReminders.map((r) => {
              const statusLabel = getReminderStatusLabel(r.dueDate, r.isDateOnly);
              const isEditing = editingReminderId === r.id;

              return (
                <div
                  key={r.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-slate-800 bg-[#0d1526]/40 hover:border-slate-700/50 transition-all duration-200"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white break-words mb-0.5">
                      {r.topicName}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      <span
                        className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400/80"
                        title="Reminder Status"
                      />
                      <span>{statusLabel}</span>
                      <span className="text-slate-600">•</span>
                      <span>{new Date(r.dueDate).toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Actions / Editing */}
                  <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
                    {isEditing ? (
                      <div className="flex flex-wrap gap-2 items-center bg-[#111d35] p-2 rounded-lg border border-slate-700/50">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">
                            Edit Due Date/Time:
                          </label>
                          <input
                            type={editIsDateOnly ? "date" : "datetime-local"}
                            value={editDueDate}
                            onChange={(e) => setEditDueDate(e.target.value)}
                            className="bg-[#0d1526] border border-slate-700/50 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
                          />
                          <label className="flex items-center gap-1 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={editIsDateOnly}
                              onChange={(e) => {
                                setEditIsDateOnly(e.target.checked);
                                if (e.target.checked) {
                                  setEditDueDate(editDueDate.split('T')[0] || "");
                                } else {
                                  setEditDueDate(editDueDate ? `${editDueDate}T12:00` : "");
                                }
                              }}
                              className="w-3 h-3 accent-blue-500"
                            />
                            <span className="text-[9px] text-slate-400">All Day (Midnight)</span>
                          </label>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (!editDueDate) return;
                              const d = editIsDateOnly
                                ? new Date(`${editDueDate}T00:00:00`)
                                : new Date(editDueDate);
                              onEditReminder(r.id, d.toISOString(), editIsDateOnly);
                              setEditingReminderId(null);
                            }}
                            className="text-[10px] font-bold px-2 py-1.5 rounded bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingReminderId(null)}
                            className="text-[10px] font-bold px-2 py-1.5 rounded bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setEditingReminderId(r.id);
                            setEditIsDateOnly(r.isDateOnly ?? false);
                            if (r.isDateOnly) {
                              setEditDueDate(new Date(r.dueDate).toISOString().split('T')[0]);
                            } else {
                              const date = new Date(r.dueDate);
                              const pad = (n: number) => n.toString().padStart(2, '0');
                              setEditDueDate(
                                `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
                                  date.getDate(),
                                )}T${pad(date.getHours())}:${pad(date.getMinutes())}`,
                              );
                            }
                          }}
                          className="text-[11px] font-bold text-slate-400 hover:text-white transition-colors border border-slate-700/50 bg-[#111d35] px-2 py-1 rounded-lg"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => onDeleteReminder(r.id)}
                          className="text-[11px] font-bold text-red-500/80 hover:text-red-400 transition-colors border border-red-500/20 bg-red-500/5 px-2 py-1 rounded-lg"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        </div>
      )}
    </div>
  );
}
