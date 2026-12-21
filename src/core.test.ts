import { test, expect } from "vitest";
import { groups, norm, words, title } from "./core";
test("o‘zbekcha matn", () => {
  expect(words("O‘zbekcha so‘z, asta-sekin!")).toBe(3);
  expect(norm(" OʻG‘IL ")).toBe("o'g'il");
});
test("dastur", () => {
  expect(groups).toHaveLength(13);
  expect(title("1-1")).toBe("Nutq tovushlari");
});
import { bank, correct, record, due, forLesson } from "./bank";
import { initial } from "./core";
import { lessons } from "./catalog";
test("barcha darslar va javob kalitlari", () => {
  expect(new Set(bank.map((x) => x.id)).size).toBe(bank.length);
  for (const l of lessons) {
    expect(title(l.id)).toBeTruthy();
    expect(l.items.length).toBeGreaterThanOrEqual(10);
    expect(forLesson(l.id).length).toBeGreaterThan(10);
  }
  for (const q of bank) {
    expect(q.labels.length).toBe(q.key.length);
    expect(correct(q, q.key)).toBe(true);
    expect(correct(q, [])).toBe(false);
    expect(q.why.length).toBe(q.options.length || 1);
    for (const k of q.key) if (q.options.length) expect(q.options).toContain(k);
  }
});
test("xato takrorlashga tushadi", () => {
  const q = bank[0],
    s = { ...initial, ...record(initial, [q], {}) };
  expect(due(s)).toContain(q);
  expect(due({ ...s, ...record(s, [q], { [q.id]: q.key }) })).toHaveLength(0);
});
import { paper, questions, finish } from "./exam";
test("20 to‘plam tuzilishi va yakun", () => {
  const ids = new Set<string>();
  for (let i = 1; i <= 20; i++) {
    const p = paper(i);
    expect(new Set(p.ids).size).toBe(44);
    expect(questions(p).filter((x) => !x.options.length)).toHaveLength(9);
    ids.add(p.ids.join());
    expect(finish({ ...initial, paper: p }).paper?.finished).toBe(true);
  }
  expect(ids.size).toBe(20);
});
test("moslashtirish turlari va qisqa javob", () => {
  for (const q of bank.filter((q) => q.kind === "Moslashtirish")) {
    expect(new Set(q.key).size).toBeGreaterThanOrEqual(2);
  }
  const q = bank.find((q) => q.key[0] === "o‘g‘li")!;
  expect(correct(q, [" O'G'LI "])).toBe(true);
});
import { decBank, decemberStart } from "./bank";
import december from "./data/december.json";
test("Dekabr variantlarida qat’iy tartib va ikki bandli ochiq javoblar", () => {
  expect(decBank.length).toBe(88);
  for (const [i, v] of december.entries()) {
    const qs = questions(paper(decemberStart + i));
    expect(qs).toHaveLength(44);
    expect(qs.map((q) => q.prompt)).toEqual(v.questions.map((q) => q.prompt));
    expect(qs.filter((q) => q.level === 2)).toHaveLength(44);
    expect(
      qs
        .slice(0, 32)
        .every((q) => q.options.length === 4 && q.key.length === 1),
    ).toBe(true);
    expect(
      qs
        .slice(32, 35)
        .every((q) => q.key.length === 3 && q.options.length === 5),
    ).toBe(true);
    for (const q of qs.slice(35)) {
      expect(q.options).toEqual([]);
      expect(q.labels).toHaveLength(2);
      expect(correct(q, [q.key[0]])).toBe(false);
      expect(
        correct(
          q,
          q.accept!.map((a) => a.at(-1)!),
        ),
      ).toBe(true);
    }
  }
  expect(questions(paper(1)).every((q) => !q.dec)).toBe(true);
});
