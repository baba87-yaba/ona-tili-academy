import { ArrowRight, BookOpenCheck } from "lucide-react";
import { decBank, decemberStart, type Question } from "./bank";
import type { State } from "./core";
import papers from "./data/december.json";
import guides from "./data/guides.json";
export const variantName = (n: number) =>
  n < decemberStart
    ? "Boshlang‘ich · " + n + "-to‘plam"
    : "Dekabr 2026 · " + (n - decemberStart + 1) + "-variant";
export function Spec() {
  return (
    <a
      className="link"
      href="https://api-portal.gov.uz/uploads/165/2026/12/16/69224172-09f6-7da7-58bf-f77afd0e4985_media_.pdf"
      target="_blank"
      rel="noreferrer"
    >
      Agentlik spetsifikatsiyasi · PDF
    </a>
  );
}
export function DecemberLink() {
  return (
    <a className="panel seasonal" href="#practice/december">
      <BookOpenCheck />
      <div className="grow">
        <b>Dekabr 2026 · Murakkab testlar</b>
        <small>Matn va jadval, asarlar tahlili, g‘azal va ochiq savollar</small>
      </div>
      <ArrowRight />
    </a>
  );
}
export function Passage({ q }: { q: Question }) {
  if (!q.dec || q.dec.no < 18 || q.dec.no > 32) return null;
  const i = Math.floor((q.dec.no - 18) / 5);
  const t = papers[q.dec.variant - decemberStart].texts[i];
  return (
    <details key={q.id} open className="passage">
      <summary>
        {18 + 5 * i}–{22 + 5 * i} · {t.title}
      </summary>
      <div className="stack">
        <p className="prompt">{t.body}</p>
        {t.table.length > 0 && (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {t.table[0].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.table.slice(1).map((row) => (
                  <tr key={row[0]}>
                    {row.map((v, j) => (
                      <td key={j}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <small>{t.note}</small>
      </div>
    </details>
  );
}
export function blockQuestions(sub: string) {
  const [, variant, first, last] = sub.split("-");
  return decBank.filter(
    (q) =>
      q.dec &&
      q.dec.variant === +variant &&
      q.dec.no >= +first &&
      q.dec.no <= +last,
  );
}
export function December({ s }: { s: State }) {
  return (
    <div className="stack reading">
      <h1>Dekabr 2026 · Murakkab testlar</h1>
      <section className="stack panel">
        <h2>2 ta variant · Har biri 45 topshiriq va 180 daqiqa</h2>
        <p>
          Savollar 2026-yil dekabr sessiyasi uchun Agentlik belgilagan mavzu va
          topshiriq turlari asosida tuzildi. Bular mualliflik mashqlari.
          Imtihonda aynan shu savollar tushishi kafolatlanmaydi. Ekspert
          tekshiruvidan o‘tmagan.
        </p>
        <div className="row wrap">
          <Spec />
          <a className="link" href="#books">
            Asarlar ro‘yxati
          </a>
        </div>
        {!s.paper && (
          <div className="row wrap">
            {papers.map((_, i) => (
              <a
                className={i === 0 ? "primary" : "secondary"}
                key={i}
                href={"#exam/" + (decemberStart + i)}
              >
                {i + 1}-variant · Sinov <ArrowRight />
              </a>
            ))}
          </div>
        )}
        {s.paper && (
          <a className="secondary" href="#exam">
            {variantName(s.paper.variant)} ·{" "}
            {s.paper.finished ? "Natijani ko‘rish" : "Sinovni davom ettirish"}
          </a>
        )}
      </section>
      <h2>Mavzu bo‘yicha tayyorgarlik</h2>
      <p>
        Har bir bo‘limda yechish usuli va izohli mashqlar bor. Mashqda javobni
        darhol tekshirasiz. Vaqtli sinovda izohlar yakunda ochiladi.
      </p>
      {guides.map((g) => (
        <section className="stack panel" key={g.first}>
          <small>
            {g.first}–{g.last} · {g.type}
          </small>
          <h2>{g.title}</h2>
          <p>{g.rule}</p>
          <details>
            <summary>Misolni tahlil qilish</summary>
            <p>{g.case}</p>
            <p>{g.method}</p>
            <p>
              <b>Ehtiyot bo‘ling. </b>
              {g.trap}
            </p>
          </details>
          <div className="row wrap">
            {papers.map((_, i) => {
              const sub = ["dec", decemberStart + i, g.first, g.last].join("-");
              const block = blockQuestions(sub);
              const hits = block.filter(
                (q) => s.records[q.id] && !s.records[q.id].wrong,
              ).length;
              return (
                <a key={i} className="secondary" href={"#practice/" + sub}>
                  {i + 1}-variant · {hits}/{block.length} <ArrowRight />
                </a>
              );
            })}
          </div>
        </section>
      ))}
      <section className="panel stack">
        <small>45 · Yozma savodxonlik</small>
        <h2>Esse</h2>
        <p>
          Har ikki qarashni o‘z dalili bilan tushuntiring. O‘z mezoningizni
          tanlab, qaysi sharoitda qaysi yechim ishlashini asoslang. Xulosani ilk
          savolga bog‘lang.
        </p>
        <div className="row wrap">
          {papers.map((_, i) => (
            <a key={i} className="link" href={"#essay/" + (decemberStart + i)}>
              {i + 1}-variant essesi <ArrowRight />
            </a>
          ))}
        </div>
      </section>
      <a className="primary" href="#exam">
        Sinov imtihoniga o‘tish <ArrowRight />
      </a>
    </div>
  );
}
