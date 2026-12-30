import { useEffect, useRef, useState } from "react";
import { LINKS, NAV } from "../data";
import { Arrow, useMotion } from "../motion";

export function Header() {
  const bar = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const { still, toggle, osReduced } = useMotion();

  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      let current = "";
      for (const [, , id] of NAV) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.4) current = id;
      }
      setActive(current);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        document.getElementById("menu-btn")?.focus();
      }
    };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header className="topbar">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <a href="#top" className="brand" onClick={() => setOpen(false)}>
          RageStar
        </a>
        <nav aria-label="Sections" className="hidden xl:block">
          <ul className="flex gap-6">
            {NAV.map(([n, label, id]) => (
              <li key={id}>
                <a href={`#${id}`} className="navlink" aria-current={active === id ? "location" : undefined}>
                  <sup>{n}</sup>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          <button className="ctl" onClick={toggle} disabled={osReduced} aria-pressed={still}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">
              {still ? <path d="M3 1.5v11l9-5.5z" /> : <path d="M2.5 1.5h3v11h-3zM8.5 1.5h3v11h-3z" />}
            </svg>
            <span className="sr-only sm:not-sr-only">
              {osReduced ? "Motion reduced" : still ? "Motion paused" : "Pause motion"}
            </span>
          </button>
          <a className="ctl navlink" href={LINKS.github} target="_blank" rel="noopener noreferrer">
            GitHub <Arrow />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <button
            id="menu-btn"
            className="ctl xl:hidden"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close" : "Index"}
          </button>
        </div>
      </div>
      <div className="progress" aria-hidden="true">
        <div ref={bar} />
      </div>
      {open && (
        <nav id="menu" aria-label="Sections" className="menu xl:hidden">
          <ul className="wrap">
            {NAV.map(([n, label, id]) => (
              <li key={id}>
                <a href={`#${id}`} onClick={() => setOpen(false)}>
                  <span>{label}</span>
                  <span>{n}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

/* Ring that trails a mouse pointer. The native cursor always stays visible. */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const { still } = useMotion();
  useEffect(() => {
    if (still || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = ring.current!;
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const tick = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      el.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.2 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const hit = (e.target as Element).closest?.("a,button,input,[data-hover]");
      el.dataset.state = hit ? "hover" : "idle";
      el.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => (el.style.opacity = "0");
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      el.style.opacity = "0";
    };
  }, [still]);
  return <div ref={ring} className="cursor" data-state="idle" aria-hidden="true" />;
}

/* The "weight field": contour lines and a lattice of values that the pointer inspects. */
export function WeightField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { still } = useMotion();
  useEffect(() => {
    const c = canvas.current!;
    const g = c.getContext("2d");
    if (!g) return;
    let w = 0, h = 0, raf = 0, last = 0;
    let px = -999, py = -999, sx = -999, sy = -999;
    const hash = (a: number, b: number) => {
      const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    const draw = (t: number) => {
      g.clearRect(0, 0, w, h);
      const gap = w < 700 ? 30 : 40;
      const off = still ? 0 : scrollY * 0.18;
      // contour lines
      g.lineWidth = 1;
      for (let k = 0; k < 7; k++) {
        g.beginPath();
        const base = ((k * h) / 6 - (off * 0.6) % (h / 6) + h) % (h * 1.16) - h * 0.08;
        for (let x = 0; x <= w + 24; x += 24) {
          const d = Math.hypot(x - sx, base - sy);
          const lift = still ? 0 : Math.exp((-d * d) / 30000) * 34;
          const y = base + Math.sin(x * 0.006 + k * 1.3 + t * 0.00018) * 26 + Math.sin(x * 0.013 - k + off * 0.004) * 11 - lift;
          x ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.strokeStyle = "rgba(10,60,255,0.11)";
        g.stroke();
      }
      // lattice
      const shift = off % gap;
      const rowBase = Math.floor(off / gap);
      g.font = "500 9px Archivo, sans-serif";
      g.textAlign = "center";
      for (let i = 0; i * gap <= w + gap; i++) {
        for (let j = 0; j * gap <= h + gap; j++) {
          const x = i * gap + gap / 2;
          const y = j * gap - shift;
          const near = Math.max(0, 1 - Math.hypot(x - sx, y - sy) / 150);
          if (near > 0.3) {
            g.fillStyle = `rgba(10,60,255,${near * 0.55})`;
            const v = hash(i, j + rowBase) * 2 - 1;
            g.fillText(v.toFixed(2), x, y + 3);
          } else {
            const wave = still ? 0 : Math.sin(i * 0.5 + (j + rowBase) * 0.35 - t * 0.0008);
            const s = 1.4 + Math.max(0, wave) * 1.1;
            g.fillStyle = `rgba(10,60,255,${0.16 + Math.max(0, wave) * 0.12})`;
            g.fillRect(x - s / 2, y - s / 2, s, s);
          }
        }
      }
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(0);
    };
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < 33) return; // ~30fps is plenty for a background
      last = t;
      sx += (px - sx) * 0.18;
      sy += (py - sy) * 0.18;
      draw(t);
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (sx < -900) (sx = px), (sy = py);
    };
    const vis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !still) raf = requestAnimationFrame(loop);
    };
    resize();
    addEventListener("resize", resize);
    if (!still) {
      addEventListener("pointermove", move, { passive: true });
      document.addEventListener("visibilitychange", vis);
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [still]);
  return <canvas ref={canvas} className="field" aria-hidden="true" />;
}
