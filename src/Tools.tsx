import { useState } from "react";
import labs from "./data/labs.json";
import { type Props, go, title, day } from "./core";
import { equal } from "./bank";
export function Tools({ s, patch }: Props) {
  const [lab, id] = useState(0),
    [n, num] = useState(0),
    [values, change] = useState<string[]>([]),
    [checked, show] = useState(false);
  const l = labs[lab],
    [text, key, why] = l.examples[n],
    keys = key.split("|"),
    punct = text.includes("□"),
    tokens = text.split("□");
  const labels =
    l.labels ||
    (l.choices ? text.split(text.includes("|") ? "|" : " ") : ["Javob"]);
  const ok = keys.every((k, i) => equal(k, values[i] || ""));
  function reset(i: number, j: number) {
    id(i);
    num(j);
    change([]);
    show(false);
  }
  function select(i: number, label: string) {
    const opts = (l.opts?.[i] ?? l.choices)?.split("|");
    const props = {
      value: values[i] || "",
      disabled: checked,
      "aria-label": label,
      onChange: (e: { target: { value: string } }) => {
        const v = [...values];
        v[i] = e.target.value;
        change(v);
      },
    };
    return opts ? (
      <select {...props} className={"pick p" + opts.indexOf(values[i])}>
        <option value="">…</option>
        {opts.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    ) : (
      <input {...props} />
    );
  }
  return (
    <div className="stack">
      <h1>Tahlil vositalari</h1>
      <div className="tabs">
        {labs.map((x, i) => (
          <button key={i} aria-pressed={lab === i} onClick={() => reset(i, 0)}>
            {x.name}
          </button>
        ))}
      </div>
      <section className="stack panel">
        <h2>
          {l.name} · {n + 1} / {l.examples.length}
        </h2>
        <p>{l.task}</p>
        {punct ? (
          <div className="row wrap">
            {tokens.map((t, i) => (
              <span key={i}>
                {t}
                {i < keys.length && select(i, i + 1 + "-belgi")}
              </span>
            ))}
          </div>
        ) : (
          <>
            {(!l.choices || l.labels) && <h2>{text}</h2>}
            <div className="row wrap">
              {labels.map((label, i) => (
                <label className="grow" key={i}>
                  {label}
                  {select(i, label)}
                </label>
              ))}
            </div>
          </>
        )}
        {checked ? (
          <>
            <div className={"feedback " + (ok ? "" : "bad")}>
              <h3>
                {ok ? "To‘g‘ri!" : "Yechim"} {keys.join(" · ")}
              </h3>
              <p>{why}</p>
            </div>
            <button
              className="primary"
              onClick={() => reset(lab, (n + 1) % l.examples.length)}
            >
              Keyingi mashq
            </button>
          </>
        ) : (
          <button
            className="primary"
            disabled={!keys.every((_, i) => values[i]?.trim())}
            onClick={() => {
              show(true);
              patch({ days: { ...s.days, [day()]: (s.days[day()] || 0) + 1 } });
            }}
          >
            Tekshirish
          </button>
        )}
        <button className="link" onClick={() => go("lesson/" + l.lesson)}>
          Darsni o‘qish · {title(l.lesson)}
        </button>
        <small>
          Bu mashqlar tayyor misol va kalit bilan ishlaydi. Muqobil tahlillar
          tanilmasligi mumkin. Ekspert tekshiruvidan o‘tmagan.
        </small>
      </section>
    </div>
  );
}
