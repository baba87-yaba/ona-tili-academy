import { starterBank, decBank, index, record, shuffle } from "./bank";
import { groups, type Paper, type State } from "./core";
function starterQuestions(variant: number) {
  const pool = shuffle(starterBank, variant * 9107147);
  const matches = pool.filter((q) => q.kind === "Moslashtirish").slice(0, 3);
  const closed = pool.filter(
    (q) =>
      q.kind === "Tasniflash" &&
      !matches.some(
        (m) =>
          m.lesson === q.lesson &&
          m.labels.some((t) => q.prompt.endsWith("\n" + t)),
      ),
  );
  const first = groups.map((_, i) =>
    closed.find((q) => q.lesson.startsWith(i + 1 + "-"))!,
  );
  const choice = [...new Set([...first, ...closed])].slice(0, 32);
  const open = pool.filter((q) => !q.options.length).slice(0, 9);
  return [...choice, ...matches, ...open];
}
export function paper(variant: number): Paper {
  const fixed = decBank.filter((q) => q.dec?.variant === variant);
  return {
    variant,
    ids: (fixed.length ? fixed : starterQuestions(variant)).map((q) => q.id),
    end: Date.now() + 180 * 60000,
    answers: {},
    index: 0,
    flags: [],
    essay: "",
    finished: false,
  };
}
export const questions = (p: Paper) => p.ids.map((id) => index.get(id)!);
export function finish(s: State): Partial<State> {
  const p = s.paper;
  if (!p || p.finished) return {};
  return {
    paper: { ...p, finished: true },
    ...record(s, questions(p), p.answers),
  };
}
