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
} from "lucide-react";
import type { Exam, Topic, RevisionReminder } from "../types";
import { getExamDayLabel } from "../storage";

interface TopicViewProps {
  exam: Exam;
  onBack: () => void;
  onToggleTopic: (topicId: string, done: boolean) => void;
  onToggleRevision: (topicId: string, revised: boolean) => void;
  onAddTopic: (name: string, hours: number) => void;
  onDeleteTopic: (topicId: string) => void;
  onStartTimer: (topic: Topic) => void;
  onSetReminder: (topic: Topic, days: number) => void;
  reminders: RevisionReminder[];
  onEditExam?: () => void;
}

export function TopicView({
  exam,
  onBack,
  onToggleTopic,
  onToggleRevision,
  onAddTopic,
  onDeleteTopic,
  onStartTimer,
  onSetReminder,
  reminders,
  onEditExam,
}: TopicViewProps) {
  const [addingTopic, setAddingTopic] = useState(false);
  const [newTopicName, setNewTopicName] = useState("");
  const [newTopicHours, setNewTopicHours] = useState("");
  const [reminderTarget, setReminderTarget] = useState<string | null>(null);
  const [justCompleted, setJustCompleted] = useState<string | null>(null);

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

  function handleSetReminder(days: number) {
    const topic = exam.topics.find((t) => t.id === reminderTarget);
    if (!topic) return;
    onSetReminder(topic, days);
    setReminderTarget(null);
  }

  function hasReminder(topicId: string) {
    return reminders.some((r) => r.examId === exam.id && r.topicId === topicId);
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

      {/* Topic list */}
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
                  onClick={() => onToggleRevision(topic.id, !topic.revised)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                    topic.revised
                      ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-300"
                      : "border-slate-600/60 bg-[#111d35] text-slate-400 hover:border-cyan-400/30 hover:text-cyan-300"
                  }`}
                >
                  {topic.revised ? (
                    <CheckCircle2 size={14} className="text-cyan-300" />
                  ) : (
                    <Circle size={14} className="text-slate-500" />
                  )}
                  Revision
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
                {hasReminder(topic.id) && (
                  <span className="mt-2 sm:mt-0 sm:ml-2 inline-flex max-w-full text-xs px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 break-words">
                    revision set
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

            {/* Reminder prompt */}
            {reminderTarget === topic.id && (
              <div className="mt-1 ml-0 sm:ml-8 bg-[#111d35] rounded-xl p-3 border border-amber-500/20 min-w-0">
                <p className="text-xs text-amber-300 mb-2 font-medium">
                  Set a revision reminder?
                </p>
                <div className="flex flex-wrap gap-2">
                  {[1, 3, 7].map((days) => (
                    <button
                      key={days}
                      onClick={() => handleSetReminder(days)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition-colors duration-200"
                    >
                      +{days}d
                    </button>
                  ))}
                  <button
                    onClick={() => setReminderTarget(null)}
                    className="text-xs px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-400 transition-colors duration-200"
                  >
                    Skip
                  </button>
                </div>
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
  );
}
