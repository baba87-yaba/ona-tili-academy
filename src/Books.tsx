import { useState } from "react";
import books from "./data/books.json";
import { norm, day, type Props } from "./core";
export function Books({ s, patch }: Props) {
  const [n, set] = useState(0),
    [answers, save] = useState<string[]>([]),
    [done, check] = useState(false);
  const b = books[n];
  return (
    <div className="stack">
      <h1>Asarlar kutubxonasi</h1>
      <p>
        Darslik asosidagi tanlov.{" "}
        <a
          className="link"
          href="https://t.me/BaholashUz/8618"
          target="_blank"
          rel="noreferrer"
        >
          Agentlikning 36 asarlik ro‘yxati
        </a>{" "}
        bilan to‘liq solishtirilmagan.
      </p>
      <div className="tabs">
        {books.map((b, i) => (
          <button
            key={i}
            aria-pressed={n === i}
            onClick={() => {
              set(i);
              save([]);
              check(false);
            }}
          >
            {b.title}
          </button>
        ))}
      </div>
      <article className="panel stack reading">
        <h2>{b.title}</h2>
        <b>
          {b.author} · {b.genre}
        </b>
        <p>{b.plot}</p>
        {[
          [b.cast, "Qahramonlar"],
          [b.events, "Voqealar"],
          [b.theme, "G‘oya"],
          [b.style, "Badiiy tahlil"],
        ].map(([v, k]) => (
          <div key={k}>
            <h3>{k}</h3>
            <p>{v}</p>
          </div>
        ))}
        <small>
          Adabiyot, 7-sinf, 2017, {b.pages}-betlar. Tahlil va savollar ekspert
          tekshiruvidan o‘tmagan.
        </small>
        <h2>Asarni eslaysizmi?</h2>
        {b.quiz.map(([q, a, why], i) => (
          <div key={i}>
            <label>
              {q}
              <input
                disabled={done}
                value={answers[i] || ""}
                onChange={(e) => {
                  const v = [...answers];
                  v[i] = e.target.value;
                  save(v);
                }}
              />
            </label>
            {done && (
              <p>
                {norm(answers[i]) === norm(a) ? "✓" : "✕"} {a}. {why}
              </p>
            )}
          </div>
        ))}
        <button
          className="primary"
          disabled={!done && !b.quiz.every((_, i) => answers[i]?.trim())}
          onClick={() => {
            if (done) save([]);
            else
              patch({
                days: {
                  ...s.days,
                  [day()]: (s.days[day()] || 0) + b.quiz.length,
                },
              });
            check(!done);
          }}
        >
          {done ? "Qayta ishlash" : "Tekshirish"}
        </button>
      </article>
    </div>
  );
}
