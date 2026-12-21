import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = (name) =>
  JSON.parse(readFileSync("src/data/" + name + ".json", "utf8"));
const lessons = read("lessons"),
  questions = read("questions"),
  plan = read("plan"),
  labs = read("labs"),
  books = read("books");
const topics = Object.entries(plan).flatMap(([name, ts], g) =>
  ts.map((topic, i) => ({ id: g + 1 + "-" + (i + 1), topic, name })),
);
const ids = new Set(topics.map((t) => t.id)),
  ready = new Map(lessons.map((l) => [l.id, l]));
assert.equal(ready.size, lessons.length);
const prompts = new Set();
function unique(text) {
  const t = text
    .toLowerCase()
    .replace(/[ʻ‘’ʼ]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
  assert(!prompts.has(t), t);
  prompts.add(t);
}
for (const l of lessons) {
  assert(
    ids.has(l.id) &&
      l.source &&
      l.desc &&
      l.rule &&
      l.trap &&
      l.items.length >= 10,
    l.id,
  );
  for (const [x, k] of l.items) {
    assert(l.classes[k] && x, l.id);
    unique(l.ask + " " + x);
  }
  assert(Object.keys(l.classes).every((k) => l.items.some((x) => x[1] === k)));
}
for (const [id, prompt, answer, why, labels, options, details] of questions) {
  assert(ready.has(id) && answer && why);
  unique(prompt);
  assert.equal(answer.split("|").length, labels ? labels.split("|").length : 1);
  if (options) {
    assert(options.split("|").includes(answer));
    assert.equal(details.split("|").length, options.split("|").length);
  }
}
for (const l of labs) {
  assert(ready.has(l.lesson));
  for (const [x, k, why] of l.examples) {
    const n =
      l.labels?.length ??
      (x.includes("□")
        ? x.split("□").length - 1
        : l.choices
          ? x.split(x.includes("|") ? "|" : " ").length
          : 1);
    assert.equal(k.split("|").length, n, x);
    k.split("|").forEach((a, i) => {
      const choices = l.opts?.[i] ?? l.choices;
      if (choices) assert(choices.split("|").includes(a), a);
    });
    assert(why);
  }
}
const variants = read("december");
const guides = read("guides");
assert.equal(read("reading").length, 36);
assert.deepEqual(
  guides.flatMap((g) =>
    Array.from({ length: g.last - g.first + 1 }, (_, i) => g.first + i),
  ),
  Array.from({ length: 44 }, (_, i) => i + 1),
);
for (const p of variants) {
  assert(
    p.essay &&
      p.texts.length === 3 &&
      p.texts.every((t) => t.title && t.body && t.note),
  );
  assert.equal(p.questions.length, 44);
  p.questions.forEach((q, i) => {
    unique(q.prompt);
    assert(ready.has(q.lesson) && q.why.every(Boolean));
    assert.equal(q.key.length, i < 32 ? 1 : i < 35 ? 3 : 2);
    assert.equal(q.options.length, i < 32 ? 4 : i < 35 ? 5 : 0);
    assert.equal(new Set(q.options).size, q.options.length);
    if (i >= 35) assert(q.key.every((k, j) => q.accept[j].includes(k)));
  });
}
const extra = variants.flatMap((p) => p.questions);
const count = lessons.reduce((n, l) => n + l.items.length, 0);
const total = count + lessons.length + questions.length + extra.length;
const rows = topics.map(({ id, name, topic }) => {
  const l = ready.get(id),
    n =
      questions.filter((q) => q[0] === id).length +
      extra.filter((q) => q.lesson === id).length;
  return [
    "",
    id,
    name,
    topic,
    l ? "Dastlabki" : "—",
    l?.items.length || 0,
    l ? 1 : 0,
    n,
    l?.source || "—",
    "",
  ]
    .join(" | ")
    .trim();
});
const heading = readFileSync("CURRICULUM.md", "utf8").split("<!-- auto -->")[0];
writeFileSync(
  "CURRICULUM.md",
  heading +
    "<!-- auto -->\n\n## Boshlang‘ich dastur\n\n" +
    lessons.length +
    " / " +
    topics.length +
    " mavzuda dars bor. " +
    (topics.length - lessons.length) +
    " mavzu ochiq. Mavjud darslarning barchasi dastlabki nashr. Har bir misol tasniflash mashqi sifatida ham ishlatiladi. Barcha darslarda yakuniy test bankdan tuziladi.\n\n| ID | Bo‘lim | Mavzu | Dars | Misol | Moslashtirish | Alohida savol | Manba |\n|---|---|---|---|---:|---:|---:|---|\n" +
    rows.join("\n") +
    "\n",
);
const audit = readFileSync("CONTENT_AUDIT.md", "utf8").split(
  "<!-- auto -->",
)[0];
writeFileSync(
  "CONTENT_AUDIT.md",
  audit +
    "<!-- auto -->\n\n## JSON bo‘yicha hisob\n\n" +
    [
      "Darslar soni — " + lessons.length + ".",
      "Bankda " +
        total +
        " topshiriq. Shundan " +
        count +
        " ta tasniflash, " +
        lessons.length +
        " ta moslashtirish va " +
        questions.length +
        " ta boshqa savol. Dekabr variantlarida yana " +
        extra.length +
        " ta izohli topshiriq bor.",
      "Bankdan tashqari " +
        labs.length +
        " vositada " +
        labs.reduce((n, l) => n + l.examples.length, 0) +
        " ta mashq, " +
        books.length +
        " ta asarda " +
        books.reduce((n, b) => n + b.quiz.length, 0) +
        " ta savol.",
      "Esse uchun " +
        (read("writing").prompts.length + variants.length) +
        " ta mavzu va bitta tahlilli namuna.",
    ]
      .map((x) => "- " + x)
      .join("\n") +
    "\n",
);
console.log({
  dars: lessons.length,
  mavzu: topics.length,
  misol: count,
  alohida: questions.length + extra.length,
  bank: total,
});
