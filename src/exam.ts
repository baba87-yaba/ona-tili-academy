import { bank, index, record, shuffle } from "./bank";
import { groups, type Paper, type State } from "./core";
export function paper(variant: number): Paper {
  const pool = shuffle(bank, variant * 9107147);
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
  return {
    variant,
    ids: [...choice, ...matches, ...open].map((q) => q.id),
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
