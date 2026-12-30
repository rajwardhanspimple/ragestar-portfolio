import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { LINKS, NAV } from "../data";
import { Arrow, useMotion } from "../motion";

export function Header() {
  const bar = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("");
  const pct = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const { still, toggle, osReduced } = useMotion();

  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const k = max > 0 ? Math.min(1, scrollY / max) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${k})`;
      if (pct.current) pct.current.textContent = `${Math.round(k * 100)}%`;
      let current = "";
      for (const [, id] of NAV) {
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
          <ul className="flex gap-5">
            {NAV.map(([label, id]) => (
              <li key={id}>
                <a href={`#${id}`} className="navlink" aria-current={active === id ? "location" : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          <span ref={pct} className="pct" aria-hidden="true">
            0%
          </span>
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
            {NAV.map(([label, id], i) => (
              <li key={id}>
                <a href={`#${id}`} onClick={() => setOpen(false)}>
                  <span>{label}</span>
                  <span>{String(i + 1).padStart(2, "0")}</span>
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

/* One persistent Three.js world, conducted by native scroll (build-threejs-scroll-worlds).
   A single lattice of 1,728 points changes formation chapter by chapter. The same scroll
   position always rebuilds the same frame, forwards or backwards. Decorative only. */
const COUNT = 1728;
type Form = (i: number, out: THREE.Vector3) => void;

const wave: Form = (i, v) => {
  const x = i % 48, z = Math.floor(i / 48);
  v.set((x - 23.5) * 0.48, -3.4 + Math.sin(x * 0.32) * Math.cos(z * 0.28) * 0.9, (z - 17.5) * 0.46);
};
const sphere: Form = (i, v) => {
  const y = 1 - (i / (COUNT - 1)) * 2;
  const r = Math.sqrt(1 - y * y), t = i * 2.399963;
  v.set(Math.cos(t) * r * 3.6, y * 3.6, Math.sin(t) * r * 3.6);
};
const pair: Form = (i, v) => {
  if (i < 1000) v.set((i % 10) * 0.34 - 1.53 - 3, (Math.floor(i / 10) % 10) * 0.34 - 1.53, Math.floor(i / 100) * 0.34 - 1.53);
  else {
    sphere(Math.floor(((i - 1000) / (COUNT - 1000)) * (COUNT - 1)), v);
    v.multiplyScalar(0.52).x += 3;
  }
};
// three 24 × 24 planes, echoing the query / key / value slices
const slices: Form = (i, v) => {
  const s = Math.floor(i / 576), k = i % 576;
  v.set(((k % 24) - 11.5) * 0.24 + (s - 1) * 1.1, (Math.floor(k / 24) - 11.5) * 0.24, (s - 1) * -2.2);
};
const torus: Form = (i, v) => {
  const u = ((i % 72) / 72) * Math.PI * 2, w = (Math.floor(i / 72) / 24) * Math.PI * 2;
  v.set((3 + Math.cos(w)) * Math.cos(u), Math.sin(w), (3 + Math.cos(w)) * Math.sin(u));
};
const helix: Form = (i, v) => {
  const t = i / COUNT, a = t * Math.PI * 12 + (i % 2) * Math.PI;
  v.set(Math.cos(a) * 2.2, (t - 0.5) * 9, Math.sin(a) * 2.2);
};
const cube: Form = (i, v) => v.set((i % 12) - 5.5, (Math.floor(i / 12) % 12) - 5.5, Math.floor(i / 144) - 5.5).multiplyScalar(0.46);
const ring: Form = (i, v) => {
  const a = ((i % 288) / 288) * Math.PI * 2, r = 3.2 + Math.floor(i / 288) * 0.22;
  v.set(Math.cos(a) * r, Math.sin(a) * r, 0);
};

// One row per chapter: section id, formation, camera [x, y, z], horizontal offset on wide screens, opacity
const CHAPTERS: { id: string; form: Form; cam: [number, number, number]; shift: number; alpha: number }[] = [
  { id: "top", form: wave, cam: [0, 2.2, 11], shift: 0, alpha: 0.5 },
  { id: "profile", form: sphere, cam: [0, 0, 12], shift: 4.6, alpha: 0.34 },
  { id: "work", form: pair, cam: [0, 1.4, 12], shift: 0, alpha: 0.24 },
  { id: "weightlab", form: slices, cam: [5, 2, 10], shift: 3.6, alpha: 0.34 },
  { id: "sceneport", form: torus, cam: [0, 6, 10], shift: 3.8, alpha: 0.34 },
  { id: "approach", form: helix, cam: [0, 0, 12], shift: 4.8, alpha: 0.3 },
  { id: "capabilities", form: cube, cam: [6, 4, 10], shift: 4.4, alpha: 0.28 },
  { id: "contact", form: ring, cam: [0, 0, 11], shift: 2.6, alpha: 0.34 },
];

export function WeightField() {
  const host = useRef<HTMLDivElement>(null);
  const { still } = useMotion();

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "low-power" });
    } catch {
      return; // the CSS grid underneath remains as the background
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 80);
    const forms = CHAPTERS.map((c) => {
      const a = new Float32Array(COUNT * 3), v = new THREE.Vector3();
      for (let i = 0; i < COUNT; i++) {
        c.form(i, v);
        a.set([v.x, v.y, v.z], i * 3);
      }
      return a;
    });
    const geo = new THREE.BufferGeometry();
    const attr = new THREE.BufferAttribute(new Float32Array(forms[0]), 3);
    attr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("position", attr);
    const mat = new THREE.PointsMaterial({ color: 0x0a3cff, size: 0.07, transparent: true, depthWrite: false });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);

    let progress = 0, smooth = -1, raf = 0, last = 0;
    let mx = 0, my = 0;
    const cam = new THREE.Vector3(), next = new THREE.Vector3();

    const readScroll = () => {
      const vh = innerHeight;
      let p = 0;
      for (let i = 1; i < CHAPTERS.length; i++) {
        const s = document.getElementById(CHAPTERS[i].id);
        if (!s) continue;
        // blend while the next section's top travels from the bottom of the screen to a quarter up
        const k = THREE.MathUtils.clamp((vh - s.getBoundingClientRect().top) / (vh * 0.75), 0, 1);
        p += k;
      }
      // the last chapter may be too short to reach full blend
      if (scrollY + vh >= document.documentElement.scrollHeight - 4) p = CHAPTERS.length - 1;
      progress = p;
    };

    const draw = (t: number) => {
      const i = Math.min(Math.floor(smooth), CHAPTERS.length - 2);
      const f = THREE.MathUtils.smoothstep(smooth - i, 0, 1);
      const A = CHAPTERS[i], B = CHAPTERS[i + 1];
      const a = forms[i], b = forms[i + 1];
      const out = attr.array as Float32Array;
      const time = still ? 0 : t * 0.001;
      for (let k = 0; k < COUNT * 3; k += 3) {
        const swell = still ? 0 : Math.sin(time + a[k] * 0.9 + a[k + 2] * 0.7) * 0.12;
        out[k] = a[k] + (b[k] - a[k]) * f;
        out[k + 1] = a[k + 1] + (b[k + 1] - a[k + 1]) * f + swell;
        out[k + 2] = a[k + 2] + (b[k + 2] - a[k + 2]) * f;
      }
      attr.needsUpdate = true;
      const narrow = camera.aspect < 1;
      cam.fromArray(A.cam).lerp(next.fromArray(B.cam), f);
      if (narrow) cam.multiplyScalar(1.35);
      camera.position.set(cam.x + mx * 0.7, cam.y - my * 0.5, cam.z);
      camera.lookAt(0, 0, 0);
      points.position.x = narrow ? 0 : THREE.MathUtils.lerp(A.shift, B.shift, f);
      points.rotation.y = still ? 0.2 : time * 0.04 * Math.min(1, smooth) + smooth * 0.2;
      mat.opacity = THREE.MathUtils.lerp(A.alpha, B.alpha, f) * (narrow ? 0.65 : 1);
      renderer.render(scene, camera);
    };

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < 32) return; // about 30fps is plenty for a background
      const dt = Math.min((t - last) / 1000, 0.1);
      last = t;
      smooth += (progress - smooth) * (1 - Math.exp(-7 * dt));
      draw(t);
    };
    // reduced motion: snap to the nearest chapter and draw a single frame
    const snap = () => {
      smooth = Math.round(progress);
      draw(0);
    };
    const onScroll = () => {
      readScroll();
      if (still) snap();
    };
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      readScroll();
      if (smooth < 0 || still) snap();
    };
    const move = (e: PointerEvent) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
    };
    const vis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !still) raf = requestAnimationFrame(loop);
    };

    resize();
    addEventListener("resize", resize);
    addEventListener("scroll", onScroll, { passive: true });
    if (!still) {
      addEventListener("pointermove", move, { passive: true });
      document.addEventListener("visibilitychange", vis);
      vis();
    }
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", vis);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [still]);

  return <div ref={host} className="field" aria-hidden="true" />;
}
