import { DEFAULT_EXAMS, MOTIVATION_LINES } from "./data";
import type { AppState, RevisionReminder, TimerState } from "./types";

export function shuffleIndices(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const STORAGE_KEY = "grindmode_state";

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return getDefaultState();
    }
    const parsed = JSON.parse(raw) as AppState;
    const defaults = getDefaultState();
    
    // Check if daily goals or mission reset date needs resetting
    const todayStr = new Date().toDateString();
    let dailyGoals = parsed.dailyGoals ?? defaults.dailyGoals;
    let completedDailyMission = parsed.completedDailyMission ?? false;
    let lastMissionResetDate = parsed.lastMissionResetDate ?? defaults.lastMissionResetDate;

    const isNewDay = lastMissionResetDate !== todayStr;
    if (isNewDay) {
      dailyGoals = dailyGoals.map((g) => ({ ...g, done: false }));
      completedDailyMission = false;
      lastMissionResetDate = todayStr;
    }

    let quoteIndexQueue = parsed.quoteIndexQueue;
    let currentQuoteIndex = parsed.currentQuoteIndex;
    if (!quoteIndexQueue || quoteIndexQueue.length === 0 || currentQuoteIndex === undefined) {
      const q = shuffleIndices(MOTIVATION_LINES.length);
      currentQuoteIndex = q.pop() ?? 0;
      quoteIndexQueue = q;
    }

    // Clean up exam dates:
    // 1. Reset days of week ("Monday", "Tuesday", etc.)
    // 2. Reset past dates automatically as they are over
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const daysOfWeek = [
      "sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday",
      "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"
    ];

    const exams = (parsed.exams ?? DEFAULT_EXAMS).map((exam) => {
      let day = exam.day ?? "";
      if (daysOfWeek.includes(day)) {
        day = "";
      } else if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) {
        const examDate = new Date(`${day}T00:00:00`);
        examDate.setHours(0, 0, 0, 0);
        if (examDate < today) {
          day = ""; // Exam date has passed, reset to empty
        }
      }
      
      let checklist = exam.checklist ?? [];
      if (isNewDay && exam.resetChecklistDaily) {
        checklist = checklist.map((item) => ({ ...item, done: false }));
      }

      return {
        ...exam,
        day,
        checklist,
        resetChecklistDaily: exam.resetChecklistDaily ?? false,
      };
    });

    return {
      exams,
      reminders: (parsed.reminders ?? []).map((r: any) => ({
        id: r.id ?? `${r.examId}-${r.topicId}-${Date.now()}-${Math.random()}`,
        examId: r.examId,
        topicId: r.topicId,
        topicName: r.topicName,
        examName: r.examName,
        dueDate: r.dueDate,
        isDateOnly: r.isDateOnly ?? true,
      })),
      lastOpened: parsed.lastOpened ?? new Date().toISOString(),
      timerState: normalizeTimerState(parsed.timerState ?? null),
      dailyGoals,
      currentMood: parsed.currentMood ?? "confident",
      completedDailyMission,
      lastMissionResetDate,
      quoteIndexQueue,
      currentQuoteIndex,
    };
  } catch {
    return getDefaultState();
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function touchLastOpened(state: AppState): AppState {
  return { ...state, lastOpened: new Date().toISOString() };
}

function getDefaultState(): AppState {
  const q = shuffleIndices(MOTIVATION_LINES.length);
  const currentQuoteIndex = q.pop() ?? 0;
  return {
    exams: DEFAULT_EXAMS,
    reminders: [],
    lastOpened: new Date().toISOString(),
    timerState: null,
    dailyGoals: [
      { id: "g1", name: "Drink 2L Water 💧", done: false },
      { id: "g2", name: "Don't open Instagram/Social Media 📵", done: false },
      { id: "g3", name: "Revise at least 1 topic from yesterday 🧠", done: false },
      { id: "g4", name: "Eat healthy snacks (not just kurkure!) 🍏", done: false },
      { id: "g5", name: "Sona bhi haii", done: false },


    ],
    currentMood: "confident",
    completedDailyMission: false,
    lastMissionResetDate: new Date().toDateString(),
    quoteIndexQueue: q,
    currentQuoteIndex: currentQuoteIndex,
  };
}

function normalizeTimerState(timerState: TimerState | null): TimerState | null {
  if (!timerState) return null;

  return {
    ...timerState,
    endsAt: typeof timerState.endsAt === "number" ? timerState.endsAt : null,
  };
}

export function getDueReminders(
  reminders: RevisionReminder[],
): RevisionReminder[] {
  const now = new Date();
  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0);

  return reminders.filter((r) => {
    const due = new Date(r.dueDate);
    if (r.isDateOnly) {
      const dueMidnight = new Date(due);
      dueMidnight.setHours(0, 0, 0, 0);
      return dueMidnight <= todayMidnight;
    } else {
      return due <= now;
    }
  });
}

export function getOverdueDays(dueDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diff = today.getTime() - due.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

export function getReminderStatusLabel(dueDate: string, isDateOnly?: boolean): string {
  const now = new Date();
  const due = new Date(dueDate);

  if (isDateOnly) {
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);
    const dueMidnight = new Date(due);
    dueMidnight.setHours(0, 0, 0, 0);

    const diffTime = todayMidnight.getTime() - dueMidnight.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      const absDays = Math.abs(diffDays);
      return `due in ${absDays} day${absDays !== 1 ? "s" : ""}`;
    } else if (diffDays === 0) {
      return "due today";
    } else {
      return `overdue by ${diffDays} day${diffDays !== 1 ? "s" : ""}`;
    }
  } else {
    const diffMs = now.getTime() - due.getTime();
    if (diffMs < 0) {
      const diffMins = Math.ceil(Math.abs(diffMs) / (1000 * 60));
      if (diffMins < 60) {
        return `due in ${diffMins} min${diffMins !== 1 ? "s" : ""}`;
      }
      const diffHours = Math.ceil(diffMins / 60);
      if (diffHours < 24) {
        return `due in ${diffHours} hr${diffHours !== 1 ? "s" : ""}`;
      }
      const diffDays = Math.ceil(diffHours / 24);
      return `due in ${diffDays} day${diffDays !== 1 ? "s" : ""}`;
    } else {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      if (diffMins < 60) {
        return `overdue by ${diffMins} min${diffMins !== 1 ? "s" : ""}`;
      }
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) {
        return `overdue by ${diffHours} hr${diffHours !== 1 ? "s" : ""}`;
      }
      const diffDays = Math.floor(diffHours / 24);
      return `overdue by ${diffDays} day${diffDays !== 1 ? "s" : ""}`;
    }
  }
}

export function getLastOpenedLabel(lastOpened: string): string {
  const now = new Date();
  const last = new Date(lastOpened);
  const diffMs = now.getTime() - last.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMins = Math.floor(diffMs / (1000 * 60));

  if (diffMins < 1) return "just now";
  if (diffMins < 60)
    return `${diffMins} minute${diffMins !== 1 ? "s" : ""} ago`;
  if (diffHours < 24)
    return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;
}

export function getDaysUntilExam(day: string): number {
  if (!day) return 999;
  const dateMatch = /^\d{4}-\d{2}-\d{2}$/.test(day);
  if (dateMatch) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const examDate = new Date(`${day}T00:00:00`);
    examDate.setHours(0, 0, 0, 0);
    const diffMs = examDate.getTime() - today.getTime();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }

  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const today = new Date().getDay();
  const examDay = days.indexOf(day);
  if (examDay === -1) return 999;
  let diff = examDay - today;
  if (diff < 0) diff += 7;
  return diff;
}

export function getExamDayLabel(day: string): string {
  if (!day) return "Date Unset";
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    const examDate = new Date(`${day}T00:00:00`);
    return new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(examDate);
  }

  return day;
}
