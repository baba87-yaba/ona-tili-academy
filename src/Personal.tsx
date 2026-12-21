import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { day, percent, title, type Props, type State } from "./core";
import { Passage } from "./December";
import { bank, due, forLesson, shuffle } from "./bank";
import { lessons } from "./catalog";
import { Feedback } from "./Practice";
export function Cards({ s, patch }: Props) {
  const [cards, set] = useState(() =>
    shuffle(
      lessons.flatMap((l) =>
        l.items.map(([x, c, hint], i) => ({
          id: l.id + "_" + i,
          q: l.ask,
          x,
          c,
          reason: [hint, l.classes[c]].filter(Boolean).join(" "),
          lesson: l.id,
        })),
      ),
      Date.now(),
    )
      .filter((k) => (s.cards[k.id]?.due || 0) <= Date.now())
      .sort((a, b) => Number(!s.cards[a.id]) - Number(!s.cards[b.id])),
  );
  const [open, flip] = useState(false);
  const card = cards[0];
  function rate(ok: boolean) {
    const level = ok ? Math.min(5, (s.cards[card.id]?.level || 0) + 1) : 0;
    patch({
      cards: {
        ...s.cards,
        [card.id]: {
          level,
          due: Date.now() + [0, 1, 3, 7, 14, 30][level] * 86400000,
        },
      },
    });
    set(ok ? cards.slice(1) : [...cards.slice(1, 4), card, ...cards.slice(4)]);
    flip(false);
  }
  return (
    <div className="stack">
      <h1>Kartochkalar</h1>
      <p>
        Eslangan kartochka 1, 3, 7, 14 yoki 30 kundan so‘ng qaytadi. Qiyin
        kartochkani shu mashg‘ulotda takrorlaysiz.
      </p>
      {!card ? (
        <p>Bugungi barcha kartochkalarni ko‘rib chiqdingiz.</p>
      ) : (
        <>
          <div className="panel stack flash">
            <small>
              {title(card.lesson)} · {cards.length} ta qoldi
            </small>
            <b>{card.q}</b>
            <h1>{card.x}</h1>
            {open ? (
              <>
                <h2>{card.c}</h2>
                <p>{card.reason}</p>
                <div className="row wrap">
                  <button className="secondary" onClick={() => rate(false)}>
                    <RotateCcw />
                    Yana ko‘rish
                  </button>
                  <button className="primary" onClick={() => rate(true)}>
                    Esladim <ArrowRight />
                  </button>
                </div>
              </>
            ) : (
              <button className="primary" onClick={() => flip(true)}>
                Javobni ochish
              </button>
            )}
          </div>
          <small>
            Kartochkalar ekspert tekshiruvidan o‘tmagan. O‘z bahongiz test
            natijasiga qo‘shilmaydi.
          </small>
        </>
      )}
    </div>
  );
}
export function mastery(s: State) {
  return lessons.map((l) => {
    const rs = forLesson(l.id)
      .map((q) => s.records[q.id])
      .filter(Boolean);
    const n = rs.reduce((a, b) => a + b.total, 0),
      h = rs.reduce((a, b) => a + b.hits, 0);
    return { id: l.id, n, h, score: percent(h, n) };
  });
}
export function Personal({ s, view }: { s: State; view: string }) {
  const results = mastery(s),
    n = results.reduce((a, b) => a + b.n, 0),
    right = results.reduce((a, b) => a + b.h, 0);
  const mistakes = bank.filter((q) => s.records[q.id]?.wrong);
  const weak = results
    .filter((x) => x.n && x.score < 80)
    .sort((a, b) => a.score - b.score);
  const todo = [
    ...new Set([
      ...weak.map((x) => x.id),
      ...lessons.filter((l) => !s.done.includes(l.id)).map((l) => l.id),
      ...results.map((x) => x.id),
    ]),
  ];
  const left = s.date
    ? Math.ceil(
        (new Date(s.date + "T00:00:00").getTime() - Date.now()) / 86400000,
      )
    : null;
  const repeats = due(s).length;
  if (view === "errors")
    return (
      <div className="stack">
        <h1>Xatolar daftari</h1>
        {mistakes.length ? (
          <>
            <p>
              Oxirgi urinishda xato qilingan yoki javobsiz qolgan{" "}
              {mistakes.length} ta savol. To‘g‘ri javobdan keyin savol bu
              ro‘yxatdan chiqadi.
            </p>
            <a className="primary" href="#practice/errors">
              Qayta ishlash
            </a>
            {mistakes.map((q) => (
              <details key={q.id} className="panel">
                <summary>{q.prompt}</summary>
                <Passage q={q} />
                <Feedback q={q} a={s.records[q.id].answer} />
              </details>
            ))}
          </>
        ) : (
          <>
            <p>
              Hozircha xato javoblar yo‘q. Testdan keyin xatolarni shu yerda
              tahlil qilishingiz mumkin.
            </p>
            <a className="primary" href="#practice">
              Test ishlash
            </a>
          </>
        )}
      </div>
    );
  if (view === "plan")
    return (
      <div className="stack">
        <h1>A+ uchun o‘quv rejam</h1>
        <div className="panel stack">
          <div className="row between wrap">
            <h2>
              {left === null
                ? "Imtihon sanasini belgilang"
                : left < 0
                  ? "Belgilangan sana o‘tgan"
                  : left === 0
                    ? "Imtihon bugun"
                    : "Imtihongacha " + left + " kun"}
            </h2>
            <a className="link" href="#settings">
              Sozlamalar
            </a>
          </div>
          <p>
            Bugun {s.days[day()] || 0} / {s.goal} ta mashq bajarildi. Reja xato
            ko‘p bo‘lgan mavzularni oldinga qo‘yadi.
          </p>
          {!s.diagnosed && (
            <a className="primary" href="#practice/diagnostic">
              Diagnostikani boshlash <ArrowRight />
            </a>
          )}
          {repeats > 0 && (
            <a className="secondary" href="#practice/due">
              {repeats} ta savolni takrorlash
            </a>
          )}
        </div>
        <h2>Keyingi mashg‘ulotlar</h2>
        {todo.slice(0, 5).map((id, i) => (
          <a className="list" key={id} href={"#lesson/" + id}>
            <span>
              {i + 1}. {title(id)}
            </span>
            <small>
              {weak.some((x) => x.id === id) ? "Mustahkamlash" : "Dars va test"}
            </small>
            <ArrowRight />
          </a>
        ))}
        <a className="list" href="#essay">
          6. Esse yozing va mezonlar bo‘yicha tekshiring <ArrowRight />
        </a>
        <a className="list" href="#exam">
          7. Sinov imtihonini ishlang <ArrowRight />
        </a>
        <p>
          Hafta oxirida xatolarni ko‘rib chiqing. Natijalar yangilanganda reja
          qayta tuziladi. Mashq foizi sertifikat darajasini kafolatlamaydi.
        </p>
      </div>
    );
  return (
    <div className="stack">
      <h1>Natijalarim</h1>
      <div className="panel stack">
        <h2>
          {n
            ? right + " / " + n + " to‘g‘ri · " + percent(right, n) + "%"
            : "Hali baholangan javoblar yo‘q"}
        </h2>
        <p>
          {s.done.length} / {lessons.length} dars yakunlandi. Jami{" "}
          {Object.values(s.days).reduce((a, b) => a + b, 0)} ta mashq bajarildi.
        </p>
        <small>
          Aniqlik faqat bankdagi urinishlardan hisoblanadi. Imtihondagi javobsiz
          savollar xato hisoblanadi. Dars testida 6 tadan 5 tasi to‘g‘ri bo‘lsa,
          dars yakunlanadi.
        </small>
        <a className="primary" href="#plan">
          Shaxsiy reja
        </a>
      </div>
      <h2>Oxirgi 7 kun</h2>
      <div className="panel history">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i}>
            <small>
              {day(i - 6)
                .split("-")
                .reverse()
                .slice(0, 2)
                .join(".")}
            </small>
            <b>{s.days[day(i - 6)] || 0}</b>
          </div>
        ))}
      </div>
      {n > 0 && (
        <>
          <h2>Mavzu bo‘yicha aniqlik</h2>
          <p>
            80% dan past natijali mavzular takrorlashga tavsiya qilinadi. Kam
            sonli javoblar dastlabki taxmin beradi.
          </p>
          {results
            .filter((r) => r.n)
            .sort((a, b) => a.score - b.score)
            .map((r) => (
              <a key={r.id} href={"#practice/" + r.id} className="list">
                <span className="grow">
                  {title(r.id)}
                  <small style={{ display: "block" }}>
                    {r.score < 80 ? "Takrorlash" : "Kuchli tomon"} · {r.h} /{" "}
                    {r.n}
                  </small>
                </span>
                <div className="progress">
                  <i style={{ width: r.score + "%" }} />
                </div>
                {r.score}%
              </a>
            ))}
        </>
      )}
      <a href="#errors" className="link">
        Xatolar daftari ({mistakes.length})
      </a>
    </div>
  );
}
