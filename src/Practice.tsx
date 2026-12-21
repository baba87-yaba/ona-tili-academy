import { DecemberLink, Passage, blockQuestions } from "./December";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { lessons, lookup } from "./catalog";
import {
  bank,
  levels,
  correct,
  partCorrect,
  record,
  shuffle,
  forLesson,
  due,
  type Question,
} from "./bank";
import { go, title, percent, type Props } from "./core";
export const disclaimer = (
  <small>
    Mualliflik mashqlari ekspert tekshiruvidan o‘tmagan. Ochiq savollarda javob
    kalitga solishtiriladi. Muqobil to‘g‘ri javob tanilmasligi mumkin.
  </small>
);
export function Answer({
  q,
  value,
  set,
  locked = false,
}: {
  q: Question;
  value: string[];
  set: (a: string[]) => void;
  locked?: boolean;
}) {
  function put(i: number, x: string) {
    const a = [...value];
    a[i] = x;
    set(a);
  }
  return (
    <div className="stack">
      <small>
        {q.kind} · {levels[q.level]} ·{" "}
        {q.dec ? q.dec.no + "-topshiriq" : title(q.lesson)}
      </small>
      <Passage q={q} />
      <h2 className="prompt">{q.prompt}</h2>
      {q.labels.map((label, i) =>
        !q.options.length ? (
          <label key={i}>
            {label}
            <input
              value={value[i] || ""}
              onChange={(e) => put(i, e.target.value)}
              disabled={locked}
              autoComplete="off"
            />
          </label>
        ) : q.key.length > 1 ? (
          <label key={i}>
            {label}
            <select
              disabled={locked}
              value={value[i] || ""}
              onChange={(e) => put(i, e.target.value)}
            >
              <option value="">Tanlang</option>
              {q.options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
        ) : (
          <div className="options" key={i}>
            {q.options.map((o, j) => (
              <button
                disabled={locked}
                aria-pressed={value[0] === o}
                className="list"
                key={o}
                onClick={() => put(0, o)}
              >
                <b>{String.fromCharCode(65 + j)}</b>
                {o}
                {value[0] === o && <Check />}
              </button>
            ))}
          </div>
        ),
      )}
    </div>
  );
}
export function Feedback({ q, a }: { q: Question; a: string[] }) {
  return (
    <div role="status" className={"feedback " + (correct(q, a) ? "" : "bad")}>
      <h3>{correct(q, a) ? "To‘g‘ri!" : "Javobni tahlil qilamiz"}</h3>
      {q.key.map((k, i) => (
        <p key={i}>
          <b>
            {q.key.length > 1 && (partCorrect(q, i, a[i]) ? "✓ " : "✕ ")}
            {q.labels[i]} — {k}
          </b>{" "}
          Sizning javobingiz — {a[i] || "berilmagan"}. {q.hints?.[i]}
        </p>
      ))}
      {q.why.map((t, i) => (
        <p key={i}>
          {q.options[i] && (
            <b>
              {q.options[i]}
              {q.key.length === 1 &&
                (q.key[0] === q.options[i] ? " ✓" : " ✕")}{" "}
            </b>
          )}
          {t}
        </p>
      ))}
      <a className="link" href={"#lesson/" + q.lesson}>
        Darsga o‘tish <ArrowRight />
      </a>
    </div>
  );
}
export function Review({
  qs,
  answers,
}: {
  qs: Question[];
  answers: Record<string, string[]>;
}) {
  const right = qs.filter((q) => correct(q, answers[q.id])).length;
  return (
    <div className="stack">
      <h2>
        {right} / {qs.length} to‘g‘ri · {percent(right, qs.length)}%
      </h2>
      <p>Bu mashq natijasi. Sertifikat bali hisoblanmaydi.</p>
      <details>
        <summary>Mavzular bo‘yicha natija</summary>
        {[...new Set(qs.map((q) => q.lesson))].map((l) => {
          const subset = qs.filter((q) => q.lesson === l);
          return (
            <p key={l}>
              {title(l)} —{" "}
              {subset.filter((q) => correct(q, answers[q.id])).length} /{" "}
              {subset.length}
            </p>
          );
        })}
      </details>
      {qs.map((q, i) => (
        <details key={q.id}>
          <summary>
            {correct(q, answers[q.id]) ? "✓" : "✕"} {i + 1}. {q.prompt}
          </summary>
          <Passage q={q} />
          <Feedback q={q} a={answers[q.id] || []} />
        </details>
      ))}
    </div>
  );
}
export function Practice({
  s,
  patch,
  sub,
  final = false,
}: { final?: boolean } & Props) {
  const [topic, choose] = useState(""),
    [level, rank] = useState("2"),
    [count, setCount] = useState(10);
  const [qs, start] = useState<Question[]>(() =>
    sub.startsWith("dec-")
      ? blockQuestions(sub)
      : sub === "diagnostic"
        ? lessons
            .map((l) => forLesson(l.id)[(+l.id.split("-")[0] * 7 + 5) % 10])
            .filter(
              (q, i, all) =>
                all.findIndex(
                  (x) => x.lesson.split("-")[0] === q.lesson.split("-")[0],
                ) === i,
            )
        : sub === "errors"
          ? bank.filter((q) => s.records[q.id]?.wrong)
          : sub === "due"
            ? due(s)
            : lookup(sub)
              ? shuffle(
                  [
                    ...new Set([
                      ...due(s).filter((x) => x.lesson === sub),
                      ...shuffle(forLesson(sub), Date.now()),
                    ]),
                  ].slice(0, final ? 6 : 5),
                  Date.now(),
                )
              : [],
  );
  const [pos, next] = useState(0),
    [answers, save] = useState<Record<string, string[]>>({}),
    [checked, show] = useState(false);
  const q = qs[pos],
    v = answers[q?.id] || [];
  const filtered = bank.filter(
    (x) => (!topic || x.lesson === topic) && (!level || x.level === +level),
  );
  function advance() {
    next(pos + 1);
    show(false);
    scrollTo(0, 0);
  }
  function check() {
    patch(record(s, [q], answers));
    show(true);
    if (pos === qs.length - 1) {
      if (sub === "diagnostic") patch({ diagnosed: true });
      if (
        final &&
        !s.done.includes(sub) &&
        qs.filter((x) => correct(x, answers[x.id])).length >= 5
      )
        patch({ done: [...s.done, sub] });
    }
  }
  if (!qs.length)
    return (
      <section className="stack panel">
        <h1>Mashqlar</h1>
        <DecemberLink />
        {disclaimer}
        <label>
          Mavzu
          <select
            value={topic}
            onChange={(e) => {
              choose(e.target.value);
              if (
                level === "2" &&
                e.target.value &&
                !forLesson(e.target.value).some((q) => q.dec)
              )
                rank("");
            }}
          >
            <option value="">Barcha mavzular</option>
            {lessons.map((l) => (
              <option value={l.id} key={l.id}>
                {title(l.id)}
              </option>
            ))}
          </select>
        </label>
        <div className="row wrap">
          <label className="grow">
            Daraja
            <select value={level} onChange={(e) => rank(e.target.value)}>
              <option value="">Barcha darajalar</option>
              {levels.map((x, i) => (
                <option key={x} value={i}>
                  {x}
                </option>
              ))}
            </select>
          </label>
          <label className="grow">
            Savollar soni
            <select value={count} onChange={(e) => setCount(+e.target.value)}>
              {[5, 10, 15, 20, 30].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <p>
          {filtered.length} ta mashq mavjud. Avval takrorlash vaqti kelgan
          savollar beriladi.
        </p>
        <button
          className="primary"
          disabled={!filtered.length}
          onClick={() =>
            start(
              [
                ...new Set([
                  ...due(s).filter((x) => filtered.includes(x)),
                  ...shuffle(filtered, Date.now()),
                ]),
              ].slice(0, count),
            )
          }
        >
          {Math.min(count, filtered.length)} ta mashqni boshlash
        </button>
        <a href="#practice/diagnostic" className="link">
          Boshlang‘ich diagnostika
        </a>
      </section>
    );
  if (!q)
    return (
      <div className="panel stack">
        <h1>Mashg‘ulot yakuni</h1>
        {sub.startsWith("dec-") && <DecemberLink />}
        <Review qs={qs} answers={answers} />
        {final && (
          <p>
            {s.done.includes(sub)
              ? "Dars yakunlandi."
              : "Darsni yakunlash uchun 6 savoldan kamida 5 tasiga to‘g‘ri javob bering."}
          </p>
        )}
        <a href="#plan" className="primary">
          O‘quv rejam
        </a>
        <a className="link" href="#practice">
          Yangi mashg‘ulot
        </a>
      </div>
    );
  return (
    <div className="stack reading">
      <div className="row between">
        <h1>
          {final
            ? "Yakuniy test"
            : sub === "diagnostic"
              ? "Diagnostika"
              : "Mashqlar"}
        </h1>
        <b>
          {pos + 1} / {qs.length}
        </b>
      </div>
      <div className="panel stack">
        {final && (
          <small>Darsni yakunlash uchun kamida 5 ta to‘g‘ri javob kerak.</small>
        )}
        <Answer
          q={q}
          value={v}
          set={(a) => save({ ...answers, [q.id]: a })}
          locked={checked}
        />
        {checked ? (
          <>
            <Feedback q={q} a={v} />
            <button className="primary" onClick={advance}>
              {pos + 1 === qs.length ? "Natijani ko‘rish" : "Keyingi savol"}{" "}
              <ArrowRight />
            </button>
          </>
        ) : (
          <button
            className="primary"
            disabled={!q.key.every((_, i) => v[i]?.trim())}
            onClick={check}
          >
            Tekshirish
          </button>
        )}
      </div>
      {disclaimer}
    </div>
  );
}
