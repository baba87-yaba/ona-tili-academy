import { useEffect, useState } from "react";
import writing from "./data/writing.json";
import { words, type Props } from "./core";
import { Timer } from "lucide-react";
import december from "./data/december.json";
export const prompts = [...writing.prompts, ...december.map((p) => p.essay)];
export function useClock(end: number) {
  const [now, set] = useState(Date.now);
  useEffect(() => {
    set(Date.now());
    if (!end) return;
    const timer = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [end]);
  return Math.max(0, Math.ceil((end - now) / 1000));
}
export function clock(n: number) {
  return [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
}
export function Editor({
  n,
  value,
  save,
}: {
  n: number;
  value: string;
  save: (v: string) => void;
}) {
  return (
    <>
      <h2>{prompts[n]}</h2>
      <p>
        Ikkala qarashni muhokama qiling. Fikringizni misollar bilan asoslab,
        xulosa chiqaring.
      </p>
      <textarea
        rows={14}
        aria-label="Esse matni"
        placeholder="Fikringizni yozing…"
        value={value}
        onChange={(e) => save(e.target.value)}
      />
      <div className="row between wrap">
        <b>{words(value)} ta so‘z</b>
        <small>Shu brauzerda avtomatik saqlanadi</small>
      </div>
    </>
  );
}
export function Criteria() {
  return (
    <div className="panel stack">
      <h2>O‘zingizni tekshiring</h2>
      <small>Mualliflik nazorat ro‘yxati. Rasmiy baho berilmaydi.</small>
      {writing.criteria.map((t) => (
        <label key={t} className="row">
          <input type="checkbox" />
          {t}
        </label>
      ))}
      <details>
        <summary>Agentlikning 2023-yilgi mezoni</summary>
        <p>
          O‘sha e’londa 12 bandning har biri 0–2 ball, jami 24 ball. 100 so‘zdan
          kam, ko‘chirilgan yoki mavzuga mos kelmagan esse uchun 2 ball,
          yozilmagan esse uchun 0 ball ko‘rsatilgan. Hozirgi tahrir
          tasdiqlanmadi.
        </p>
        <a
          className="link"
          href="https://t.me/BaholashUz/6187"
          target="_blank"
          rel="noreferrer"
        >
          E’lonni o‘qish
        </a>
      </details>
    </div>
  );
}
export function Essay({ s, patch, sub }: Props) {
  useEffect(() => {
    if (
      Number.isInteger(+sub) &&
      +sub > writing.prompts.length &&
      +sub <= prompts.length
    )
      patch({ topic: +sub - 1 });
  }, [sub]);
  const n = s.topic,
    remaining = useClock(s.deadline),
    v = s.drafts[n] || "";
  const [duration, change] = useState(45);
  return (
    <div className="stack">
      <h1>Esse yozish</h1>
      <section className="panel stack">
        <label>
          Mavzu
          <select value={n} onChange={(e) => patch({ topic: +e.target.value })}>
            {prompts.map((p, i) => (
              <option key={i} value={i}>
                {i + 1}. {p.slice(0, 49)}…
              </option>
            ))}
          </select>
        </label>
        <div className="row wrap">
          <Timer />
          {s.deadline ? (
            <b>{remaining ? clock(remaining) : "Vaqt tugadi"}</b>
          ) : (
            <select
              aria-label="Daqiqa"
              style={{ width: "auto" }}
              value={duration}
              onChange={(e) => change(+e.target.value)}
            >
              {[15, 30, 45, 60, 90].map((x) => (
                <option key={x} value={x}>
                  {x} daqiqa
                </option>
              ))}
            </select>
          )}
          <button
            className="secondary"
            onClick={() =>
              patch({
                deadline: s.deadline ? 0 : Date.now() + duration * 60000,
              })
            }
          >
            {s.deadline ? "Taymerni bekor qilish" : "Taymerni boshlash"}
          </button>
        </div>
        <Editor
          n={n}
          value={v}
          save={(v) => patch({ drafts: { ...s.drafts, [n]: v } })}
        />
        {v && (
          <a
            className="link"
            download={"esse-" + (n + 1) + ".txt"}
            href={
              "data:text/plain;charset=utf-8," +
              encodeURIComponent(prompts[n] + "\n\n" + v)
            }
          >
            Matnni yuklab olish
          </a>
        )}
      </section>
      <Criteria key={n} />
      <details className="panel reading">
        <summary>Namunaviy esse va tahlil · 1-mavzu</summary>
        <p>{writing.sample}</p>
        <h2>Tahlil</h2>
        <p>{writing.comment}</p>
        <small>Mualliflik namunasi ekspert tekshiruvidan o‘tmagan.</small>
      </details>
    </div>
  );
}
