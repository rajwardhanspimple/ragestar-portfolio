import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { FORMATS, type FormatId } from "../data";
import { useMotion } from "../motion";

/* Illustrative only. Synthetic numbers, no files are read or written. */

// Round a number to bfloat16 precision (round half to even).
const f32 = new Float32Array(1);
const u32 = new Uint32Array(f32.buffer);
function toBF16(v: number) {
  f32[0] = v;
  const x = u32[0];
  const lsb = (x >>> 16) & 1;
  u32[0] = ((x + 0x7fff + lsb) & 0xffff0000) >>> 0;
  return { value: f32[0], bits: u32[0] >>> 16 };
}

const SIZE = 6;
const ORIGINAL = Array.from({ length: SIZE * SIZE }, (_, i) => {
  const s = Math.sin((i + 3) * 91.7) * 4375.85;
  return toBF16((s - Math.floor(s)) * 1.6 - 0.8).value;
});

type Stage = "Edit" | "Restore" | "Export" | "Check" | "Save";
const FLOW: Stage[] = ["Edit", "Restore", "Export", "Check", "Save"];

// Read a 16-bit BF16 pattern back as a number.
function fromBits(bits: number) {
  u32[0] = (bits << 16) >>> 0;
  return f32[0];
}

// Eight equal buckets from −0.8 to 0.8; values outside land in the end buckets.
const bucket = (list: number[]) => {
  const out = Array(8).fill(0) as number[];
  list.forEach((v) => out[Math.min(7, Math.max(0, Math.floor((v + 0.8) / 0.2)))]++);
  return out;
};

const pos = (i: number) => `row ${Math.floor(i / SIZE)}, column ${i % SIZE}`;
const fmt = (v: number) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(2);

export default function WeightDemo() {
  const { still } = useMotion();
  const [values, setValues] = useState(ORIGINAL);
  const [sel, setSel] = useState(14);
  const [hover, setHover] = useState<number | null>(null);
  const [draft, setDraft] = useState(String(ORIGINAL[14]));
  const [format, setFormat] = useState<FormatId>("SafeTensors");
  const [copy, setCopy] = useState<{ data: number[]; format: FormatId; checked: boolean } | null>(null);
  const [stage, setStage] = useState<Stage>("Edit");
  const [log, setLog] = useState<string[]>(["Ready. Synthetic 6 × 6 sample loaded."]);
  const [running, setRunning] = useState(false);
  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const logBox = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const edited = values.flatMap((v, i) => (v !== ORIGINAL[i] ? [i] : []));
  const say = (m: string) => setLog((l) => [...l.slice(-30), m]);

  useEffect(() => {
    logBox.current?.scrollTo({ top: logBox.current.scrollHeight });
  }, [log]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const select = (i: number) => {
    setSel(i);
    setDraft(String(values[i]));
  };

  const write = (i: number, raw: number) => {
    const r = toBF16(raw);
    setValues((v) => v.map((x, k) => (k === i ? r.value : x)));
    setDraft(String(r.value));
    setStage("Edit");
    const rounded = r.value !== raw ? ` (typed ${raw}, rounded to BF16)` : "";
    say(`Edit: ${pos(i)} is now ${r.value}${rounded}.`);
  };

  const apply = () => {
    if (running) return;
    const n = Number(draft);
    if (draft.trim() === "" || !Number.isFinite(n) || Math.abs(n) > 1000)
      return say("Edit not applied. Enter a number between −1000 and 1000.");
    write(sel, n);
  };

  const flip = (bit: number) => {
    const next = fromBits(toBF16(values[sel]).bits ^ (1 << bit));
    if (!Number.isFinite(next) || Math.abs(next) > 1000)
      return say(`Bit ${bit} not flipped: the result would leave this demo's range of −1000 to 1000.`);
    write(sel, next);
  };

  const restore = () => {
    setStage("Restore");
    if (values[sel] === ORIGINAL[sel]) return say(`Restore: ${pos(sel)} already holds its original value.`);
    setValues((v) => v.map((x, k) => (k === sel ? ORIGINAL[k] : x)));
    setDraft(String(ORIGINAL[sel]));
    say(`Restore: ${pos(sel)} is back to ${ORIGINAL[sel]}. Other edits are untouched.`);
  };

  const restoreAll = () => {
    setValues(ORIGINAL);
    setDraft(String(ORIGINAL[sel]));
    setStage("Restore");
    say("Restore all: every value matches the original again.");
  };

  const doExport = (data = values) => {
    setStage("Export");
    setCopy({ data: [...data], format, checked: false });
    say(`Export: made an in-memory copy labelled ${format}.`);
  };

  const check = () => {
    setStage("Check");
    if (!copy) return say("Check needs a copy first. Choose Export copy.");
    const bad = copy.data.filter((v, i) => toBF16(v).bits !== toBF16(values[i]).bits).length;
    if (bad) return say(`Check failed: ${bad} value(s) changed since export. Export again.`);
    setCopy({ ...copy, checked: true });
    say(`Check passed: all ${copy.data.length} BF16 values in the copy match the grid.`);
  };

  const save = () => {
    setStage("Save");
    if (!copy?.checked) return say("Save needs a checked copy. Export, then check.");
    if (copy.data.some((v, i) => v !== values[i])) return say("Save held: the grid changed after the check. Export again.");
    say(`Save: ${copy.format} copy marked as saved. This demo writes no file.`);
  };

  const runAll = () => {
    timers.current.forEach(clearTimeout);
    setRunning(true);
    const next = [...values];
    const changed = toBF16(next[sel] === -0.5 ? 0.5 : -0.5).value;
    const snapshot = next.map((x, k) => (k === sel ? changed : x));
    const target = sel;
    const steps = [
      () => write(target, changed),
      () => {
        setStage("Restore");
        say("Restore: the original is still held, so this edit can be undone at any point.");
      },
      () => doExport(snapshot),
      () => {
        setStage("Check");
        setCopy((c) => c && { ...c, checked: true });
        say(`Check passed: all ${snapshot.length} BF16 values in the copy match the grid.`);
      },
      () => {
        setStage("Save");
        say(`Save: ${format} copy marked as saved. This demo writes no file.`);
        setRunning(false);
      },
    ];
    steps.forEach((fn, i) => timers.current.push(window.setTimeout(fn, still ? 0 : i * 900)));
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const map: Record<string, number> = {
      ArrowLeft: i % SIZE ? i - 1 : i,
      ArrowRight: i % SIZE < SIZE - 1 ? i + 1 : i,
      ArrowUp: i >= SIZE ? i - SIZE : i,
      ArrowDown: i < SIZE * (SIZE - 1) ? i + SIZE : i,
      Home: i - (i % SIZE),
      End: i - (i % SIZE) + SIZE - 1,
    };
    if (e.key in map) {
      e.preventDefault();
      select(map[e.key]);
      cells.current[map[e.key]]?.focus();
    }
  };

  const shown = hover ?? sel;
  const bits = toBF16(values[sel]).bits;
  const now = bucket(values);
  const was = bucket(ORIGINAL);
  const top = Math.max(...now, ...was);

  return (
    <div className="lab" role="group" aria-labelledby="lab-title">
      <div className="lab-head">
        <h3 id="lab-title">Try the workflow</h3>
        <p>
          <strong>Illustrative demo, not the WeightLab app.</strong> The numbers are synthetic and no file is read or
          written.
        </p>
      </div>

      <ol className="lab-flow" aria-label="Workflow stage">
        {FLOW.map((s) => (
          <li key={s} aria-current={s === stage ? "step" : undefined}>
            {s}
          </li>
        ))}
      </ol>

      <div className="lab-body">
        <div className="lab-gridside">
          <p id="grid-help" className="small">
            Select a square to edit it. Arrow keys move around. A corner mark means edited.
          </p>
          <div role="grid" aria-label="Sample weight values" aria-describedby="grid-help" className="wgrid">
            {Array.from({ length: SIZE }, (_, r) => (
              <div role="row" key={r}>
                {values.slice(r * SIZE, r * SIZE + SIZE).map((v, c) => {
                  const i = r * SIZE + c;
                  const a = Math.min(1, Math.abs(v) / 0.8);
                  return (
                    <div role="gridcell" key={c} aria-selected={i === sel}>
                      <button
                        ref={(el) => {
                          cells.current[i] = el;
                        }}
                        tabIndex={i === sel ? 0 : -1}
                        className={`cell ${i === sel ? "sel" : ""} ${v !== ORIGINAL[i] ? "edited" : ""} ${a > 0.55 ? "dark" : ""}`}
                        style={{ background: a > 0.55 ? `rgb(10 60 255 / ${0.8 + a * 0.2})` : `rgb(10 60 255 / ${a * 0.32})` }}
                        aria-label={`${fmt(v)} at ${pos(i)}${v !== ORIGINAL[i] ? ", edited" : ""}`}
                        onClick={() => select(i)}
                        onKeyDown={(e) => onKey(e, i)}
                        onPointerEnter={() => setHover(i)}
                        onPointerLeave={() => setHover(null)}
                      >
                        {fmt(v)}
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="readout small">
            {hover !== null ? "Hovering" : "Selected"} {pos(shown)}: <b>{values[shown]}</b>, stored bits{" "}
            <b>0x{toBF16(values[shown]).bits.toString(16).padStart(4, "0").toUpperCase()}</b>
          </p>

          <div className="bits" role="group" aria-label={`The 16 bits of the value at ${pos(sel)}. Press a bit to flip it.`}>
            <p className="label">Flip a bit: 1 sign, 8 exponent, 7 mantissa</p>
            <div className="bit-row">
              {Array.from({ length: 16 }, (_, k) => {
                const bit = 15 - k;
                const on = (bits >> bit) & 1;
                const part = bit === 15 ? "sign" : bit >= 7 ? "exponent" : "mantissa";
                return (
                  <button
                    key={bit}
                    className={`bit bit-${part}`}
                    aria-pressed={!!on}
                    aria-label={`Bit ${bit}, ${part}, ${on}`}
                    disabled={running}
                    onClick={() => flip(bit)}
                  >
                    {on}
                  </button>
                );
              })}
            </div>
          </div>

          <figure className="histo">
            <figcaption className="label">Spread of the 36 sample values: solid is now, outline is original</figcaption>
            <div
              className="histo-bars"
              role="img"
              aria-label={`Counts per bucket from −0.8 to 0.8, now: ${now.join(", ")}. Original: ${was.join(", ")}.`}
            >
              {now.map((n, i) => (
                <span key={i}>
                  <i style={{ transform: `scaleY(${n / top})` }} />
                  <em style={{ height: `${(was[i] / top) * 100}%` }} />
                </span>
              ))}
            </div>
            <p className="histo-axis small" aria-hidden="true">
              <span>−0.8</span>
              <span>0</span>
              <span>0.8</span>
            </p>
          </figure>
        </div>

        <div className="lab-controls">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              apply();
            }}
          >
            <label htmlFor="wval" className="small">
              New value for {pos(sel)} (original {ORIGINAL[sel]})
            </label>
            <div className="editor">
              <button type="button" disabled={running} className="btn" aria-label="Decrease by 0.1" onClick={() => write(sel, values[sel] - 0.1)}>
                −
              </button>
              <input id="wval" inputMode="decimal" value={draft} onChange={(e) => setDraft(e.target.value)} />
              <button type="button" disabled={running} className="btn" aria-label="Increase by 0.1" onClick={() => write(sel, values[sel] + 0.1)}>
                +
              </button>
              <button type="submit" disabled={running} className="btn btn-solid">
                Apply edit
              </button>
            </div>
          </form>

          <fieldset>
            <legend className="small">Export format</legend>
            <div className="chips">
              {FORMATS.map((f) => (
                <label key={f.id} className="chip">
                  <input type="radio" name="format" checked={format === f.id} onChange={() => setFormat(f.id)} />
                  <span>{f.id}</span>
                </label>
              ))}
            </div>
            <p className="small mt-3 min-h-[5.5em]">{FORMATS.find((f) => f.id === format)!.detail}</p>
          </fieldset>

          <div className="actions">
            <button className="btn" onClick={restore} disabled={running}>
              Restore value
            </button>
            <button className="btn" onClick={restoreAll} disabled={running || !edited.length}>
              Restore all
            </button>
            <button className="btn" onClick={() => doExport()} disabled={running}>
              Export copy
            </button>
            <button className="btn" onClick={check} disabled={running}>
              Check copy
            </button>
            <button className="btn" onClick={save} disabled={running}>
              Save copy
            </button>
            <button className="btn btn-solid" onClick={runAll} disabled={running}>
              {running ? "Running…" : "Run whole workflow"}
            </button>
          </div>
        </div>
      </div>

      <div className="lab-log">
        <p className="small">
          Status log. Edited values: <b>{edited.length}</b>. Copy:{" "}
          <b>{!copy ? "none" : copy.checked ? "checked" : "not checked"}</b>.
        </p>
        <div ref={logBox} className="log-box" role="log" aria-live="polite" tabIndex={0} aria-label="Status log">
          <ol>
          {log.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
