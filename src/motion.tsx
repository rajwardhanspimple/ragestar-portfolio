import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type ElementType,
  type CSSProperties,
  type AnchorHTMLAttributes,
} from "react";

/* ---------- Motion preference: OS setting OR the on-page pause toggle ---------- */
const MotionCtx = createContext({ still: false, toggle: () => {}, osReduced: false });

export function MotionProvider({ children }: { children: ReactNode }) {
  const [osReduced, setOs] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setOs(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const still = osReduced || paused;
  useEffect(() => {
    document.documentElement.dataset.motion = still ? "off" : "on";
  }, [still]);
  return (
    <MotionCtx.Provider value={{ still, osReduced, toggle: () => setPaused((p) => !p) }}>
      {children}
    </MotionCtx.Provider>
  );
}
export const useMotion = () => useContext(MotionCtx);

/* ---------- In view ---------- */
export function useInView<T extends Element>(rootMargin = "0px 0px -8% 0px", once = true) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) return setInView(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, once]);
  return [ref, inView] as const;
}

/* ---------- Scroll progress written to a CSS variable (no re-renders) ----------
   --p runs 0 → 1 as the element travels from `start` to `end` (fractions of viewport). */
export function useScrollVar<T extends HTMLElement>(start = 1, end = 0.35) {
  const ref = useRef<T>(null);
  const { still } = useMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (still) {
      el.style.setProperty("--p", "1");
      el.style.setProperty("--par", "0");
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = innerHeight;
      const p = (vh * start - r.top) / (vh * (start - end) || 1);
      el.style.setProperty("--p", String(Math.min(1, Math.max(0, p))));
      const par = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.setProperty("--par", String(Math.min(1.5, Math.max(-1.5, par))));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
    };
  }, [still, start, end]);
  return ref;
}

/* ---------- Reveal wrappers ---------- */
export function Reveal({
  children,
  as: Tag = "div",
  variant = "rise",
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  variant?: "rise" | "clip" | "line" | "rule";
  delay?: number;
  className?: string;
}) {
  const [ref, inView] = useInView<HTMLElement>();
  return (
    <Tag
      ref={ref}
      className={`rv rv-${variant} ${inView ? "in" : ""} ${className}`}
      style={{ "--d": `${delay}ms` } as CSSProperties}
    >
      {/* clip and line animate an inner box so the observed box is never clipped away */}
      {variant === "line" ? <span>{children}</span> : variant === "clip" ? <div>{children}</div> : children}
    </Tag>
  );
}

/* Outline text that fills with solid colour as it scrolls up the screen. */
export function FillText({ text, className = "" }: { text: string; className?: string }) {
  const ref = useScrollVar<HTMLSpanElement>(0.95, 0.45);
  return (
    <span ref={ref} className={`fill ${className}`}>
      <span className="fill-line">{text}</span>
      <span className="fill-solid" aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

/* Letters that hop on hover. Screen readers get the plain string. */
export function Letters({ text }: { text: string }) {
  return (
    <span className="letters">
      <span className="sr-only">{text}</span>
      {text.split("").map((c, i) => (
        <span key={i} aria-hidden="true" style={{ "--i": i } as CSSProperties}>
          {c === " " ? "\u00a0" : c}
        </span>
      ))}
    </span>
  );
}

/* ---------- Magnetic link (fine pointers only) ---------- */
export function Magnetic({
  children,
  className = "",
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { still } = useMotion();
  const external = rest.href?.startsWith("http");
  return (
    <a
      ref={ref}
      className={`magnetic ${className}`}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
      onPointerMove={(e) => {
        if (still || e.pointerType !== "mouse") return;
        const el = ref.current!;
        const r = el.getBoundingClientRect();
        el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.16}px ${(e.clientY - r.top - r.height / 2) * 0.28}px`;
      }}
      onPointerLeave={() => ref.current && (ref.current.style.translate = "0px 0px")}
    >
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

/* ---------- Tilt + lift card ---------- */
export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { still } = useMotion();
  return (
    <div
      ref={ref}
      className={`tilt draw ${className}`}
      onPointerMove={(e) => {
        if (still || e.pointerType !== "mouse") return;
        const el = ref.current!;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg) translateY(-4px)`;
      }}
      onPointerLeave={() => ref.current && (ref.current.style.transform = "")}
    >
      {children}
    </div>
  );
}

/* Arrow drawn as SVG so it renders identically everywhere. */
export function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="arrow">
      <path
        d={down ? "M9 2v13M3.5 9.5 9 15l5.5-5.5" : "M4 14 14 4M6 4h8v8"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}
