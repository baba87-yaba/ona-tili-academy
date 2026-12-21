import { Personal, Cards } from "./Personal";
import { Exam } from "./Exam";
import { December } from "./December";
import { finish } from "./exam";
import { Essay } from "./Essay";
import { Books } from "./Books";
import { Tools } from "./Tools";
import { Practice } from "./Practice";
import { Course, LessonPage, Home } from "./Course";
import { lessons } from "./catalog";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  BookOpen,
  NotebookPen,
  ChartNoAxesColumn,
  BookMarked,
  Layers3,
  PenLine,
  Settings2,
  Search,
  Sun,
  Moon,
  Flame,
  Menu,
  X,
  ChevronDown,
  LibraryBig,
  ScanText,
  ClipboardCheck,
  Bookmark,
  CalendarCheck,
  UserRound,
} from "lucide-react";
import { day, go, norm, read, groups, topics, type State } from "./core";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/lora/index.css";
import "./style.css";
const links = [
  ["home", "Bosh sahifa", LayoutDashboard],
  ["course", "Darslar", BookOpen],
  ["practice", "Mashqlar", NotebookPen],
  ["exam", "Sinov imtihoni", ClipboardCheck],
  ["stats", "Natijalarim", ChartNoAxesColumn],
  ["tools", "Tahlil vositalari", ScanText],
  ["books", "Kutubxona", LibraryBig],
  ["essay", "Esse yozish", PenLine],
  ["cards", "Kartochkalar", Layers3],
  ["errors", "Xatolar daftari", BookMarked],
  ["saved", "Saqlanganlar", Bookmark],
  ["plan", "O‘quv rejam", CalendarCheck],
] as const;
function App() {
  const [s, set] = useState(read),
    [error, fail] = useState(false),
    [hash, route] = useState(location.hash),
    [menu, toggle] = useState(false),
    [q, search] = useState<string | null>(null);
  const [page, sub = ""] = (hash.slice(1) || "home").split("/");
  function patch(p: Partial<State>) {
    set((old) => ({ ...old, ...p }));
  }
  useEffect(() => {
    try {
      localStorage.setItem("onatili.v1", JSON.stringify(s));
    } catch {
      fail(true);
    }
    document.documentElement.classList.toggle("dark", s.dark);
  }, [s]);
  useEffect(() => {
    function change() {
      route(location.hash);
      toggle(false);
      search(null);
      window.scrollTo(0, 0);
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        search(null);
        toggle(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search("");
      }
    }
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", key);
    };
  }, []);
  let streak = 0;
  for (let i = s.days[day()] ? 0 : -1; s.days[day(i)]; i--) streak++;
  useEffect(() => {
    if (!s.paper || s.paper.finished) return;
    const expire = () =>
      set((old) =>
        old.paper && !old.paper.finished && Date.now() >= old.paper.end
          ? { ...old, ...finish(old) }
          : old,
      );
    const id = setTimeout(expire, Math.max(0, s.paper.end - Date.now()) + 5);
    window.addEventListener("focus", expire);
    return () => {
      clearTimeout(id);
      window.removeEventListener("focus", expire);
    };
  }, [s.paper?.end, s.paper?.finished]);
  const nav = (path: string) => {
    toggle(false);
    search(null);
    go(path);
  };
  const results = lessons
    .map((l) => {
      const [g, i] = l.id.split("-").map(Number);
      return { t: topics[g - 1][i - 1], g: g - 1, path: "lesson/" + l.id };
    })
    .filter((x) => norm(x.t + " " + groups[x.g]).includes(norm(q || "")));
  const props = { s, patch, sub };
  return (
    <>
      {menu && <div className="veil" onClick={() => toggle(false)} />}
      <aside className={menu ? "open" : ""}>
        <a className="logo" href="#home" onClick={() => toggle(false)}>
          <img src="./logo.svg" alt="" />
          <div>
            OnaTili<small>ACADEMY</small>
          </div>
        </a>
        <nav>
          {links.map(([path, t, I], i) => (
            <div key={path}>
              {[0, 5, 9].includes(i) && (
                <label>
                  {i === 0 ? "Asosiy" : i === 5 ? "Vositalar" : "Shaxsiy"}
                </label>
              )}
              <a
                onClick={() => toggle(false)}
                className={
                  path === page ||
                  (path === "course" && page === "lesson") ||
                  (path === "practice" && page === "test")
                    ? "active"
                    : ""
                }
                href={"#" + path}
              >
                <I />
                {t}
              </a>
            </div>
          ))}
        </nav>
        <a className="settings" href="#settings" onClick={() => toggle(false)}>
          <Settings2 />
          Sozlamalar
        </a>
      </aside>
      <div className="shell">
        <header>
          <button
            className="hamburger"
            aria-label="Menyu"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <button className="search" onClick={() => search("")}>
            <Search /> <span>Mavzu izlash...</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button
            className="streak"
            onClick={() => nav("stats")}
            title="Ketma-ket mashq qilingan kunlar"
          >
            <Flame />
            {streak} kun
          </button>
          <button
            className="square"
            onClick={() => patch({ dark: !s.dark })}
            aria-label="Rang rejimi"
          >
            {s.dark ? <Sun /> : <Moon />}
          </button>
          <button
            className="profile"
            aria-label="Profil"
            onClick={() => nav("settings")}
          >
            <b>{s.name ? s.name[0].toUpperCase() : <UserRound />}</b>
            <ChevronDown size={16} />
          </button>
        </header>
        <main>
          {error && (
            <p role="alert">
              Xotiraga saqlab bo‘lmadi. Muhim matnlarni nusxalab oling.
            </p>
          )}
          {page === "settings" ? (
            <section className="panel stack">
              <h1>Sozlamalar</h1>
              <label>
                Ismingiz
                <input
                  maxLength={30}
                  value={s.name}
                  onChange={(e) => patch({ name: e.target.value })}
                />
              </label>
              <label>
                Kunlik mashqlar soni
                <select
                  value={s.goal}
                  onChange={(e) => patch({ goal: +e.target.value })}
                >
                  {[5, 10, 15, 20, 30, 50].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                Imtihon sanasi
                <input
                  type="date"
                  value={s.date}
                  onChange={(e) => patch({ date: e.target.value })}
                />
              </label>
              <p>
                O‘zgarishlar shu brauzerda avtomatik saqlanadi. Brauzer
                ma’lumotlari tozalansa, natijalar ham o‘chadi.
              </p>
              <button className="primary" onClick={() => go("home")}>
                Bosh sahifaga qaytish
              </button>
            </section>
          ) : page === "course" || page === "saved" ? (
            <Course saved={page === "saved"} s={s} sub={sub} />
          ) : page === "lesson" ? (
            <LessonPage {...props} />
          ) : page === "practice" && sub === "december" ? (
            <December s={s} />
          ) : page === "practice" || page === "test" ? (
            <Practice key={hash} {...props} final={page === "test"} />
          ) : page === "tools" ? (
            <Tools {...props} />
          ) : page === "books" ? (
            <Books {...props} />
          ) : page === "essay" ? (
            <Essay {...props} />
          ) : page === "exam" ? (
            <Exam key={hash} {...props} />
          ) : page === "cards" ? (
            <Cards {...props} />
          ) : ["stats", "errors", "plan"].includes(page) ? (
            <Personal s={s} view={page} />
          ) : (
            <Home {...props} />
          )}
        </main>
      </div>
      {q !== null && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) search(null);
          }}
        >
          <section role="dialog" aria-label="Qidiruv" className="panel finder">
            <div className="row">
              <Search />
              <input
                autoFocus
                aria-label="Mavzu izlash"
                value={q}
                onChange={(e) => search(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results.length) nav(results[0].path);
                }}
                placeholder="Mavzu izlash..."
              />
              <button aria-label="Yopish" onClick={() => search(null)}>
                <X />
              </button>
            </div>
            {results.length ? (
              results.map((x) => (
                <button className="list" key={x.t} onClick={() => nav(x.path)}>
                  {x.t}
                  <small>{groups[x.g]}</small>
                </button>
              ))
            ) : (
              <p>Mavzu topilmadi.</p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
