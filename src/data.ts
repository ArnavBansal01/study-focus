import type { Exam } from "./types";

export const DEFAULT_EXAMS: Exam[] = [
  {
    id: "patho",
    name: "Pathology",
    day: "Monday",
    color: "#ef4444",
    topics: [
      { id: "bv", name: "Blood Vessels", hours: 1 },
      { id: "heart", name: "Heart", hours: 1.5 },
      { id: "lungs", name: "Lungs", hours: 3.5 },
      { id: "git", name: "GIT", hours: 1.5 },
      { id: "liver", name: "Liver", hours: 1.5 },
      { id: "kidney", name: "Kidney", hours: 1.5 },
      { id: "male", name: "Male Genital System", hours: 1 },
      { id: "female", name: "Female Genital System", hours: 2.5 },
      { id: "breast", name: "Breast", hours: 1 },
      { id: "endo", name: "Endocrine System", hours: 0.5 },
    ],
  },
  {
    id: "fmt",
    name: "FMT",
    day: "Tuesday",
    color: "#f59e0b",
    topics: [],
  },
  {
    id: "micro",
    name: "Microbiology",
    day: "Thursday",
    color: "#10b981",
    topics: [
      { id: "cvs", name: "CVS", hours: 0, note: "ho jayega" },
      { id: "resp", name: "Respiratory System", hours: 0, note: "ho jayega" },
      { id: "cns", name: "CNS", hours: 2.5 },
      { id: "uro", name: "Urogenital System", hours: 2.5 },
    ],
  },
  {
    id: "pharma",
    name: "Pharmacology",
    day: "2026-05-30",
    color: "#8b5cf6",
    topics: [
      { id: "cvs", name: "CVS", hours: 1.5, note: "asaan" },
      { id: "kidney", name: "Kidney", hours: 1, note: "asaan" },
      { id: "blood", name: "Blood", hours: 1, note: "asaan" },
      { id: "resp", name: "Respiratory System", hours: 1, note: "asaan" },
      {
        id: "pns",
        name: "Peripheral Nervous System",
        hours: 1.5,
        note: "asaan",
      },
      { id: "cns", name: "Central Nervous System", hours: 3.5 },
      {
        id: "anti",
        name: "Antimicrobials",
        hours: 4,
        note: "vast — plan carefully",
      },
    ],
  },
];

export const MOTIVATION_LINES = [
  "You have 3 days. Stop reading this. Go.",
 "wattpad novel baad me pdhlenaa .\npriorities, saniaaa.",
  "“Every study session with you starts with notes and ends with ‘sona hai mene’.",
  "neend aa rahi hai abhi?\ngirl it's 4pm.\n25 min padh le, phir so jaana —\nmain judge nahi karunga. zyada. pakkaa",
  "'bhukh nahi hai'\n*simultaneously eyeing yellow chips*\nek topic. phir poora packet. deal pakka.",
  "sona hai?\nvalid. sab ko sona hai.\ndoctor banne ka sapna tha ya neend poori karne ka?\nbas ek ghanta. phir blanket teri.",
  "novel ki heroine bhi padhti thi yaar.\nintelligent + pretty combo —\ntu bhi try kar.\n(padhai wala part. rest already hai tujhme.)",
  "chips khaane hain?\nek tick = ek chip.\nye app ab officially\n*snack-based motivation system* hai.",
  "okay but real talk —\ntu capable hai, syllabus nahi.\nab band kar ye widget aur padh.",
  "Patho + Pharma + Micro. All in one week. Start now.",
  "\"bhukh nahi hai\" bolke bhi chips/kurkure ka packet dhund leti hai tu har baar.",


  
];

export const COMPLETION_MESSAGES = [
  () => "done. don't stop here.",
  () => "one down. keep the momentum.",
  () => "that just happened. do it again.",
  () => "you showed up. now finish what you started.",
  () => "good. next.",
  () => "see? you can. next topic.",
  () => "that's how it's done. keep going.",
  () => "one step closer. don't overthink it.",
];