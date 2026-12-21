import plan from "./data/plan.json";
export const groups = Object.keys(plan);
export const topics = Object.values(plan);
export const title = (id: string) => {
  const [g, i] = id.split("-").map(Number);
  return topics[g - 1]?.[i - 1];
};
export const norm = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[ʻ‘’ʼ`´]/g, "'")
    .replace(/\s+/g, " ");
export const day = (n = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
};
export const percent = (n: number, total: number) =>
  total ? Math.round((n / total) * 100) : 0;
export const go = (path: string) => {
  location.hash = path;
  window.scrollTo(0, 0);
};
export function words(s: string) {
  return s.match(/[\p{L}\d]+(?:['‘’ʻʼ-][\p{L}\d]+)*/gu)?.length ?? 0;
}
export type Review = {
  total: number;
  hits: number;
  level: number;
  due: number;
  wrong: boolean;
  answer: string[];
};
export type Paper = {
  ids: string[];
  answers: Record<string, string[]>;
  end: number;
  flags: string[];
  index: number;
  variant: number;
  essay: string;
  finished: boolean;
};
export type State = {
  cards: Record<string, { level: number; due: number }>;
  name: string;
  dark: boolean;
  goal: number;
  date: string;
  days: Record<string, number>;
  done: string[];
  last: string;
  records: Record<string, Review>;
  saved: string[];
  drafts: Record<number, string>;
  deadline: number;
  topic: number;
  paper?: Paper;
  diagnosed: boolean;
};
export const initial: State = {
  cards: {},
  name: "",
  dark: false,
  goal: 10,
  date: "",
  days: {},
  done: [],
  last: "",
  records: {},
  saved: [],
  drafts: {},
  deadline: 0,
  topic: 0,
  diagnosed: false,
};
export type Props = {
  s: State;
  patch: (partial: Partial<State>) => void;
  sub: string;
};
export function read(): State {
  try {
    return {
      ...initial,
      ...JSON.parse(localStorage.getItem("onatili.v1") || "{}"),
    };
  } catch {
    return initial;
  }
}
