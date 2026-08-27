import { useState, useEffect, useCallback } from "react";
import { Routes, Route, Navigate, useNavigate, useParams, useLocation } from "react-router-dom";
import { Loader2, MessageCircle, Sparkles, Zap, Plus } from "lucide-react";
import { ExamCard } from "./components/ExamCard";
import { TopicView } from "./components/TopicView";
import { PomodoroTimer } from "./components/PomodoroTimer";
import { WarRoomStats } from "./components/WarRoomStats";
import { MotivationWidget } from "./components/MotivationWidget";
import { RevisionBanner } from "./components/RevisionBanner";
import { DailyGoalsWidget } from "./components/DailyGoalsWidget";
import { EditExamModal } from "./components/EditExamModal";
import { AddExamModal } from "./components/AddExamModal";
import { SparkleShower } from "./components/SparkleShower";
import {
  loadState,
  saveState,
  touchLastOpened,
  getDueReminders,
  getLastOpenedLabel,
  shuffleIndices,
} from "./storage";
import { MOTIVATION_LINES } from "./data";
import type {
  AppState,
  TimerState,
  RevisionReminder,
} from "./types";



const WHATSAPP_MESSAGE = "YOO What is up !!";
const WHATSAPP_LINK = `https://wa.me/919812138798?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
const OWNER_NAME = "Sania";

function buildFreshTimer(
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
  const [timerState, setTimerState] = useState<TimerState | null>(
    state.timerState,
  );
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [showAddExamModal, setShowAddExamModal] = useState(false);
  const [showStressedModal, setShowStressedModal] = useState(false);
  const [showSleepyModal, setShowSleepyModal] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);
  const [sparkleKey, setSparkleKey] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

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

  function handleAddReminder(
    examId: string,
    topicId: string,
    dueDate: string,
    isDateOnly: boolean
  ) {
    const exam = state.exams.find((e) => e.id === examId)!;
    const topic = exam.topics.find((t) => t.id === topicId)!;
    const reminder: RevisionReminder = {
      id: `rem-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      examId,
      topicId,
      topicName: topic.name,
      examName: exam.name,
      dueDate,
      isDateOnly,
    };
    updateState((s) => ({
      ...s,
      reminders: [...(s.reminders ?? []), reminder],
    }));
  }

  function handleDeleteReminder(reminderId: string) {
    updateState((s) => ({
      ...s,
      reminders: (s.reminders ?? []).filter((r) => r.id !== reminderId),
    }));
  }

  function handleEditReminder(
    reminderId: string,
    newDueDate: string,
    isDateOnly: boolean
  ) {
    updateState((s) => ({
      ...s,
      reminders: (s.reminders ?? []).map((r) =>
        r.id === reminderId ? { ...r, dueDate: newDueDate, isDateOnly } : r
      ),
    }));
  }

  function handleSnoozeReminder(
    reminderId: string,
    snoozeHours?: number,
    snoozeDays?: number
  ) {
    updateState((s) => ({
      ...s,
      reminders: (s.reminders ?? []).map((r) => {
        if (r.id !== reminderId) return r;
        const newDate = new Date(r.dueDate);
        let isDateOnly = r.isDateOnly;

        if (snoozeHours) {
          newDate.setHours(newDate.getHours() + snoozeHours);
          isDateOnly = false;
        } else if (snoozeDays) {
          newDate.setDate(newDate.getDate() + snoozeDays);
        }

        return { ...r, dueDate: newDate.toISOString(), isDateOnly };
      }),
    }));
  }

  function handleEditExam(examId: string, name: string, day: string, color: string) {
    updateState((s) => ({
      ...s,
      exams: s.exams.map((e) =>
        e.id === examId ? { ...e, name, day, color } : e
      ),
    }));
    setEditingExamId(null);
  }

  function handleAddExam(name: string, day: string, color: string) {
    const id = `exam-${Date.now()}`;
    updateState((s) => ({
      ...s,
      exams: [
        ...s.exams,
        {
          id,
          name,
          day,
          color,
          topics: [],
          checklist: [],
          resetChecklistDaily: false,
        },
      ],
    }));
    setShowAddExamModal(false);
  }

  function handleDeleteExam(examId: string) {
    updateState((s) => ({
      ...s,
      exams: s.exams.filter((e) => e.id !== examId),
      reminders: s.reminders.filter((r) => r.examId !== examId),
    }));
    setEditingExamId(null);
    navigate("/", { replace: true });
  }

  const handleRotateQuote = useCallback(() => {
    updateState((s) => {
      let queue = [...(s.quoteIndexQueue ?? [])];
      if (queue.length === 0) {
        queue = shuffleIndices(MOTIVATION_LINES.length);
      }
      const nextIdx = queue.pop() ?? 0;
      return {
        ...s,
        quoteIndexQueue: queue,
        currentQuoteIndex: nextIdx,
      };
    });
  }, []);

  // Show a fresh quote whenever the dashboard is opened, including after a reload.
  // The stored queue still prevents repeats until every quote has been shown.
  const isDashboard = location.pathname === "/";
  useEffect(() => {
    if (isDashboard) {
      handleRotateQuote();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDashboard]);

  function handleToggleDailyGoal(id: string) {
    updateState((s) => ({
      ...s,
      dailyGoals: (s.dailyGoals ?? []).map((g) =>
        g.id === id ? { ...g, done: !g.done } : g
      ),
    }));
  }

  function handleAddDailyGoal(name: string) {
    const id = `g-${Date.now()}`;
    updateState((s) => ({
      ...s,
      dailyGoals: [...(s.dailyGoals ?? []), { id, name, done: false }],
    }));
  }

  function handleDeleteDailyGoal(id: string) {
    updateState((s) => ({
      ...s,
      dailyGoals: (s.dailyGoals ?? []).filter((g) => g.id !== id),
    }));
  }

  function handleToggleChecklistItem(examId: string, itemId: string) {
    updateState((s) => ({
      ...s,
      exams: s.exams.map((e) =>
        e.id === examId
          ? {
              ...e,
              checklist: (e.checklist ?? []).map((item) =>
                item.id === itemId ? { ...item, done: !item.done } : item
              ),
            }
          : e
      ),
    }));
  }

  function handleAddChecklistItem(examId: string, name: string) {
    const id = `ci-${Date.now()}`;
    updateState((s) => ({
      ...s,
      exams: s.exams.map((e) =>
        e.id === examId
          ? {
              ...e,
              checklist: [...(e.checklist ?? []), { id, name, done: false }],
            }
          : e
      ),
    }));
  }

  function handleDeleteChecklistItem(examId: string, itemId: string) {
    updateState((s) => ({
      ...s,
      exams: s.exams.map((e) =>
        e.id === examId
          ? {
              ...e,
              checklist: (e.checklist ?? []).filter((item) => item.id !== itemId),
            }
          : e
      ),
    }));
  }

  function handleToggleResetChecklistDaily(examId: string, enabled: boolean) {
    updateState((s) => ({
      ...s,
      exams: s.exams.map((e) =>
        e.id === examId ? { ...e, resetChecklistDaily: enabled } : e
      ),
    }));
  }

  function handleMoodChange(mood: string) {
    updateState((s) => ({
      ...s,
      currentMood: mood,
    }));

    // If stressed or sleepy, show custom popups! Otherwise (confident or chips), show confetti!
    if (mood === "stressed") {
      setShowStressedModal(true);
    } else if (mood === "sleepy") {
      setShowSleepyModal(true);
    } else {
      setShowSparkles(true);
      setSparkleKey((prev) => prev + 1); // Forces remount of SparkleShower to restart confetti immediately
    }
  }

  // Save state on every change
  function handleTimerUpdate(updates: Partial<TimerState>) {
    setTimerState((t) => (t ? { ...t, ...updates } : t));
  }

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
        <Routes>
          <Route
            path="/"
            element={
              <DashboardView
                state={state}
                dueReminders={dueReminders}
                prevLastOpened={prevLastOpened}
                pepMessage={pepMessage}
                onOpenExam={(id) => navigate(`/subject/${id}`)}
                onDismissReminder={handleDeleteReminder}
                onSnoozeReminder={handleSnoozeReminder}
                onPepTap={() => setPepMessage("You've got this")}
                onMoodChange={handleMoodChange}
                onToggleDailyGoal={handleToggleDailyGoal}
                onAddDailyGoal={handleAddDailyGoal}
                onDeleteDailyGoal={handleDeleteDailyGoal}
                onEditExamCard={(id) => setEditingExamId(id)}
                onAddExamClick={() => setShowAddExamModal(true)}
                onRotateQuote={handleRotateQuote}
              />
            }
          />
          <Route
            path="/subject/:examId"
            element={
              <SubjectPage
                state={state}
                timerState={timerState}
                setTimerState={setTimerState}
                onToggleTopic={handleToggleTopic}
                onToggleRevision={handleToggleRevision}
                onAddTopic={handleAddTopic}
                onDeleteTopic={handleDeleteTopic}
                onAddReminder={handleAddReminder}
                onDeleteReminder={handleDeleteReminder}
                onEditReminder={handleEditReminder}
                onSnoozeReminder={handleSnoozeReminder}
                onEditExam={(id) => setEditingExamId(id)}
                onToggleChecklistItem={handleToggleChecklistItem}
                onAddChecklistItem={handleAddChecklistItem}
                onDeleteChecklistItem={handleDeleteChecklistItem}
                onToggleResetChecklistDaily={handleToggleResetChecklistDaily}
              />
            }
          />
          <Route
            path="/subject/:examId/timer/:topicId"
            element={
              <TimerPage
                state={state}
                timerState={timerState}
                setTimerState={setTimerState}
                onTimerUpdate={handleTimerUpdate}
                onTimerComplete={() => {
                  updateState((s) => ({ ...s, completedDailyMission: true }));
                  setTimerState(null);
                }}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {editingExamId && state.exams.find((e) => e.id === editingExamId) && (
        <EditExamModal
          exam={state.exams.find((e) => e.id === editingExamId)!}
          onSave={handleEditExam}
          onClose={() => setEditingExamId(null)}
          onDelete={handleDeleteExam}
        />
      )}

      {showAddExamModal && (
        <AddExamModal
          onSave={handleAddExam}
          onClose={() => setShowAddExamModal(false)}
        />
      )}

      {/* Stressed Modal */}
      {showStressedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm rounded-2xl border border-cyan-400/30 bg-[#0d1526] p-6 shadow-[0_0_50px_rgba(34,211,238,0.25)] text-center text-white relative overflow-hidden animate-scale-up">
            <div className="absolute -left-10 -top-10 w-32 h-32 rounded-full bg-cyan-400/10 blur-2xl" />
            <div className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full bg-cyan-400/10 blur-2xl" />
            
            <span className="text-4xl block mb-4">🩺</span>
            <p className="text-lg font-bold font-outfit text-white tracking-tight leading-relaxed select-none">
              What should i say??,
            </p>
            <p className="text-xl font-extrabold font-mono-stat text-cyan-300 tracking-wider leading-relaxed mt-2 uppercase select-none">
              THIS TOO SHALL PASS!!
            </p>
            <p className="text-xs text-slate-400 leading-normal mt-3.5 italic select-none">
              😂
            </p>
            <button
              type="button"
              onClick={() => setShowStressedModal(false)}
              className="mt-6 w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white text-xs font-bold transition-all duration-200 shadow-[0_0_18px_rgba(59,130,246,0.2)]"
            >
              Okay, let's study!
            </button>
          </div>
        </div>
      )}

      {/* Sleepy Modal */}
      {showSleepyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm rounded-2xl border border-cyan-400/30 bg-[#0d1526] p-6 shadow-[0_0_50px_rgba(34,211,238,0.25)] text-center text-white relative overflow-hidden animate-scale-up">
            <div className="absolute -left-10 -top-10 w-32 h-32 rounded-full bg-cyan-400/10 blur-2xl" />
            <div className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full bg-cyan-400/10 blur-2xl" />
            
            <span className="text-4xl block mb-4">😴</span>
            <p className="text-lg font-bold font-outfit text-white tracking-tight leading-relaxed select-none">
              chalo blankets calling you,
            </p>
            <p className="text-xl font-extrabold font-mono-stat text-cyan-300 tracking-wider leading-relaxed mt-2 uppercase select-none">
              GO BACK TO SLEEP
            </p>
            <p className="text-xs text-slate-400 leading-normal mt-3.5 italic select-none">
              (...and let Microbiology steal your gold medal. Sleep tight, doctor! 😂)
            </p>
            <button
              type="button"
              onClick={() => setShowSleepyModal(false)}
              className="mt-6 w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white text-xs font-bold transition-all duration-200 shadow-[0_0_18px_rgba(59,130,246,0.2)]"
            >
              Okay, let's study!
            </button>
          </div>
        </div>
      )}

      {/* Birthday Confetti Showers */}
      {showSparkles && (
        <SparkleShower key={sparkleKey} onComplete={() => setShowSparkles(false)} />
      )}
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

// ---------------------------------------------------------------------------
// Route page wrappers — read params from URL, validate, and render the view
// ---------------------------------------------------------------------------

interface SubjectPageProps {
  state: AppState;
  timerState: TimerState | null;
  setTimerState: React.Dispatch<React.SetStateAction<TimerState | null>>;
  onToggleTopic: (examId: string, topicId: string, done: boolean) => void;
  onToggleRevision: (examId: string, topicId: string, revised: boolean) => void;
  onAddTopic: (examId: string, name: string, hours: number) => void;
  onDeleteTopic: (examId: string, topicId: string) => void;
  onAddReminder: (examId: string, topicId: string, dueDate: string, isDateOnly: boolean) => void;
  onDeleteReminder: (reminderId: string) => void;
  onEditReminder: (reminderId: string, newDueDate: string, isDateOnly: boolean) => void;
  onSnoozeReminder: (reminderId: string, hours?: number, days?: number) => void;
  onEditExam: (id: string) => void;
  onToggleChecklistItem: (examId: string, itemId: string) => void;
  onAddChecklistItem: (examId: string, name: string) => void;
  onDeleteChecklistItem: (examId: string, itemId: string) => void;
  onToggleResetChecklistDaily: (examId: string, enabled: boolean) => void;
}

function SubjectPage({
  state,
  onToggleTopic,
  onToggleRevision,
  onAddTopic,
  onDeleteTopic,
  onAddReminder,
  onDeleteReminder,
  onEditReminder,
  onSnoozeReminder,
  onEditExam,
  onToggleChecklistItem,
  onAddChecklistItem,
  onDeleteChecklistItem,
  onToggleResetChecklistDaily,
}: SubjectPageProps) {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();

  const exam = state.exams.find((e) => e.id === examId);
  if (!exam) return <Navigate to="/" replace />;

  return (
    <TopicView
      exam={exam}
      onBack={() => navigate("/")}
      onToggleTopic={(topicId, done) => onToggleTopic(exam.id, topicId, done)}
      onToggleRevision={(topicId: string, revised: boolean) => onToggleRevision(exam.id, topicId, revised)}
      onAddTopic={(name, hours) => onAddTopic(exam.id, name, hours)}
      onDeleteTopic={(topicId) => onDeleteTopic(exam.id, topicId)}
      onStartTimer={(topic) => navigate(`/subject/${exam.id}/timer/${topic.id}`)}
      reminders={state.reminders}
      onAddReminder={onAddReminder}
      onDeleteReminder={onDeleteReminder}
      onEditReminder={onEditReminder}
      onSnoozeReminder={onSnoozeReminder}
      onEditExam={() => onEditExam(exam.id)}
      onToggleChecklistItem={(itemId) => onToggleChecklistItem(exam.id, itemId)}
      onAddChecklistItem={(name) => onAddChecklistItem(exam.id, name)}
      onDeleteChecklistItem={(itemId) => onDeleteChecklistItem(exam.id, itemId)}
      onToggleResetChecklistDaily={(enabled) => onToggleResetChecklistDaily(exam.id, enabled)}
    />
  );
}

interface TimerPageProps {
  state: AppState;
  timerState: TimerState | null;
  setTimerState: React.Dispatch<React.SetStateAction<TimerState | null>>;
  onTimerUpdate: (updates: Partial<TimerState>) => void;
  onTimerComplete: () => void;
}

function TimerPage({
  state,
  timerState,
  setTimerState,
  onTimerUpdate,
  onTimerComplete,
}: TimerPageProps) {
  const { examId, topicId } = useParams<{ examId: string; topicId: string }>();
  const navigate = useNavigate();

  const exam = state.exams.find((e) => e.id === examId);
  const topic = exam?.topics.find((t) => t.id === topicId);
  if (!exam || !topic) return <Navigate to="/" replace />;

  // Reuse stored timerState if it's already for this topic (preserves endsAt on refresh).
  // Otherwise build a fresh one.
  const activeTimer: TimerState =
    timerState && timerState.examId === examId && timerState.topicId === topicId
      ? timerState
      : buildFreshTimer(exam.id, topic.id, state);

  // Sync into parent state once if it was freshly built
  if (activeTimer !== timerState) {
    setTimerState(activeTimer);
  }

  return (
    <PomodoroTimer
      timer={activeTimer}
      onBack={() => navigate(`/subject/${examId}`)}
      onUpdate={onTimerUpdate}
      onComplete={() => {
        onTimerComplete();
        navigate(`/subject/${examId}`);
      }}
    />
  );
}

interface DashboardViewProps {
  state: AppState;
  dueReminders: RevisionReminder[];
  prevLastOpened: string;
  pepMessage: string;
  onOpenExam: (id: string) => void;
  onDismissReminder: (id: string) => void;
  onSnoozeReminder: (id: string, hours?: number, days?: number) => void;
  onPepTap: () => void;
  onMoodChange: (mood: string) => void;
  onToggleDailyGoal: (id: string) => void;
  onAddDailyGoal: (name: string) => void;
  onDeleteDailyGoal: (id: string) => void;
  onEditExamCard: (id: string) => void;
  onAddExamClick: () => void;
  onRotateQuote: () => void;
}

function DashboardView({
  state,
  dueReminders,
  prevLastOpened,
  pepMessage,
  onOpenExam,
  onDismissReminder,
  onSnoozeReminder,
  onPepTap,
  onMoodChange,
  onToggleDailyGoal,
  onAddDailyGoal,
  onDeleteDailyGoal,
  onEditExamCard,
  onAddExamClick,
  onRotateQuote,
}: DashboardViewProps) {
  const goals = state.dailyGoals ?? [];

  return (
    <div className="min-w-0">
      {/* Revision banners */}
      <RevisionBanner
        reminders={dueReminders}
        onDismiss={onDismissReminder}
        onSnooze={onSnoozeReminder}
      />

      {/* War room stats */}
      <WarRoomStats exams={state.exams} />

      {/* Motivation widget */}
      <div className="mb-6">
        <MotivationWidget
          currentMood={state.currentMood ?? "confident"}
          currentQuoteIndex={state.currentQuoteIndex}
          onMoodChange={onMoodChange}
          onRotateQuote={onRotateQuote}
        />
      </div>

      {/* Daily checklist */}
      <DailyGoalsWidget
        goals={goals}
        onToggleGoal={onToggleDailyGoal}
        onAddGoal={onAddDailyGoal}
        onDeleteGoal={onDeleteDailyGoal}
      />

      {/* Exam cards */}
      <div className="mb-2">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-600 mb-3">
          Your Exams
        </h2>
        <div className="space-y-3 mb-4">
          {state.exams.map((exam) => (
            <ExamCard
              key={exam.id}
              exam={exam}
              onClick={() => onOpenExam(exam.id)}
              onEdit={() => onEditExamCard(exam.id)}
            />
          ))}
        </div>

        <button
          onClick={onAddExamClick}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-xl border border-dashed border-blue-500/20 bg-[#0d1526]/50 text-blue-400 hover:bg-blue-500/10 hover:border-blue-500/35 hover:text-blue-300 transition-all duration-200 text-sm font-semibold shadow-[0_0_18px_rgba(59,130,246,0.02)]"
        >
          <Plus size={15} />
          <span>Add New Subject</span>
        </button>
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
