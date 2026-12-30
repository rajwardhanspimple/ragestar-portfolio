import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { NAV } from "../data";
import { Arrow, Reveal, useScrollVar } from "../motion";

/* Sizes a single line of type so it spans its container exactly. */
function useFitLines() {
  const box = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const el = box.current!;
    const fit = () => {
      const lines = [...el.querySelectorAll<HTMLElement>("[data-line]")];
      const stacked = innerWidth < 640;
      const groups = stacked ? lines.map((l) => [l]) : [lines];
      for (const group of groups) {
        group.forEach((l) => (l.style.fontSize = "100px"));
        const total = group.reduce((s, l) => s + l.offsetWidth, 0);
        if (!total) continue;
        let size = (100 * (el.clientWidth - 4)) / total;
        if (!stacked) size = Math.min(size, innerHeight * 0.66);
        group.forEach((l) => (l.style.fontSize = `${size}px`));
      }
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return box;
}

export function Hero() {
  const title = useFitLines();
  const ref = useScrollVar<HTMLElement>(0, -1);
  const word = (text: string, from: number, cls: string) => (
    <span data-line className={`wm-word ${cls}`} aria-hidden="true">
      {text.split("").map((c, i) => (
        <span key={i} className="wm-mask">
          <span className="wm-letter" style={{ "--i": from + i } as CSSProperties}>
            {c}
          </span>
        </span>
      ))}
    </span>
  );
  return (
    <section ref={ref} id="top" className="hero" aria-labelledby="hero-title">
      <div className="wrap flex min-h-[calc(100svh-4rem)] flex-col justify-between gap-8 py-6">
        <dl className="meta-row">
          <div>
            <dt>Focus</dt>
            <dd>AI tooling and 3D for the web</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>BF16, SafeTensors, GGUF, ONNX, Three.js, Blender</dd>
          </div>
          <div>
            <dt>Selected work</dt>
            <dd>
              <a className="ulink tap" href="#weightlab">01 WeightLab</a> /{" "}
              <a className="ulink tap" href="#sceneport">02 ScenePort</a>
            </dd>
          </div>
        </dl>

        <h1 id="hero-title" ref={title} className="wordmark">
          <span className="sr-only">RageStar, the portfolio of Rajwardhan Pimple</span>
          {word("RAGE", 0, "wm-solid")}
          {word("STAR", 4, "wm-outline")}
        </h1>

        <div className="grid-12 items-end">
          <div className="col-span-12 md:col-span-4">
            <p className="hero-name">
              Rajwardhan
              <br />
              <em>Pimple</em>
            </p>
          </div>
          <div className="col-span-12 md:col-span-6">
            <p className="lede">
              I build tools that open up model weights for editing, and pipelines that carry Blender scenes to the web as
              editable Three.js.
            </p>
          </div>
          <div className="col-span-12 md:col-span-2 md:justify-self-end">
            <a href="#work" className="cue">
              <span>Scroll to the work</span>
              <Arrow down />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

const TICKER_A = ["BF16", "SafeTensors", "GGUF", "ONNX", "NumPy", "Qwen", "Expert Zero"];
const TICKER_B = ["Three.js", "Blender", "WebGL", "PoseCheck", "Studio", "Meridian", "Scene pipelines"];

function Ticker({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  return (
    <div className={`ticker ${reverse ? "rev" : ""}`}>
      <div className="ticker-track">
        {[0, 1].map((k) => (
          <ul key={k} aria-hidden={k === 1 || undefined} className={k === 1 ? "dup" : ""}>
            {items.map((t) => (
              <li key={t}>
                {t}
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <rect x="3" y="3" width="8" height="8" transform="rotate(45 7 7)" />
                </svg>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

const STATEMENT =
  "Two projects, one habit: open the thing up, look at what is actually inside, change it carefully, and keep a way back.";

export function Manifesto() {
  const ref = useScrollVar<HTMLParagraphElement>(0.9, 0.35);
  const words = STATEMENT.split(" ");
  return (
    <section id="work" className="relative scroll-mt-16 border-t border-ink" aria-labelledby="work-title">
      <div className="wrap grid-12 py-24 md:py-40">
        <div className="col-span-12 md:col-span-3">
          <h2 id="work-title" className="side-title">
            Selected work
          </h2>
          <p className="margin-note">
            A model is a very large pile of numbers. A scene is a very precise arrangement of them. Both reward looking
            closely.
          </p>
        </div>
        <p ref={ref} className="statement col-span-12 md:col-span-9">
          {words.map((w, i) => (
            <span key={i} style={{ "--at": i / words.length } as CSSProperties}>
              {w}{" "}
            </span>
          ))}
        </p>
      </div>

      <div className="tickers">
        <Ticker items={TICKER_A} />
        <Ticker items={TICKER_B} reverse />
      </div>

      <nav aria-label="Page index" className="wrap py-20 md:py-28">
        <ol className="index-list">
          {NAV.slice(1).map(([, label, id], i) => (
            <Reveal as="li" key={id} delay={i * 60}>
              <a href={`#${id}`}>
                <span className="idx-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="idx-label">{label}</span>
                <span className="idx-desc">
                  {
                    [
                      "Inspect and edit neural-network weights",
                      "Blender to editable Three.js, private",
                      "Six working rules",
                      "What the two projects involve",
                      "Find me on GitHub",
                    ][i]
                  }
                </span>
                <Arrow down />
              </a>
            </Reveal>
          ))}
        </ol>
      </nav>
    </section>
  );
}
