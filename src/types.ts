export interface Topic {
  id: string;
  name: string;
  hours: number;
  note?: string;
  done?: boolean;
  revised?: boolean;
}

export interface Exam {
  id: string;
  name: string;
  day: string;
  color: string;
  topics: Topic[];
}

export interface RevisionReminder {
  examId: string;
  topicId: string;
  topicName: string;
  examName: string;
  dueDate: string; // ISO date string
}

export interface DailyGoal {
  id: string;
  name: string;
  done: boolean;
}

export interface AppState {
  exams: Exam[];
  reminders: RevisionReminder[];
  lastOpened: string; // ISO timestamp
  timerState: TimerState | null;
  dailyGoals: DailyGoal[];
  currentMood?: string;
  completedDailyMission?: boolean;
  lastMissionResetDate?: string;
  quoteIndexQueue: number[];
  currentQuoteIndex: number;
}

export type View = "dashboard" | "exam" | "timer";

export interface TimerState {
  examId: string;
  topicId: string;
  topicName: string;
  examName: string;
  examColor: string;
  duration: number; // minutes
  timeLeft: number; // seconds
  endsAt: number | null;
  running: boolean;
  completed: boolean;
}
