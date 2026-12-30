import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FORMATS, LINKS, STEPS } from "../data";
import { Arrow, FillText, Magnetic, Reveal, Tilt, useInView, useMotion, useScrollVar } from "../motion";
import WeightDemo from "./WeightDemo";

function Counter({ to }: { to: number }) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  const { still } = useMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (still) return setN(to);
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1400);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, still, to]);
  return (
    <span ref={ref} className="counter">
      <span className="sr-only">{to.toLocaleString("en-US")}</span>
      <span aria-hidden="true">{(still ? to : n).toLocaleString("en-US")}</span>
    </span>
  );
}

/* Three 64 × 64 slices = 12,288 weights. Each small square is one weight. */
function Slices() {
  const ref = useRef<HTMLCanvasElement[]>([]);
  useEffect(() => {
    ref.current.forEach((c, s) => {
      const g = c.getContext("2d");
      if (!g) return;
      c.width = c.height = 256;
      for (let i = 0; i < 64; i++)
        for (let j = 0; j < 64; j++) {
          const n = Math.sin((i + 1) * 12.9898 + (j + 1) * 78.233 + s * 37.7) * 43758.5453;
          g.fillStyle = `rgba(10,60,255,${0.07 + Math.pow(n - Math.floor(n), 2) * 0.93})`;
          g.fillRect(i * 4, j * 4, 3, 3);
        }
    });
  }, []);
  return (
    <figure className="slices">
      <div className="slice-row" role="img" aria-label="Diagram: three 64 by 64 grids, for query, key and value projections">
        {["Query", "Key", "Value"].map((name, i) => (
          <Reveal key={name} variant="clip" delay={i * 140} className="slice">
            <canvas
              ref={(el) => {
                if (el) ref.current[i] = el;
              }}
            />
            <p>
              <b>{name}</b> 64 × 64
            </p>
          </Reveal>
        ))}
      </div>
      <figcaption className="small">
        3 slices × 64 rows × 64 columns = 12,288 weights. The excerpt comes from the layer 0 self-attention projections of
        Qwen2.5-0.5B. Square shades here are decorative, not real values.
      </figcaption>
    </figure>
  );
}

function Workflow() {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-48% 0px -48% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="wrap grid-12 py-24">
      <div className="col-span-12 md:col-span-5">
        <div className="md:sticky md:top-28">
          <h3 className="h3">Edit, restore, export. Then check and save.</h3>
          <p className="body mt-5">
            The core of WeightLab is a short loop that keeps the original intact. The hosted app runs it as export, check,
            then save.
          </p>
          <div className="stepviz hidden md:block" aria-hidden="true">
            <span key={active} className="stepviz-n">
              {active + 1}
            </span>
            <span className="stepviz-t">{STEPS[active].key}</span>
            <div className="stepviz-track">
              {STEPS.map((s, i) => (
                <i key={s.key} className={i <= active ? "on" : ""} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <ol className="col-span-12 md:col-span-6 md:col-start-7">
        {STEPS.map((s, i) => (
          <li
            key={s.key}
            data-i={i}
            ref={(el) => {
              items.current[i] = el;
            }}
            className={`step ${active === i ? "on" : ""}`}
          >
            <Reveal>
              <p className="step-n">Step {i + 1} of 5</p>
              <h4>{s.title}</h4>
              <p className="body">{s.body}</p>
              <p className="footnote">{s.note}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function WeightLab() {
  const head = useScrollVar<HTMLDivElement>(1, 0);
  return (
    <section id="weightlab" className="relative scroll-mt-16" aria-labelledby="wl-title">
      {/* Opening spread */}
      <div ref={head} className="spread-blue">
        <span className="numeral" aria-hidden="true">
          01
        </span>
        <div className="wrap relative py-20 md:py-32">
          <p className="spread-kicker">Project one, the flagship</p>
          <h2 id="wl-title" className="giant">
            <Reveal as="span" variant="line">
              Weight
            </Reveal>
            <Reveal as="span" variant="line" delay={120} className="serif">
              Lab
            </Reveal>
          </h2>
          <div className="grid-12 mt-10 items-end">
            <p className="lede col-span-12 md:col-span-7">
              A tool for inspecting and editing neural-network model weights: see the numbers inside a model, change one,
              and keep a way back.
            </p>
            <div className="col-span-12 flex flex-wrap gap-3 md:col-span-5 md:justify-end">
              <Magnetic href={LINKS.demo} className="cta cta-white">
                Live demo <Arrow />
              </Magnetic>
              <Magnetic href={LINKS.repo} className="cta cta-line">
                Repository <Arrow />
              </Magnetic>
            </div>
          </div>
          <p className="version">
            Version <b>v0.3.0</b>, released as “Expert Zero”.{" "}
            <a className="ulink tap" href={LINKS.release} target="_blank" rel="noopener noreferrer">
              v0.3.0 release notes<span className="sr-only"> (opens in a new tab)</span>
            </a>
            . The live demo serves the current build, which may be newer.
          </p>
        </div>
      </div>

      {/* The number */}
      <div className="wrap py-24 md:py-36">
        <h3 className="bignum">
          <Counter to={12288} />
          <span className="bignum-tail">
            <span className="sr-only"> · </span>BF16 <span aria-hidden="true">·</span> <em>Qwen</em>
          </span>
        </h3>
        <div className="grid-12 mt-12">
          <div className="col-span-12 md:col-span-4">
            <p className="body">
              WeightLab opens with 12,288 trained BF16 weights from a Qwen model, ready to inspect and edit in the browser.
            </p>
            <p className="body mt-4">
              BF16 is a 16-bit floating-point format with a wide range and short precision. That is why every edit shows
              how the value rounds.
            </p>
            <p className="footnote mt-6">
              12,288 counts the weights in the built-in excerpt. It is not the hidden dimension of the model, and the
              excerpt cannot run inference.
            </p>
          </div>
          <div className="col-span-12 md:col-span-8">
            <Slices />
          </div>
        </div>
      </div>

      <div className="border-y border-ink">
        <Workflow />
      </div>

      <div className="lab-wrap">
        <div className="wrap py-16 md:py-28">
          <WeightDemo />
        </div>
      </div>

      {/* Formats */}
      <div className="wrap py-24 md:py-32">
        <h3 className="display">
          <FillText text="Four formats" />
        </h3>
        <p className="body mt-6">WeightLab exports and interoperates with four formats. Each has its own job.</p>
        <ul className="mt-12 grid gap-5 md:grid-cols-2">
          {FORMATS.map((f, i) => (
            <li key={f.id}>
              <Reveal delay={(i % 2) * 90} className="h-full">
                <Tilt className="format">
                  <p className="format-ext">{f.ext}</p>
                  <h4>{f.id}</h4>
                  <p className="format-use">{f.use}</p>
                  <p className="body">{f.detail}</p>
                </Tilt>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>

      {/* Expert Zero */}
      <div className="expert">
        <div className="wrap py-24 md:py-36">
          <p className="spread-kicker">A named capability inside WeightLab</p>
          <h3 className="expert-title">
            <Reveal as="span" variant="line">
              Expert
            </Reveal>
            <Reveal as="span" variant="line" delay={120} className="serif indent">
              Zero
            </Reveal>
          </h3>
          <div className="grid-12 mt-12">
            <p className="lede col-span-12 md:col-span-6">
              Some models route each input through one of many “expert” sub-networks. Expert Zero is where WeightLab works
              on one of them directly: inspect an expert’s weights, train a replacement shaped for a chosen slot, and
              compare it with the original.
            </p>
            <div className="col-span-12 md:col-span-5 md:col-start-8">
              <ExpertDiagram />
            </div>
          </div>
          <ol className="expert-steps">
            {[
              ["Inspect", "Look at the donor expert and the receiving slot before changing anything."],
              ["Compare", "Set the original and the new expert side by side and read the differences."],
              ["Apply or undo", "Work on a separate copy of the shard, so the original can be restored."],
            ].map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 100}>
                <h4>{t}</h4>
                <p>{d}</p>
              </Reveal>
            ))}
          </ol>
          <p className="footnote mt-10">
            The repository describes Expert Zero as experimental. Comparing expert outputs does not establish how a whole
            model will behave.
          </p>
        </div>
      </div>

      {/* Spec */}
      <div className="wrap py-24">
        <table className="spec">
          <caption>WeightLab at a glance</caption>
          <tbody>
            {[
              ["Model", "Qwen (the excerpt is from Qwen2.5-0.5B)"],
              ["Precision", "BF16"],
              ["Dimension", "12,288 weights in the excerpt (3 × 64 × 64)"],
              ["Formats", "SafeTensors, GGUF, ONNX, NumPy"],
              ["Version", "v0.3.0"],
              ["Status", "Public repository (Apache-2.0) with a live demo"],
            ].map(([k, v], i) => (
              <tr key={k} style={{ "--i": i } as CSSProperties}>
                <th scope="row">{k}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-10 flex flex-wrap gap-3">
          <Magnetic href={LINKS.demo} className="cta cta-blue">
            Live demo <Arrow />
          </Magnetic>
          <Magnetic href={LINKS.repo} className="cta cta-ink">
            Repository <Arrow />
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

function ExpertDiagram() {
  const [ref, inView] = useInView<HTMLElement>();
  return (
    <figure ref={ref} className={`diagram ${inView ? "in" : ""}`}>
      <svg viewBox="0 0 360 230" role="img" aria-label="Diagram: an input passes a router into one selected expert among several">
        <path pathLength="1" d="M20 115H92" />
        {[30, 87, 143, 200].map((y, i) => (
          <g key={y} className={i === 1 ? "pick" : ""}>
            <path pathLength="1" d={`M148 115C190 115 182 ${y} 224 ${y}`} />
            <rect x="224" y={y - 20} width="116" height="40" />
            <text x="282" y={y + 4}>
              {i === 1 ? "Selected expert" : "Expert"}
            </text>
          </g>
        ))}
        <circle cx="20" cy="115" r="6" />
        <rect x="92" y="95" width="56" height="40" />
        <text x="120" y="119">
          Router
        </text>
        <text x="28" y="142">
          Input
        </text>
      </svg>
      <figcaption>Schematic only. Slot count and layout vary by model.</figcaption>
    </figure>
  );
}
