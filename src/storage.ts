import { DEFAULT_EXAMS } from "./data";
import type { AppState, RevisionReminder, TimerState } from "./types";

const STORAGE_KEY = "grindmode_state";

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return getDefaultState();
    }
    const parsed = JSON.parse(raw) as AppState;
    return {
      exams: (parsed.exams ?? DEFAULT_EXAMS).map((exam) =>
        exam.id === "pharma" ? { ...exam, day: "2026-05-30" } : exam,
      ),
      reminders: parsed.reminders ?? [],
      lastOpened: parsed.lastOpened ?? new Date().toISOString(),
      timerState: normalizeTimerState(parsed.timerState ?? null),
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
  return {
    exams: DEFAULT_EXAMS,
    reminders: [],
    lastOpened: new Date().toISOString(),
    timerState: null,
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
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return reminders.filter((r) => {
    const due = new Date(r.dueDate);
    due.setHours(0, 0, 0, 0);
    return due <= today;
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
  const dateMatch = /^\d{4}-\d{2}-\d{2}$/.test(day);
  if (dateMatch) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const examDate = new Date(`${day}T00:00:00`);
    examDate.setHours(0, 0, 0, 0);
    const diffMs = examDate.getTime() - today.getTime();
    return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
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
