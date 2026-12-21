import december from "./data/december.json";
import { lessons } from "./catalog";
import extra from "./data/questions.json";
import { norm, day, type State } from "./core";
export type Question = {
  id: string;
  lesson: string;
  prompt: string;
  labels: string[];
  key: string[];
  options: string[];
  why: string[];
  dec?: { variant: number; no: number };
  accept?: string[][];
  hints?: string[];
  level: number;
  kind: string;
};
export const levels = ["Oson", "O‘rta", "Murakkab"];
export function shuffle<T>(list: T[], seed: number) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
const lessonBank = (l: (typeof lessons)[number], n: number): Question[] => {
  const options = Object.keys(l.classes);
  const qs = l.items.map(([x, key, hint], i) => ({
    id: l.id + ":" + i,
    lesson: l.id,
    prompt: l.ask + "\n" + x,
    labels: ["Javob"],
    key: [key],
    hints: [hint],
    options,
    why: options.map((c) => l.classes[c]),
    level: +(options.length > 2 || x.length > 24),
    kind: "Tasniflash",
  }));
  const mix = shuffle(l.items, n * 56781 + 421);
  const pairs = mix.slice(0, 4);
  if (pairs.every((x) => x[1] === pairs[0][1]))
    pairs[3] = mix.find((x) => x[1] !== pairs[0][1])!;
  return [
    ...qs,
    {
      id: l.id + ":match",
      lesson: l.id,
      prompt: l.ask,
      labels: pairs.map((x) => x[0]),
      key: pairs.map((x) => x[1]),
      hints: pairs.map((x) => x[2]),
      options,
      why: options.map((c) => l.classes[c]),
      level: 1,
      kind: "Moslashtirish",
    },
  ];
};
// Keep the original twenty seeded papers and their option order reproducible.
const originalLessonCount = 49;
export const bank: Question[] = lessons
  .slice(0, originalLessonCount)
  .flatMap(lessonBank);
extra.forEach(([lesson, prompt, keys, why, labels, options, details], i) =>
  bank.push({
    id: "q" + i,
    lesson,
    prompt,
    key: keys.split("|"),
    why: details ? details.split("|") : [why],
    labels: labels ? labels.split("|") : ["Javob"],
    options: options ? options.split("|") : [],
    level: 1,
    kind: options
      ? "Tanlash"
      : keys.includes("|")
        ? "Ko‘p bandli savol"
        : "Qisqa javob",
  }),
);
export const starterBank = bank.slice();
bank.push(
  ...lessons
    .slice(originalLessonCount)
    .flatMap((l, n) => lessonBank(l, n + originalLessonCount)),
);
for (const [i, q] of bank.entries()) {
  if (!q.options.length) continue;
  const order = shuffle(
    q.options.map((_, i) => i),
    (i + 1) * 54779,
  );
  q.options = order.map((i) => q.options[i]);
  q.why = order.map((i) => q.why[i]);
}
export const decemberStart = 21;
export const decBank: Question[] = december.flatMap((p, i) =>
  p.questions.map((q, j) => ({
    ...q,
    id: "dec26-" + (i + 1) + "-" + (j + 1),
    dec: { variant: decemberStart + i, no: j + 1 },
    level: 2,
    kind: j < 32 ? "Tanlash" : j < 35 ? "Moslashtirish" : "Ikki bandli tahlil",
  })),
);
bank.push(...decBank);
export const index = new Map(bank.map((q) => [q.id, q]));
export const equal = (a: string, b: string) =>
  norm(a).replace(/\s*([+-])\s*/g, "$1") ===
  norm(b).replace(/\s*([+-])\s*/g, "$1");
export function partCorrect(q: Question, i: number, value = "") {
  return (q.accept?.[i] ?? [q.key[i]]).some((k) => equal(k, value));
}
export function correct(q: Question, answer: string[] = []) {
  return q.key.every((_, i) => partCorrect(q, i, answer[i]));
}
export function record(
  s: State,
  qs: Question[],
  answers: Record<string, string[]>,
) {
  const records = { ...s.records };
  for (const q of qs) {
    const old = records[q.id],
      answer = answers[q.id] || [],
      ok = correct(q, answer);
    const level = ok ? Math.min((old?.level || 0) + 1, 5) : 0;
    records[q.id] = {
      level,
      answer,
      wrong: !ok,
      total: (old?.total || 0) + 1,
      hits: (old?.hits || 0) + Number(ok),
      due: Date.now() + [0, 1, 3, 7, 14, 30][level] * 86400000,
    };
  }
  return {
    records,
    days: {
      ...s.days,
      [day()]:
        (s.days[day()] || 0) +
        qs.filter((q) => answers[q.id]?.some((x) => x?.trim())).length,
    },
  };
}
export const due = (s: State) =>
  bank
    .filter((q) => s.records[q.id]?.due <= Date.now())
    .sort((a, b) => s.records[a.id].due - s.records[b.id].due);
export const forLesson = (id: string) => bank.filter((q) => q.lesson === id);
