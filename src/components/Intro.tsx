import { useEffect, useLayoutEffect, useRef, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { LINKS, NAV } from "../data";
import { Arrow, Counter, Magnetic, Reveal, SectionHead, Ticker, Tilt, useMotion, useScrollVar } from "../motion";

/* Fits each word to the wordmark box: size from height, then variable width, then a final
   horizontal scale so both lines span the column edge to edge. */
function useFitWordmark() {
  const box = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const el = box.current!;
    const fit = () => {
      const W = el.clientWidth - 2;
      const lineH = el.clientHeight / 2;
      el.querySelectorAll<HTMLElement>("[data-line]").forEach((line) => {
        const set = (size: number, stretch: number) => {
          line.style.fontSize = `${size}px`;
          line.style.fontStretch = `${stretch}%`;
          line.style.transform = "none";
          return line.offsetWidth;
        };
        let size = lineH / 0.82;
        const narrow = set(size, 62);
        if (narrow > W) size *= W / narrow;
        let lo = 62, hi = 125;
        for (let i = 0; i < 7; i++) {
          const mid = (lo + hi) / 2;
          if (set(size, mid) > W) hi = mid;
          else lo = mid;
        }
        const width = set(size, lo);
        const sx = Math.min(1.4, W / width);
        line.style.transform = `translateX(${(W - width * sx) / 2}px) scaleX(${sx})`;
      });
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return box;
}

const letters = (text: string, from: number) =>
  text.split("").map((c, i) => (
    <span key={i} className="wm-mask">
      <span className="wm-letter" style={{ "--i": from + i } as CSSProperties}>
        {c}
      </span>
    </span>
  ));

export function Hero() {
  const title = useFitWordmark();
  const ref = useScrollVar<HTMLElement>(0, -1);
  const { still } = useMotion();

  // pointer parallax for the echo layers, plus a "lens" that fills the letters it passes over
  const move = (e: RPointerEvent<HTMLElement>) => {
    if (still || e.pointerType !== "mouse") return;
    const h = title.current!;
    h.style.setProperty("--mx", String(e.clientX / innerWidth - 0.5));
    h.style.setProperty("--my", String(e.clientY / innerHeight - 0.5));
    h.querySelectorAll<HTMLElement>("[data-line]").forEach((line) => {
      const r = line.getBoundingClientRect();
      line.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`);
      line.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`);
    });
    h.dataset.lens = "on";
  };
  const leave = () => title.current && (title.current.dataset.lens = "off");

  const line = (text: string, from: number, cls: string) => (
    <span className="wm-row">
      <span data-line className={`wm-line ${cls}`}>
        <span className="wm-echo wm-echo-2">{text}</span>
        <span className="wm-echo wm-echo-1">{text}</span>
        <span className="wm-main">{letters(text, from)}</span>
        <span className="wm-lens">{letters(text, from)}</span>
      </span>
    </span>
  );

  return (
    <section ref={ref} id="top" className="hero" aria-labelledby="hero-title" onPointerMove={move} onPointerLeave={leave}>
      <div className="wrap hero-inner">
        <dl className="meta-row">
          <div>
            <dt className="label">Focus</dt>
            <dd>AI tooling and 3D web engineering</dd>
          </div>
          <div>
            <dt className="label">Stack</dt>
            <dd>BF16, SafeTensors, GGUF, ONNX, Three.js, Blender</dd>
          </div>
          <div>
            <dt className="label">Selected work</dt>
            <dd>
              <a className="ulink tap" href="#weightlab">WeightLab</a>
              <span className="mx-2">and</span>
              <a className="ulink tap" href="#sceneport">ScenePort</a>
            </dd>
          </div>
        </dl>

        <h1 id="hero-title" ref={title} className="wordmark">
          <span className="sr-only">RageStar, the portfolio of Rajwardhan Pimple</span>
          <span aria-hidden="true" className="wm-stack">
            {line("RAGE", 0, "wm-solid")}
            {line("STAR", 4, "wm-outline")}
          </span>
        </h1>

        <div className="grid-12 hero-foot">
          <p className="hero-name col-span-12 md:col-span-4 lg:col-span-3">
            Rajwardhan <em>Pimple</em>
          </p>
          <p className="lede col-span-12 md:col-span-8 lg:col-span-5">
            I build tools that open up model weights for editing, and pipelines that carry Blender scenes to the web as
            editable Three.js.
          </p>
          <div className="col-span-12 flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Magnetic href="#work" className="cta cta-blue">
              See the work <Arrow down />
            </Magnetic>
            <Magnetic href={LINKS.github} className="cta cta-ink">
              GitHub <Arrow />
            </Magnetic>
          </div>
        </div>
      </div>
      <div className="tickers">
        <Ticker items={["BF16", "SafeTensors", "GGUF", "ONNX", "NumPy", "Qwen", "Expert Zero"]} />
        <Ticker items={["Three.js", "Blender", "WebGL", "PoseCheck", "Studio", "Meridian", "Scene pipelines"]} reverse solid />
      </div>
    </section>
  );
}

const STATEMENT =
  "Two projects, one habit: open the thing up, look at what is actually inside, change it carefully, and keep a way back.";

const STATS: [number, string][] = [
  [2, "selected projects, WeightLab and ScenePort"],
  [12288, "BF16 weights in the built-in WeightLab excerpt"],
  [4, "model formats WeightLab works with"],
  [5, "steps from editing a weight to saving a checked copy"],
];

const INDEX_DESC = [
  "Inspect and edit neural-network weights",
  "Blender to editable Three.js, private",
  "Two working paths and six rules",
  "What the two projects involve",
  "Find me on GitHub",
];

export function Profile() {
  const ref = useScrollVar<HTMLParagraphElement>(0.9, 0.35);
  const words = STATEMENT.split(" ");
  return (
    <section id="profile" className="section" aria-labelledby="profile-title">
      <div className="wrap">
        <SectionHead n="01" label="Who is RageStar" id="profile-title" title="Profile" />
        <p ref={ref} className="statement">
          {words.map((w, i) => (
            <span key={i} style={{ "--at": i / words.length } as CSSProperties}>
              {w}{" "}
            </span>
          ))}
        </p>

        <div className="grid-12 mt-16 md:mt-24">
          <div className="col-span-12 md:col-span-4">
            <p className="margin-note">
              A model is a very large pile of numbers. A scene is a very precise arrangement of them. Both reward looking
              closely.
            </p>
          </div>
          <div className="col-span-12 md:col-span-7 md:col-start-6">
            <p className="body prose-lg">
              RageStar is Rajwardhan Pimple. The work here sits in two places: AI tooling, where WeightLab inspects and
              edits neural-network weights, and 3D web engineering, where ScenePort takes scenes from Blender to editable
              Three.js.
            </p>
            <dl className="facts">
              {[
                ["Name", "Rajwardhan Pimple"],
                ["Known as", "RageStar"],
                ["Focus", "AI tooling and 3D web engineering"],
                ["Open work", "WeightLab, public repository and live demo"],
                ["Private work", "ScenePort"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="label">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
              <div>
                <dt className="label">GitHub</dt>
                <dd>
                  <a className="ulink tap" href={LINKS.github} target="_blank" rel="noopener noreferrer">
                    rajwardhanspimple<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <ul className="stats">
          {STATS.map(([n, text], i) => (
            <Reveal as="li" key={text} delay={i * 90}>
              <Counter to={n} />
              <p>{text}</p>
            </Reveal>
          ))}
        </ul>

        <nav aria-label="Page index" className="mt-20 md:mt-28">
          <ol className="index-list">
            {NAV.slice(2).map(([label, id], i) => (
              <Reveal as="li" key={id} delay={i * 60}>
                <a href={`#${id}`}>
                  <span className="idx-n">{String(i + 3).padStart(2, "0")}</span>
                  <span className="idx-label">{label}</span>
                  <span className="idx-desc">{INDEX_DESC[i]}</span>
                  <Arrow down />
                </a>
              </Reveal>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}

/* Generated cover art with a liquid displacement on hover. Illustrative, not project screenshots. */
function Cover({ kind }: { kind: "weights" | "scene" }) {
  const map = useRef<SVGFEDisplacementMapElement>(null);
  const noise = useRef<SVGFETurbulenceElement>(null);
  const raf = useRef(0);
  const { still } = useMotion();
  const id = `warp-${kind}`;

  const warp = () => {
    if (still) return;
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 900));
      const amp = Math.sin(k * Math.PI);
      map.current?.setAttribute("scale", String(amp * 46));
      noise.current?.setAttribute("baseFrequency", `${0.008 + amp * 0.006} ${0.03 - amp * 0.012}`);
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <svg
      className="cover"
      viewBox="0 0 640 420"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={
        kind === "weights"
          ? "Illustration: a grid of blue squares in varying shades, standing for model weights"
          : "Illustration: a wireframe object with a guide ring above a perspective floor grid"
      }
      onPointerEnter={warp}
      onPointerDown={warp}
    >
      <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence ref={noise} type="fractalNoise" baseFrequency="0.008 0.03" numOctaves="2" seed="7" />
        <feDisplacementMap ref={map} in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <rect width="640" height="420" fill="#fff" />
      <g filter={`url(#${id})`}>
        {kind === "weights" ? (
          Array.from({ length: 14 * 9 }, (_, i) => {
            const n = Math.sin((i + 1) * 78.233) * 43758.5453;
            const v = n - Math.floor(n);
            return (
              <rect
                key={i}
                x={40 + (i % 14) * 40.3}
                y={32 + Math.floor(i / 14) * 40}
                width="36"
                height="36"
                fill="#0a3cff"
                opacity={0.08 + v * v * 0.92}
              />
            );
          })
        ) : (
          <g fill="none" stroke="#0a3cff" strokeWidth="2">
            {Array.from({ length: 13 }, (_, i) => (
              <path key={`v${i}`} d={`M320 250 L${-160 + i * 80} 420`} opacity=".35" />
            ))}
            {[290, 315, 350, 398].map((y) => (
              <path key={y} d={`M0 ${y}H640`} opacity=".35" />
            ))}
            <path d="M320 55 440 125 440 265 320 335 200 265 200 125Z M320 55 380 190 440 125 M380 190 440 265 M380 190H260 L200 125 M260 190 200 265 M260 190 320 55 380 190 320 335 260 190" />
            <ellipse cx="320" cy="200" rx="200" ry="52" strokeWidth="3" />
            <path d="M120 70h70v70h-70z M450 300l60-20 20 60z" strokeDasharray="6 6" />
          </g>
        )}
      </g>
    </svg>
  );
}

export function Work() {
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="wrap">
        <SectionHead
          n="02"
          label="Selected work"
          id="work-title"
          title="Two projects"
          intro="WeightLab is public and you can try it. ScenePort is private, so it is described here and not linked."
        />

        <article className="project grid-12" aria-labelledby="card-wl">
          <Tilt className="project-art col-span-12 lg:col-span-7">
            <Cover kind="weights" />
          </Tilt>
          <div className="project-copy col-span-12 lg:col-span-5">
            <p className="label">Project 01, public</p>
            <h3 id="card-wl" className="project-title">
              WeightLab
            </h3>
            <p className="lede">Inspect and edit neural-network weights: change a number inside a model and keep a way back.</p>
            <ul className="tags">
              {["BF16", "Qwen", "SafeTensors", "GGUF", "ONNX", "NumPy", "Expert Zero"].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              <Magnetic href="#weightlab" className="cta cta-blue">
                Explore WeightLab <Arrow down />
              </Magnetic>
              <Magnetic href={LINKS.demo} className="cta cta-ink">
                Live demo <Arrow />
              </Magnetic>
            </div>
          </div>
        </article>

        <article className="project flip grid-12" aria-labelledby="card-sp">
          <Tilt className="project-art col-span-12 lg:col-span-7">
            <Cover kind="scene" />
            <span className="badge">Private</span>
          </Tilt>
          <div className="project-copy col-span-12 lg:col-span-5">
            <p className="label">Project 02, private</p>
            <h3 id="card-sp" className="project-title">
              ScenePort
            </h3>
            <p className="lede">
              Editable Three.js export from Blender, with PoseCheck for stock GLB and glTF animation.
            </p>
            <ul className="tags">
              {["Blender", "Three.js", "PoseCheck", "Studio", "Meridian"].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div>
              <Magnetic href="#sceneport" className="cta cta-blue">
                Explore ScenePort <Arrow down />
              </Magnetic>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
