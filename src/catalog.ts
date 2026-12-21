import data from "./data/lessons.json";
export type Lesson = Omit<(typeof data)[number], "classes"> & {
  classes: Record<string, string>;
};
export const lessons: Lesson[] = data.map((l) => ({
  ...l,
  classes: Object.fromEntries(
    Object.entries(l.classes).map(([k, v]) => [k, String(v)]),
  ),
}));
export const byGroup = (index: number) =>
  lessons.filter((l) => l.id.startsWith(index + "-"));
export const lookup = (id: string) => lessons.find((l) => l.id === id);
export const sourceUrl = (text: string) =>
  text.startsWith("339")
    ? "https://lex.uz/docs/-1625271"
    : text.startsWith("Muallif")
      ? "https://t.me/BaholashUz/6187"
      : "https://n.ziyouz.com/kutubxona/maktab-darsliklari";
export const mins = (l: Lesson) =>
  Math.ceil(
    [l.rule, l.desc, l.trap, ...l.items.map(([x, c]) => x + l.classes[c])]
      .join(" ")
      .split(/\s+/).length / 95,
  ) + 5;
