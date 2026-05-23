import { useState, useEffect, useCallback } from "react";
import { Loader2, MessageCircle, Sparkles, Zap } from "lucide-react";
import { ExamCard } from "./components/ExamCard";
import { TopicView } from "./components/TopicView";
import { PomodoroTimer } from "./components/PomodoroTimer";
import { WarRoomStats } from "./components/WarRoomStats";
import { MotivationWidget } from "./components/MotivationWidget";
import { RevisionBanner } from "./components/RevisionBanner";
import {
  loadState,
  saveState,
  touchLastOpened,
  getDueReminders,
  getLastOpenedLabel,
} from "./storage";
import type {
  AppState,
  Topic,
  TimerState,
  RevisionReminder,
  View,
} from "./types";

const WHATSAPP_LINK = "https://wa.me/919812138798";
const OWNER_NAME = "Sania";

function getInitialTimer(
  examId: string,
  topicId: string,
  state: AppState,
): TimerState {
  const exam = state.exams.find((e) => e.id === examId)!;
  const topic = exam.topics.find((t) => t.id === topicId)!;
  return {
    examId,
    topicId,
    topicName: topic.name,
    examName: exam.name,
    examColor: exam.color,
    duration: 25,
    timeLeft: 25 * 60,
    endsAt: null,
    running: false,
    completed: false,
  };
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [prevLastOpened] = useState(() => state.lastOpened);
  const [isBooting, setIsBooting] = useState(true);
  const [pepMessage, setPepMessage] = useState("");
  const [view, setView] = useState<View>(
    state.timerState ? "timer" : "dashboard",
  );
  const [activeExamId, setActiveExamId] = useState<string | null>(
    () => state.timerState?.examId ?? null,
  );
  const [timerState, setTimerState] = useState<TimerState | null>(
    state.timerState,
  );

  useEffect(() => {
    if (!pepMessage) return;

    const clearPep = window.setTimeout(() => setPepMessage(""), 1600);
    return () => window.clearTimeout(clearPep);
  }, [pepMessage]);

  // Touch lastOpened on mount
  useEffect(() => {
    setState((s) => {
      const updated = touchLastOpened(s);
      saveState(updated);
      return updated;
    });
  }, []);

  // Save state on every change
  useEffect(() => {
    saveState(state);
  }, [state]);

  const dueReminders = getDueReminders(state.reminders);

  const updateState = useCallback((updater: (s: AppState) => AppState) => {
    setState((s) => {
      const next = updater(s);
      saveState(next);
      return next;
    });
  }, []);

  useEffect(() => {
    setState((s) => {
      if (s.timerState === timerState) return s;
      const next = { ...s, timerState };
      saveState(next);
      return next;
    });
  }, [timerState]);

  function handleToggleTopic(examId: string, topicId: string, done: boolean) {
    updateState((s) => ({
      ...s,
      exams: s.exams.map((e) =>
        e.id === examId
          ? {
              ...e,
              topics: e.topics.map((t) =>
                t.id === topicId ? { ...t, done } : t,
              ),
            }
          : e,
      ),
    }));
  }

  function handleToggleRevision(
    examId: string,
    topicId: string,
    revised: boolean,
  ) {
    updateState((s) => ({
      ...s,
      exams: s.exams.map((e) =>
        e.id === examId
          ? {
              ...e,
              topics: e.topics.map((t) =>
                t.id === topicId ? { ...t, revised } : t,
              ),
            }
          : e,
      ),
    }));
  }

  function handleAddTopic(examId: string, name: string, hours: number) {
    const id = `${Date.now()}`;
    updateState((s) => ({
      ...s,
      exams: s.exams.map((e) =>
        e.id === examId
          ? { ...e, topics: [...e.topics, { id, name, hours }] }
          : e,
      ),
    }));
  }

  function handleDeleteTopic(examId: string, topicId: string) {
    updateState((s) => ({
      ...s,
      exams: s.exams.map((e) =>
        e.id === examId
          ? { ...e, topics: e.topics.filter((t) => t.id !== topicId) }
          : e,
      ),
      reminders: s.reminders.filter(
        (r) => !(r.examId === examId && r.topicId === topicId),
      ),
    }));
  }

  function handleSetReminder(examId: string, topic: Topic, days: number) {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + days);
    const exam = state.exams.find((e) => e.id === examId)!;
    const reminder: RevisionReminder = {
      examId,
      topicId: topic.id,
      topicName: topic.name,
      examName: exam.name,
      dueDate: dueDate.toISOString(),
    };
    updateState((s) => ({
      ...s,
      reminders: [
        ...s.reminders.filter(
          (r) => !(r.examId === examId && r.topicId === topic.id),
        ),
        reminder,
      ],
    }));
  }

  function handleDismissReminder(reminder: RevisionReminder) {
    updateState((s) => ({
      ...s,
      reminders: s.reminders.filter(
        (r) =>
          !(r.examId === reminder.examId && r.topicId === reminder.topicId),
      ),
    }));
  }

  function handleStartTimer(examId: string, topic: Topic) {
    const nextTimer = getInitialTimer(examId, topic.id, state);
    setActiveExamId(examId);
    setTimerState(nextTimer);
    setView("timer");
  }

  function handleTimerUpdate(updates: Partial<TimerState>) {
    setTimerState((t) => (t ? { ...t, ...updates } : t));
  }

  function handleTimerComplete() {
    setTimerState(null);
    setView("exam");
  }

  const activeExam = state.exams.find((e) => e.id === activeExamId);

  if (isBooting) {
    return <LoadingScreen onContinue={() => setIsBooting(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#080d1a] bg-noise relative">
      {/* Global background glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 40% at 50% -10%, rgba(59,130,246,0.06) 0%, transparent 60%)",
        }}
      />

      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-[#080d1a]/90 backdrop-blur-sm border-b border-blue-500/10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap
              size={18}
              className="text-blue-500"
              style={{ filter: "drop-shadow(0 0 6px rgba(59,130,246,0.8))" }}
            />
            <span className="font-outfit font-bold text-white tracking-tight text-lg">
              GrindMode
            </span>
          </div>
          <div className="text-xs font-mono-stat rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 shadow-[0_0_18px_rgba(59,130,246,0.18)]">
            <span className="text-slate-400">Built for </span>
            <span className="font-semibold text-blue-300">{OWNER_NAME}</span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-2xl mx-auto px-4 py-6 relative z-10">
        {view === "dashboard" && (
          <DashboardView
            state={state}
            dueReminders={dueReminders}
            prevLastOpened={prevLastOpened}
            pepMessage={pepMessage}
            onOpenExam={(id) => {
              setActiveExamId(id);
              setView("exam");
            }}
            onDismissReminder={handleDismissReminder}
            onPepTap={() => setPepMessage("You\'ve got this")}
          />
        )}

        {view === "exam" && activeExam && (
          <TopicView
            exam={activeExam}
            onBack={() => setView("dashboard")}
            onToggleTopic={(topicId, done) =>
              handleToggleTopic(activeExam.id, topicId, done)
            }
            onToggleRevision={(topicId, revised) =>
              handleToggleRevision(activeExam.id, topicId, revised)
            }
            onAddTopic={(name, hours) =>
              handleAddTopic(activeExam.id, name, hours)
            }
            onDeleteTopic={(topicId) =>
              handleDeleteTopic(activeExam.id, topicId)
            }
            onStartTimer={(topic) => handleStartTimer(activeExam.id, topic)}
            onSetReminder={(topic, days) =>
              handleSetReminder(activeExam.id, topic, days)
            }
            reminders={state.reminders}
          />
        )}

        {view === "timer" && timerState && (
          <PomodoroTimer
            timer={timerState}
            onBack={() => setView("exam")}
            onUpdate={handleTimerUpdate}
            onComplete={handleTimerComplete}
          />
        )}
      </main>
    </div>
  );
}

interface LoadingScreenProps {
  onContinue: () => void;
}

function LoadingScreen({ onContinue }: LoadingScreenProps) {
  return (
    <div className="min-h-screen overflow-hidden bg-[#040814] text-white relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.22),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(250,204,21,0.18),_transparent_26%),linear-gradient(135deg,_#040814_0%,_#071225_48%,_#0b1730_100%)]" />

      <div className="absolute inset-0 opacity-50 bg-[linear-gradient(rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:48px_48px]" />

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-[10%] top-[12%] h-28 w-28 rounded-full bg-cyan-400/20 blur-3xl animate-pulse" />
        <div className="absolute right-[12%] top-[18%] h-36 w-36 rounded-full bg-amber-300/18 blur-3xl animate-pulse [animation-delay:700ms]" />
        <div className="absolute bottom-[14%] left-[18%] h-32 w-32 rounded-full bg-sky-500/18 blur-3xl animate-pulse [animation-delay:1200ms]" />
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 sm:px-5 py-10">
        <div className="w-full max-w-sm sm:max-w-md text-center">
          <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-[1.75rem] border border-cyan-300/25 bg-white/7 shadow-[0_0_60px_rgba(34,211,238,0.22)] backdrop-blur-xl">
            <div className="absolute h-20 w-20 rounded-[1.75rem] border border-cyan-200/10 animate-spin [animation-duration:6s]" />
            <Loader2 className="relative h-8 w-8 text-cyan-200 animate-spin [animation-duration:1.8s]" />
          </div>

          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/6 px-4 py-1.5 text-[0.7rem] uppercase tracking-[0.22em] text-cyan-100/80 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-200" />
            <span className="whitespace-normal text-center leading-tight">
              Ready when you are
            </span>
          </div>

          <div className="mt-7 space-y-2 sm:space-y-3 px-1">
            <p className="mx-auto max-w-[12ch] text-[2.45rem] sm:text-5xl font-extrabold tracking-tight leading-[0.95] bg-gradient-to-b from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(125,211,252,0.14)] break-words">
              Hey Saniaaaa.
            </p>
            <p className="mx-auto max-w-[16ch] text-[1.55rem] sm:text-3xl font-semibold tracking-tight leading-tight text-slate-100/95 break-words">
              Pura syllabus ho jaega.
            </p>
            <p className="text-[1.2rem] sm:text-2xl font-medium italic text-amber-200/90 leading-tight">
              LESSSS GOOO.
            </p>
          </div>

          <div className="mt-8 rounded-[1.75rem] border border-white/10 bg-white/6 px-5 py-4 shadow-[0_20px_60px_rgba(2,6,23,0.36)] backdrop-blur-xl">
            <div className="flex items-center gap-3 text-left">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-200">
                <Zap className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">
                  Clean setup. Full focus.
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-300">
                  Everything is set. Just hit the button and start.
                </p>
              </div>
            </div>

            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/8">
              <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-amber-300 shadow-[0_0_16px_rgba(56,189,248,0.35)] animate-pulse" />
            </div>
          </div>

          <button
            type="button"
            onClick={onContinue}
            className="group mt-7 inline-flex w-full max-w-[18rem] items-center justify-center gap-2 rounded-full border border-cyan-200/20 bg-white/10 px-6 py-3 text-sm font-extrabold uppercase tracking-[0.18em] text-white shadow-[0_18px_48px_rgba(2,6,23,0.35)] backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white/14 hover:shadow-[0_22px_60px_rgba(2,6,23,0.42)] active:translate-y-0"
          >
            <span className="whitespace-normal text-center text-[0.82rem] leading-tight">
              Let&apos;s go
            </span>
            <span className="transition-transform duration-200 group-hover:translate-x-1">
              →
            </span>
          </button>

          <p className="mt-6 px-2 text-[0.7rem] uppercase tracking-[0.22em] text-slate-400/80 break-words">
            Tap to begin
          </p>
        </div>
      </div>
    </div>
  );
}

interface DashboardViewProps {
  state: AppState;
  dueReminders: RevisionReminder[];
  prevLastOpened: string;
  pepMessage: string;
  onOpenExam: (id: string) => void;
  onDismissReminder: (r: RevisionReminder) => void;
  onPepTap: () => void;
}

function DashboardView({
  state,
  dueReminders,
  prevLastOpened,
  pepMessage,
  onOpenExam,
  onDismissReminder,
  onPepTap,
}: DashboardViewProps) {
  return (
    <div className="min-w-0">
      {/* Revision banners */}
      <RevisionBanner reminders={dueReminders} onDismiss={onDismissReminder} />

      {/* War room stats */}
      <WarRoomStats exams={state.exams} />

      {/* Motivation widget */}
      <div className="mb-6">
        <MotivationWidget />
      </div>

      {/* Exam cards */}
      <div className="mb-2">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-600 mb-3">
          Your Exams
        </h2>
        <div className="space-y-3">
          {state.exams.map((exam) => (
            <ExamCard
              key={exam.id}
              exam={exam}
              onClick={() => onOpenExam(exam.id)}
            />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-10 pt-6 border-t border-blue-500/10 flex flex-col items-center gap-4 min-w-0">
        {pepMessage && (
          <p className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.12)]">
            {pepMessage}
          </p>
        )}

        <button
          type="button"
          onClick={onPepTap}
          aria-label="Send encouragement"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan-400/25 bg-cyan-400/10 text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.16)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-cyan-400/15 hover:text-cyan-100"
        >
          <Sparkles size={16} />
        </button>

        {/* WhatsApp button */}
        <a
          href={WHATSAPP_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="group w-full rounded-2xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-3 text-center shadow-[0_0_24px_rgba(16,185,129,0.16)] transition-transform duration-200 hover:-translate-y-0.5 hover:border-emerald-300/40 hover:bg-emerald-400/15 sm:w-auto"
        >
          <div className="flex flex-wrap items-center justify-center gap-2 text-emerald-300 transition-colors duration-200 text-sm font-semibold">
            <MessageCircle size={15} />
            <span className="max-w-full break-words">
              Tension overloaded? Or just want to talk?
            </span>
          </div>
          <span className="mt-1 block text-xs text-emerald-200/70 transition-colors duration-200 break-words">
            You know who to call.
          </span>
        </a>

        {/* Last opened */}
        <p className="max-w-full px-3 py-1.5 text-center text-xs text-slate-300 font-mono-stat break-words rounded-full border border-white/8 bg-white/5">
          Last session: {getLastOpenedLabel(prevLastOpened)}
        </p>
      </div>
    </div>
  );
}
