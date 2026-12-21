import { decemberStart } from "./bank";
import guides from "./data/guides.json";
import { DecemberLink } from "./December";
import {
  ArrowRight,
  AudioLines,
  LibraryBig,
  BookOpen,
  CaseSensitive,
  ChevronRight,
  Clock3,
  ClipboardList,
  PenTool,
  Layers,
  Target,
  Pencil,
  Bookmark,
  Check,
  ArrowLeft,
  CalendarDays,
  MessagesSquare,
  Blocks,
  Languages,
  Network,
  Quote,
  Mic,
  Feather,
  BookText,
  FileSearch,
  PenLine,
  ArrowUpRight,
} from "lucide-react";
import { useEffect } from "react";
import { lessons, lookup, byGroup, mins, sourceUrl } from "./catalog";
import {
  day,
  go,
  groups,
  percent,
  title,
  type Props,
  type State,
} from "./core";
const icons = [
  AudioLines,
  CaseSensitive,
  BookText,
  MessagesSquare,
  Blocks,
  Languages,
  Network,
  Quote,
  Mic,
  Feather,
  LibraryBig,
  FileSearch,
  PenLine,
];
export function Modules({ s, limit = 13 }: { s: State; limit?: number }) {
  return (
    <div className="panel modules">
      {groups.slice(0, limit).map((name, i) => {
        const I = icons[i],
          ls = byGroup(i + 1),
          done = ls.filter((l) => s.done.includes(l.id)).length,
          v = percent(done, ls.length);
        return (
          <a key={i} href={"#course/" + (i + 1)}>
            <span className={"tile c" + (i % 4)}>
              <I />
            </span>
            <div className="grow">
              <b>{name}</b>
              <small>
                {done} / {ls.length} dars
              </small>
            </div>
            <div className="progress">
              <i style={{ width: v + "%" }} />
            </div>
            <small>{v}%</small>
            <ChevronRight />
          </a>
        );
      })}
    </div>
  );
}
const quick = [
  ["practice", "Test ishlash", "Mavzuli mashqlar", ClipboardList],
  ["exam", "Sinov imtihoni", "Vaqt bilan sinov", Target],
  ["essay", "Esse yozish", "Yozma mashq", PenTool],
  ["cards", "Kartochkalar", "Tezkor takrorlash", Layers],
] as const;
export function Home({ s }: Props) {
  const l =
      (!s.done.includes(s.last) && lookup(s.last)) ||
      lessons.find((x) => !s.done.includes(x.id)) ||
      lessons[0],
    g = +l.id.split("-")[0],
    n = s.days[day()] || 0;
  const date = new Date(),
    wk = (date.getDay() + 6) % 7;
  return (
    <div className="home">
      <div className="row between welcome">
        <h1>Assalomu alaykum{s.name ? ", " + s.name : ""}!</h1>
        <span className="row">
          <CalendarDays />
          {date.getDate()}-
          {
            [
              "yanvar",
              "fevral",
              "mart",
              "aprel",
              "may",
              "iyun",
              "iyul",
              "avgust",
              "sentabr",
              "oktabr",
              "noyabr",
              "dekabr",
            ][date.getMonth()]
          }
          , {date.getFullYear()}
        </span>
      </div>
      <section className="hero">
        <div className="tag">
          <BookOpen />
          Bugungi dars
        </div>
        <h2>{title(l.id)}</h2>
        <div className="row meta">
          {groups[g - 1]}
          <i />
          {byGroup(g).indexOf(l) + 1}-dars
          <i />
          <Clock3 />
          {mins(l)} daqiqa
        </div>
        <a className="primary" href={"#lesson/" + l.id}>
          {s.last === l.id ? "Davom etish" : "Darsni boshlash"}
          <ArrowRight />
        </a>
      </section>
      <DecemberLink />{" "}
      <div className="quick">
        {quick.map(([path, name, detail, I], i) => (
          <a className="panel" key={path} href={"#" + path}>
            <span className={"tile c" + i}>
              <I />
            </span>
            <div>
              <b>{name}</b>
              <small>{detail}</small>
            </div>
            <ArrowUpRight />
          </a>
        ))}
      </div>
      <div className="dash">
        <section>
          <div className="row between heading">
            <h2>O‘quv dasturi</h2>
            <a className="link" href="#course">
              Barchasi <ArrowRight />
            </a>
          </div>
          <Modules s={s} limit={5} />
        </section>
        <section>
          <div className="row between heading">
            <h2>Kunlik maqsad</h2>
            <a
              className="square"
              href="#settings"
              aria-label="Maqsadni o‘zgartirish"
            >
              <Pencil size={17} />
            </a>
          </div>
          <div className="panel goal">
            <div className="row">
              <div
                className="ring"
                style={{
                  background:
                    "conic-gradient(var(--main) " +
                    Math.min(100, percent(n, s.goal)) +
                    "%,var(--shade) 0)",
                }}
              >
                <b>
                  <Target />
                </b>
              </div>
              <div>
                <h2>
                  {n} <span>/ {s.goal} ta</span>
                </h2>
                <small>Bajarilgan mashqlar</small>
              </div>
            </div>
            <div className="week">
              {["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"].map((t, i) => (
                <div key={i} className={i === wk ? "today" : ""}>
                  {t}
                  <span className={s.days[day(i - wk)] ? "filled" : ""}>
                    {s.days[day(i - wk)] ? (
                      <Check />
                    ) : (
                      new Date(
                        date.getFullYear(),
                        date.getMonth(),
                        date.getDate() - wk + i,
                      ).getDate()
                    )}
                  </span>
                </div>
              ))}
            </div>
            <a href="#plan" className="secondary">
              O‘quv rejam <ArrowRight />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
export function Course({
  s,
  sub,
  saved = false,
}: {
  s: State;
  sub: string;
  saved?: boolean;
}) {
  const g = +sub,
    ls = saved ? lessons.filter((x) => s.saved.includes(x.id)) : byGroup(g);
  return (
    <div className="stack">
      <a className="link" href={g ? "#course" : "#home"}>
        <ArrowLeft />
        {g ? "Barcha bo‘limlar" : "Bosh sahifa"}
      </a>
      <h1>{saved ? "Saqlanganlar" : groups[g - 1] || "O‘quv dasturi"}</h1>
      {saved && !ls.length ? (
        <p>
          Darsdagi xatcho‘pni bosing. Saqlagan darslaringizni shu yerda topasiz.
        </p>
      ) : ls.length ? (
        ls.map((l, i) => (
          <a className="list" key={l.id} href={"#lesson/" + l.id}>
            <span>
              {s.done.includes(l.id) ? "✓" : i + 1}. {title(l.id)}
            </span>
            <small>{mins(l)} daqiqa</small>
            <ChevronRight />
          </a>
        ))
      ) : (
        <>
          <p>
            {lessons.length} ta dars · 13 bo‘lim. Dastur to‘ldirilmoqda.
            Materiallar ekspert tekshiruvidan o‘tmagan.
          </p>
          <DecemberLink />
          <Modules s={s} />
        </>
      )}
    </div>
  );
}
export function LessonPage({ s, patch, sub }: Props) {
  const l = lookup(sub),
    g = +sub.split("-")[0],
    saved = s.saved.includes(sub);
  useEffect(() => {
    if (l) patch({ last: sub });
  }, [sub]);
  if (!l) return <Course s={s} sub="" />;
  return (
    <article className="stack reading">
      <div className="row between">
        <a className="link" href={"#course/" + g}>
          <ArrowLeft />
          {groups[g - 1]}
        </a>
        <button
          aria-label="Darsni saqlash"
          aria-pressed={saved}
          onClick={() =>
            patch({
              saved: saved
                ? s.saved.filter((x) => x !== sub)
                : [...s.saved, sub],
            })
          }
        >
          <Bookmark fill={saved ? "currentColor" : "none"} />
          {saved ? "Saqlandi" : "Saqlash"}
        </button>
      </div>
      <div className="panel stack">
        <h1>{title(sub)}</h1>
        <small>{mins(l)} daqiqa · Ekspert tekshiruvidan o‘tmagan</small>
        <b className="note">{l.desc}</b>
        <h2>Qanday aniqlaymiz?</h2>
        {l.rule.split("\n").map((t) => (
          <p key={t}>{t}</p>
        ))}
        <h2>Chalkash holatlar</h2>
        <p>{l.trap}</p>
        {guides
          .filter((g) => g.ids.includes(sub))
          .map((g) => (
            <section className="stack" key={g.first}>
              <h2>Dekabr 2026 · {g.title}</h2>
              <p>{g.rule}</p>
              <p>{g.case}</p>
              <p>{g.method}</p>
              <b className="note">{g.trap}</b>
              <a
                className="link"
                href={
                  "#practice/dec-" +
                  decemberStart +
                  "-" +
                  g.first +
                  "-" +
                  g.last
                }
              >
                Murakkab mashq · {g.first}–{g.last}
              </a>
            </section>
          ))}
        <h2>Izohli misollar</h2>
        <p>{l.ask}</p>
        {l.items.map(([x, c, hint]) => (
          <details key={x}>
            <summary>{x}</summary>
            <p>
              <b>{c}.</b> {hint} {l.classes[c]}
            </p>
          </details>
        ))}
        <h2>Qisqa konspekt</h2>
        {Object.entries(l.classes).map(([k, v]) => (
          <p key={k}>
            <b>{k}.</b> {v}
          </p>
        ))}
        <a
          className="link"
          target="_blank"
          rel="noreferrer"
          href={sourceUrl(l.source)}
        >
          {l.source} <ArrowUpRight />
        </a>
        <div className="row wrap">
          <a className="secondary" href={"#practice/" + sub}>
            Mashq qilish
          </a>
          <a className="primary" href={"#test/" + sub}>
            Yakuniy test <ArrowRight />
          </a>
        </div>
      </div>
    </article>
  );
}
