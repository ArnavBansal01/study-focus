# GrindMode — AI App Context

## Purpose

**GrindMode: Exam War Room** is a single-user, browser-only study-planning and focus app made for **Sania**. It is intentionally personal and playful: the product combines exam/subject tracking, topic-level completion and revision management, a persisted Pomodoro timer, daily habits, and motivational/roast-style copy.

There is no sign-in, backend, server API, database, routing library, or multi-user capability. All mutable data lives in the current browser's `localStorage` under the `grindmode_state` key.

## Technology

- React 18 + TypeScript
- Vite 5 development/build tooling
- Tailwind CSS 3, with a small custom stylesheet
- `lucide-react` icons
- `react-confetti` for celebration effects
- Browser Web Audio API for the timer-completion ping
- Google-hosted Outfit and JetBrains Mono fonts
- `@supabase/supabase-js` is installed but is **not imported or configured** anywhere in the source.

## Repository tree

```text
.
├── index.html                    # HTML shell, font links, page title, Vite mount target
├── haha.html                     # Unused personal study notes; not loaded by the app
├── package.json                  # Scripts and dependencies
├── vite.config.ts                # Vite + React plugin configuration
├── tailwind.config.js            # Scan paths, custom navy/blue/exam colours and fonts
├── postcss.config.js             # Tailwind/PostCSS setup
├── eslint.config.js              # TypeScript, React Hooks, and React Refresh lint config
├── tsconfig.json                 # Root TS project references
├── tsconfig.app.json             # Strict browser TypeScript configuration
├── tsconfig.node.json            # Vite/node TypeScript configuration
└── src
    ├── main.tsx                  # React StrictMode mount
    ├── App.tsx                   # State owner, view switching, dashboard, boot and modal UI
    ├── types.ts                  # Domain/state TypeScript interfaces
    ├── data.ts                   # Default subjects/topics and motivational/completion copy
    ├── storage.ts                # localStorage load/save/migration and date helper functions
    ├── index.css                 # Global visual system, utility classes and animations
    ├── vite-env.d.ts             # Vite type declarations
    └── components
        ├── AddExamModal.tsx      # Create a subject/exam
        ├── EditExamModal.tsx     # Edit or delete a subject/exam
        ├── ExamCard.tsx          # Dashboard subject summary card
        ├── TopicView.tsx         # Subject detail, topics, revision prompts and topic CRUD
        ├── PomodoroTimer.tsx     # Focus-timer experience
        ├── WarRoomStats.tsx      # Dashboard aggregate metrics
        ├── RevisionBanner.tsx    # Due/overdue revision notifications
        ├── DailyGoalsWidget.tsx  # Daily habit checklist and custom-goal CRUD
        ├── MotivationWidget.tsx  # Mood selector and rotating personal motivation copy
        ├── SparkleShower.tsx     # Ten-second full-window confetti layer
        ├── HeartbeatMonitor.tsx  # Implemented status monitor; currently not rendered
        └── PrescriptionWidget.tsx# Implemented focus-mission card; currently not rendered
```

`backup/` is a Git-ignored full snapshot of the app (including its own `src/`, package files, and configs). It currently matches the active project. The root `src/` and root configuration are the active Vite project; Vite does not load `backup/`.

## Product map and navigation

```text
Boot / welcome screen
  └─ “Let's go”
      └─ Dashboard
          ├─ Revision reminders
          ├─ War Room summary statistics
          ├─ Motivation / mood panel
          ├─ Daily habits checklist
          ├─ Subject cards → Subject detail
          ├─ Add Subject → creation modal
          ├─ Edit icon on a subject → edit/delete modal
          ├─ Encouragement sparkle button → temporary “You've got this” message
          └─ WhatsApp CTA → external WhatsApp chat link

Subject detail
  ├─ Back → Dashboard
  ├─ Subject edit icon → edit/delete modal
  ├─ Topic: Covered toggle → optional +1/+3/+7-day revision reminder
  ├─ Topic: Revision toggle
  ├─ Topic: Focus → Timer for that topic
  ├─ Topic delete
  └─ Add Topic

Timer
  ├─ Back → Subject detail
  ├─ 25m / 50m / custom duration selection
  ├─ Start / pause / reset
  ├─ Finish → completion message → Done → subject detail
  └─ Spotify external link
```

The app does not use browser URL routes. `App.tsx` switches among the local view values `dashboard`, `exam`, and `timer`.

## Live features

### App entry and session behavior

- A full-screen welcome/boot screen appears on every page load and must be dismissed with “Let's go.” It is purely in-memory and does not persist.
- The sticky header identifies the app as GrindMode and says “Built for Sania.”
- On mount, the app updates `lastOpened`; the dashboard shows the *previous* session time as a human-readable relative label.
- The interface is responsive/mobile-conscious, capped at a narrow `max-w-2xl` content column, and uses a dark “war room” visual treatment.

### Subjects/exams

- A subject (`Exam` in code) has an ID, name, optional ISO `YYYY-MM-DD` exam date, accent colour, and topic list.
- Initial data contains Pathology, FMT, Microbiology, and Pharmacology. The defaults include pre-entered topics, estimated hours, and some note labels.
- Users can add subjects with a required name, optional date, and one of six preset accent colours (red, amber, green, purple, blue, pink).
- Users can edit a subject's name/date/colour from either its dashboard card or detail header.
- Deleting a subject requires native-browser confirmation and permanently removes it plus all of its revision reminders. There is no undo.
- On load, legacy weekday-only dates are cleared. Valid dates before today are also cleared, so past exams become “Date Unset.”
- Cards show formatted date, urgency (`NO DATE`, `TODAY`, `TOMORROW`, N days, or `OVERDUE`), completed/total hours, completed/total topics, percent progress, and hours remaining.

### Topic planning and progress

- Each topic has an ID, name, estimated numeric hours, optional note, `done` flag, and `revised` flag.
- Subject detail shows a circular completion ring and metrics for topics, hours done, and “saved” hours (the same completed-hour total).
- Users can add a topic with a non-empty name and a numeric hour estimate of zero or more.
- Users can delete a topic; related revision reminders are removed too. There is no confirmation or undo.
- “Covered” independently marks/unmarks topic completion. Completion changes all completed-topic and completed-hour metrics.
- “Revision” independently marks/unmarks revision status; it does not affect the dashboard percentage, which only uses `done`.
- When a topic is newly marked Covered, it briefly scales up and opens an inline prompt to schedule revision in 1, 3, or 7 days, or skip. A reminder can be replaced for that same topic rather than duplicated.
- A topic with both `done` and `revised` is visually dimmed. A scheduled reminder is labelled “revision set.”
- Existing stock notes are visual-tagged by exact text (`asaan`, `ho jayega`, and `vast — plan carefully`); arbitrary notes get a neutral style. The add-topic UI does not currently provide a way to add/edit notes.

### Revision reminders

- A reminder stores the subject/topic IDs plus copied subject/topic names and an ISO due timestamp.
- The dashboard displays all reminders due today or earlier. Each displays “due today” or its overdue-day count and can be dismissed individually.
- Dismissing a reminder only removes the reminder; it does not change either topic flag.
- Removing a topic or subject automatically removes associated reminders.

### Focus timer

- The Focus action starts a new timer tied to an uncovered topic, initially configured for 25 minutes and not running.
- Presets: 25 or 50 minutes. Custom duration accepts hours, minutes, and seconds; a positive total is required. The numeric UI has 24/59/59 limits but the code only validates that parsed values are positive, not their upper bounds.
- Start calculates an absolute `endsAt` timestamp. Every second, focus/visibility changes, and return to the tab re-calculate remaining time from that timestamp, so elapsed time remains correct through tab backgrounding or reload.
- Pause clears `endsAt`; reset stops and restores the chosen/default duration. Completion switches the timer to a completed state, plays a synthesized descending Web Audio ping where supported, and selects a random short completion message.
- A completed session is persisted. Clicking Done clears the saved timer, returns to the subject view, and sets `completedDailyMission` to true.
- An actively running persisted timer automatically reopens the app in the timer view on reload. A paused/completed saved timer instead starts on the dashboard, though its state remains saved until it is reset or completed.
- The timer does **not** automatically mark a topic as Covered, nor does it record session history or duration analytics.
- It includes an external Spotify link (`https://spotify.com`) labelled “Need a soundtrack?”.

### Dashboard motivation and habits

- War Room statistics aggregate every subject: hours remaining, topics completed/total, and nearest future dated exam.
- The motivation panel offers four persisted mood choices: Confident, Stressed, Sleepy, and Chips Hungry.
- Stressed opens a supportive modal; Sleepy opens a teasing sleep modal. Confident and Chips Hungry start a 10-second 800-piece pink/purple confetti shower.
- Motivational text comes from a shuffled, persisted queue so quotes do not repeat until its current cycle is exhausted. The current mood and quote survive reloads.
- The dashboard includes five default daily habits (water, avoiding social media, revision, healthy snacks, sleep). Users can toggle, add, and delete habits.
- At load time, when the stored reset date differs from today, all habit completion flags and `completedDailyMission` reset. Custom habits remain; only their completion state resets.
- The footer sparkle button displays “You've got this” for 1.6 seconds.
- The WhatsApp CTA opens a prefilled “YOO What is up !!” message to a hard-coded phone number in a new tab.

## State and persistence

`App.tsx` owns the entire application state and writes it to storage after every state change (some state transitions also explicitly save immediately).

| Field | Meaning |
| --- | --- |
| `exams` | All subjects, their metadata, and topic state |
| `reminders` | Scheduled revision reminders |
| `lastOpened` | ISO timestamp of the most recent app mount |
| `timerState` | Current or saved timer session; nullable |
| `dailyGoals` | Default and custom daily habits |
| `currentMood` | Selected mood key |
| `completedDailyMission` | Set by completing a focus timer; currently has no visible consumer |
| `lastMissionResetDate` | `Date#toDateString()` used for daily reset detection |
| `quoteIndexQueue` / `currentQuoteIndex` | Non-repeating motivation quote sequence |

`loadState()` is defensive: malformed JSON falls back to a fresh default state; missing newer fields are given defaults; timer `endsAt` is normalized to a number or `null`.

Important limitations: storage is per browser/origin, is not synchronized across devices, has no export/import, and can be lost when browser site data is cleared.

## Component responsibilities

| Component | Status | Responsibility |
| --- | --- | --- |
| `App` | Live | State owner, persistence bridge, local navigation, dashboard, boot screen, global modals |
| `ExamCard` | Live | A subject's date/urgency/progress summary |
| `TopicView` | Live | Subject topic operations, rings, reminder prompt |
| `PomodoroTimer` | Live | Persisted timing logic and focus controls |
| `WarRoomStats` | Live | Cross-subject aggregates and next exam |
| `RevisionBanner` | Live | Due reminder notices and dismissal |
| `DailyGoalsWidget` | Live | Daily habit checklist plus add/delete |
| `MotivationWidget` | Live | Mood control and quote rotation |
| `AddExamModal` | Live | Subject creation form |
| `EditExamModal` | Live | Subject edit and destructive delete confirmation |
| `SparkleShower` | Live | Full-window timed confetti |
| `HeartbeatMonitor` | Dormant | A status/ECG widget based on reminders and completed habits; exported but never imported by `App` |
| `PrescriptionWidget` | Dormant | A “Dr. Arnav's Grind Clinic” 25-minute focus prescription card; exported but never imported by `App` |

## Visual and content conventions

- Dark navy base (`#080d1a` / `#0d1526` / `#111d35`), blue/cyan glow, glassy borders, noise texture, radial glows, rounded cards, and monospaced numeric stats.
- Subject colours are data-driven and applied to rings, side accents, pills, and progress bars.
- The copy deliberately mixes Hinglish, affectionate teasing, and study encouragement. Preserve that personal voice unless a request explicitly changes the product tone.
- Some source literals appear mojibaked in the checked-out files (for example emoji and em-dashes rendering as `ðŸ...`/`â€”`). This is an existing encoding/content issue, not an intentional display convention.

## External integrations and privacy

- No active application backend or API calls.
- Google Fonts are requested by `index.html`.
- WhatsApp is opened via a hard-coded `wa.me` URL with a hard-coded recipient and prefilled message.
- Spotify is only a general external URL, not a Spotify API integration.
- `@supabase/supabase-js` is a dead dependency unless future code adds Supabase usage.

## AI change guidance

When changing this app:

1. Keep `AppState`, `loadState()`, and `getDefaultState()` in sync whenever adding persistent state. Older saved states need safe fallbacks.
2. Use `updateState()` for business-state changes so updates persist consistently. Timer changes flow through the separate `timerState` state and its sync effect.
3. Preserve reminder cleanup when deleting subjects/topics and preserve date reset behavior unless deliberately redesigning it.
4. Keep timing based on an absolute `endsAt` timestamp; decrement-only timing breaks on background tabs and reloads.
5. Decide whether `HeartbeatMonitor`, `PrescriptionWidget`, and `completedDailyMission` should be integrated or removed before treating them as product features.
6. Avoid adding a backend requirement unless the desired change needs cross-device sync, accounts, shared data, or durable remote storage.

## Known implementation gaps / caveats

- No automated tests are present.
- `HeartbeatMonitor.tsx` and `PrescriptionWidget.tsx` are unused, and `completedDailyMission` is persisted but not rendered.
- Default data arrays are used by reference when no saved state exists; the app subsequently treats updates immutably.
- A stale paused/completed `timerState` can remain in storage, but only an actively running timer changes the initial view to Timer.
- Completion of a timer does not complete its linked topic; completion and revision remain manual actions.
- Built-in browser `confirm()` handles subject deletion; topic and daily-goal deletion have no confirmation.
- Past exam dates are automatically erased during state load rather than retained as history.
- No accessibility-specific test coverage, keyboard modal focus management, or ARIA labelling beyond isolated controls is implemented.

## Commands

```bash
npm run dev        # Vite development server
npm run typecheck  # TypeScript validation
npm run lint       # ESLint
npm run build      # Production build
npm run preview    # Serve the production build locally
```
