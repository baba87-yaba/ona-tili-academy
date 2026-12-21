import { useState } from "react";
import { Flag } from "lucide-react";
import { paper, questions, finish } from "./exam";
import { Answer, Review, disclaimer } from "./Practice";
import { clock, useClock, Editor, Criteria, prompts } from "./Essay";
import { words, type Props, type Paper } from "./core";
import { decemberStart } from "./bank";
import { Spec, variantName } from "./December";
export function Exam({ s, patch, sub }: Props) {
  const [variant, choose] = useState(
    +sub >= decemberStart && +sub <= prompts.length ? +sub : decemberStart,
  );
  const p = s.paper,
    remaining = useClock(p && !p.finished ? p.end : 0);
  if (!p)
    return (
      <div className="panel stack">
        <h1>Sinov imtihoni</h1>
        <h2>45 ta topshiriq · 180 daqiqa</h2>
        <label>
          To‘plam
          <select value={variant} onChange={(e) => choose(+e.target.value)}>
            {prompts
              .map((_, i) => i + 1)
              .sort(
                (a, b) =>
                  Number(b >= decemberStart) - Number(a >= decemberStart),
              )
              .map((n) => (
                <option key={n} value={n}>
                  {variantName(n)}
                </option>
              ))}
          </select>
        </label>
        {variant >= decemberStart ? (
          <>
            <p>
              1–17 · Til va adabiyot. 18–32 · Matn, jadval va g‘azal. 33–35 ·
              Moslashtirish. 36–44 · Ikki bandli ochiq savollar. 45 · Esse.
            </p>
            <p>
              2026-yil dekabr sessiyasi uchun mualliflik varianti. Haqiqiy
              imtihon savollari oldindan ma’lum emas.
            </p>
            <Spec />
          </>
        ) : (
          <p>
            Bu boshlang‘ich to‘plamda umumiy bank savollari aralashtirilgan.
            Dekabr tartibida mashq qilish uchun murakkab variantni tanlang.
          </p>
        )}
        <p>
          Sahifadan chiqsangiz ham vaqt to‘xtamaydi. Izohlar sinov oxirida
          ochiladi. Esseni o‘zingiz tekshirasiz.
        </p>
        <button
          className="primary"
          onClick={() => patch({ paper: paper(variant) })}
        >
          Sinovni boshlash
        </button>
        {disclaimer}
        <a
          className="link"
          target="_blank"
          rel="noreferrer"
          href="https://t.me/BaholashUz/12554"
        >
          Dekabr sessiyasi sanalari
        </a>
      </div>
    );
  const qs = questions(p),
    i = p.index,
    q = qs[i],
    key = q?.id || "essay",
    flag = p.flags.includes(key),
    v = p.answers[key] || [];
  function update(data: Partial<Paper>) {
    if (p && Date.now() < p.end) patch({ paper: { ...p, ...data } });
  }
  function jump(index: number) {
    update({ index });
    window.scrollTo(0, 0);
  }
  const completed =
    qs.filter((x) => x.key.every((_, j) => p.answers[x.id]?.[j]?.trim()))
      .length + Number(!!p.essay.trim());
  if (p.finished)
    return (
      <div className="stack">
        <h1>{variantName(p.variant)} natijasi</h1>
        <section className="panel stack">
          <Review qs={qs} answers={p.answers} />
          {disclaimer}
        </section>
        <section className="stack panel">
          <h2>Esse · {words(p.essay)} ta so‘z</h2>
          <b>{prompts[p.variant - 1]}</b>
          <p className="prompt">{p.essay || "Esse yozilmagan."}</p>
          {p.essay && (
            <a
              className="link"
              download="sinov-esse.txt"
              href={
                "data:text/plain;charset=utf-8," + encodeURIComponent(p.essay)
              }
            >
              Esseni yuklab olish
            </a>
          )}
        </section>
        <Criteria />
        <button
          className="primary"
          onClick={() => {
            if (
              confirm(
                "Ushbu sinov tafsilotlari va esse o‘chadi. Umumiy statistika saqlanadi. Yangi sinov tanlaysizmi?",
              )
            ) {
              patch({ paper: undefined });
              scrollTo(0, 0);
            }
          }}
        >
          Yangi sinov tanlash
        </button>
      </div>
    );
  return (
    <div className="stack">
      <div className="row between wrap">
        <h1>{variantName(p.variant)}</h1>
        <h2>{clock(remaining)}</h2>
      </div>
      <div className="numbers">
        {[...p.ids, "essay"].map((id, j) => (
          <button
            aria-label={j + 1 + "-topshiriq"}
            className={
              (p.flags.includes(id) ? "flagged " : "") +
              ((
                j === 44
                  ? p.essay.trim()
                  : qs[j].key.every((_, k) => p.answers[id]?.[k]?.trim())
              )
                ? "answered"
                : "")
            }
            aria-current={i === j}
            onClick={() => jump(j)}
            key={id}
          >
            {j + 1}
          </button>
        ))}
      </div>
      <section className="stack panel">
        <div className="row between wrap">
          <b>{i + 1} / 45</b>
          <button
            onClick={() =>
              update({
                flags: flag
                  ? p.flags.filter((k) => k !== key)
                  : [...p.flags, key],
              })
            }
          >
            <Flag fill={flag ? "#ffb54b" : "none"} />
            {flag ? "Belgini olish" : "Belgilash"}
          </button>
        </div>
        {q ? (
          <Answer
            key={key}
            q={q}
            value={v}
            set={(a) => update({ answers: { ...p.answers, [key]: a } })}
          />
        ) : (
          <Editor
            n={p.variant - 1}
            value={p.essay}
            save={(essay) => update({ essay })}
          />
        )}
        <div className="row between">
          <button
            className="secondary"
            disabled={!i}
            onClick={() => jump(i - 1)}
          >
            Oldingi
          </button>
          {i < 44 && (
            <button className="primary" onClick={() => jump(i + 1)}>
              Keyingi
            </button>
          )}
        </div>
      </section>
      <div className="row wrap between">
        <small>
          {completed} ta bajarildi · {p.flags.length} ta belgilandi
        </small>
        <button
          className="secondary"
          onClick={() => {
            if (
              confirm(
                "Javobsiz yoki chala topshiriqlar soni — " +
                  (45 - completed) +
                  ". Sinovni yakunlaysizmi?",
              )
            ) {
              patch(finish(s));
              scrollTo(0, 0);
            }
          }}
        >
          Sinovni yakunlash
        </button>
      </div>
    </div>
  );
}
