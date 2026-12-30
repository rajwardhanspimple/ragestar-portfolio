import { useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { useMotion } from "../motion";

/* One persistent world + one reversible scroll value (build-threejs-scroll-worlds).
   Everything here is illustrative: it is not ScenePort's code or output. */

const BLUE = 0x0a3cff;
const PALE = 0x8fa6ff;
const PARTS = ["Body", "Nose", "Fin", "Ring"];
const TOLERANCE = 2; // degrees, a threshold chosen for this demo only

const POSES: [string, number, number, number][] = [
  ["Pose A", 0, 0, 0],
  ["Pose B", 18, 40, -8],
  ["Pose C", -22, -55, 14],
];

// Camera endpoints, one per chapter: [x, y, z]
const CAMERA = [
  [0, 1.2, 9.2], // author
  [4.6, 2.4, 6.6], // bring across
  [0.2, 0.3, 7.2], // check
  [-4.4, 3.2, 6.4], // studio
  [0, 7.6, 3.6], // meridian
];

const rad = THREE.MathUtils.degToRad;
const quat = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(x), rad(y), rad(z)));

type State = {
  web: THREE.Quaternion;
  pose: number;
  wire: boolean;
  ghost: boolean;
  meridian: boolean;
  orbit: { yaw: number; pitch: number };
  hidden: boolean[];
  picked: number;
};

export default function SceneStage({ track }: { track: RefObject<HTMLElement | null> }) {
  const host = useRef<HTMLDivElement>(null);
  const drift = useRef<HTMLSpanElement>(null);
  const verdict = useRef<HTMLSpanElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const { still } = useMotion();
  const stillRef = useRef(still);
  stillRef.current = still;

  const [pose, setPose] = useState(0);
  const [mode, setMode] = useState<"pose" | "view">("pose");
  const [wire, setWire] = useState(false);
  const [ghost, setGhost] = useState(true);
  const [meridian, setMeridian] = useState(false);
  const [hidden, setHidden] = useState([false, false, false, false]);
  const [picked, setPicked] = useState(-1);
  const [failed, setFailed] = useState(false);
  const [announce, setAnnounce] = useState("");

  const state = useRef<State>({
    web: quat(4, 12, 0),
    pose: 0,
    wire: false,
    ghost: true,
    meridian: false,
    orbit: { yaw: 0, pitch: 0 },
    hidden: [false, false, false, false],
    picked: -1,
  });
  const kick = useRef(() => {});
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const driftDeg = () => THREE.MathUtils.radToDeg(state.current.web.angleTo(quat(...(POSES[state.current.pose].slice(1) as [number, number, number]))));

  const paintReadout = () => {
    const d = driftDeg();
    const ok = d <= TOLERANCE;
    if (drift.current) drift.current.textContent = `${d.toFixed(1)}°`;
    if (verdict.current) verdict.current.textContent = ok ? "✓ Within tolerance" : "✕ Drift detected";
    if (meter.current) meter.current.style.transform = `scaleX(${Math.min(1, d / 90)})`;
    verdict.current?.parentElement?.setAttribute("data-ok", String(ok));
  };

  const report = () => {
    const d = driftDeg();
    setAnnounce(`PoseCheck: ${d.toFixed(1)} degrees of drift. ${d <= TOLERANCE ? "Within tolerance." : "Drift detected."}`);
  };

  const rotate = (dx: number, dy: number) => {
    const s = state.current;
    if (modeRef.current === "view") {
      s.orbit.yaw -= dx * 0.012;
      s.orbit.pitch = THREE.MathUtils.clamp(s.orbit.pitch + dy * 0.008, -0.7, 0.7);
    } else {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(dy), rad(dx), 0));
      s.web.premultiply(q);
    }
    paintReadout();
    kick.current();
  };

  useEffect(() => {
    const s = state.current;
    s.pose = pose;
    s.wire = wire;
    s.ghost = ghost;
    s.meridian = meridian;
    s.hidden = hidden;
    s.picked = picked;
    paintReadout();
    kick.current();
  });

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xffffff, 9, 20);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x0a3cff, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 6, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 1.4);
    rim.position.set(-6, 1, -4);
    scene.add(rim);

    const grid = new THREE.GridHelper(24, 24, BLUE, 0xc7d2ff);
    grid.position.y = -2.1;
    scene.add(grid);

    // A small "character": body, nose and fin make rotation legible.
    const makeObject = (mat: THREE.Material) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 0), mat);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.2, 4), mat);
      nose.rotation.x = Math.PI / 2;
      nose.position.z = 1.55;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1, 0.8), mat);
      fin.position.set(0, 1.45, -0.25);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.055, 8, 72), mat);
      ring.rotation.x = Math.PI / 2;
      g.add(body, nose, fin, ring);
      return g;
    };
    const solidMat = new THREE.MeshStandardMaterial({ color: BLUE, roughness: 0.42, metalness: 0.15, flatShading: true, transparent: true });
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x000000, wireframe: true, transparent: true });
    const ghostMat = new THREE.MeshBasicMaterial({ color: BLUE, wireframe: true, transparent: true, opacity: 0.22, depthWrite: false });
    const solid = makeObject(solidMat);
    const lines = makeObject(wireMat);
    const ghostObj = makeObject(ghostMat);
    ghostObj.scale.setScalar(1.04);
    scene.add(solid, lines, ghostObj);
    // the part picked in the outliner turns black
    const pickMat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.5, flatShading: true, transparent: true });

    const meridianRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.5, 0.014, 6, 128),
      new THREE.MeshBasicMaterial({ color: 0x000000 }),
    );
    meridianRing.rotation.set(0.2, 0.9, 0);
    scene.add(meridianRing);

    // Keyframe markers along a path: one per authored pose.
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.4, -1.8, 1),
      new THREE.Vector3(0, -1.6, 2.4),
      new THREE.Vector3(3.4, -1.8, 1),
    ]);
    const path = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)),
      new THREE.LineBasicMaterial({ color: PALE }),
    );
    scene.add(path);
    const keys = [0, 0.5, 1].map((t) => {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), new THREE.MeshBasicMaterial({ color: PALE }));
      m.position.copy(curve.getPoint(t));
      scene.add(m);
      return m;
    });

    let progress = 0;
    let smooth = 0;
    let raf = 0;
    let visible = false;
    let last = 0;

    const readScroll = () => {
      const t = track.current;
      if (!t) return;
      const chapters = [...t.querySelectorAll<HTMLElement>("[data-chapter]")];
      if (!chapters.length) return;
      // exact progress: fractional chapter index at the reading line
      const line = innerHeight * (innerWidth >= 1024 ? 0.5 : 0.72);
      const mids = chapters.map((c) => {
        const r = c.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      let p = 0;
      if (line >= mids[mids.length - 1]) p = mids.length - 1;
      else
        for (let i = 0; i < mids.length - 1; i++)
          if (line >= mids[i] && line < mids[i + 1]) p = i + (line - mids[i]) / (mids[i + 1] - mids[i]);
      progress = p;
    };

    const render = (now: number) => {
      raf = 0;
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      const s = state.current;
      const calm = stillRef.current;
      // smoothed progress drives the camera only; reduced motion snaps to a chapter
      smooth = calm ? Math.round(progress) : smooth + (progress - smooth) * (1 - Math.exp(-6 * dt));

      const i = Math.min(Math.floor(smooth), CAMERA.length - 2);
      const f = THREE.MathUtils.smoothstep(smooth - i, 0, 1);
      const pos = new THREE.Vector3(...(CAMERA[i] as [number, number, number])).lerp(
        new THREE.Vector3(...(CAMERA[i + 1] as [number, number, number])),
        f,
      );
      const sph = new THREE.Spherical().setFromVector3(pos);
      sph.theta += s.orbit.yaw;
      sph.phi = THREE.MathUtils.clamp(sph.phi - s.orbit.pitch, 0.15, Math.PI - 0.5);
      sph.radius *= camera.aspect < 1.1 ? 1.3 : 1.18;
      camera.position.setFromSpherical(sph);
      camera.lookAt(0, -0.15, 0);

      const target = quat(...(POSES[s.pose].slice(1) as [number, number, number]));
      ghostObj.quaternion.copy(target);
      solid.quaternion.copy(s.web);
      lines.quaternion.copy(s.web);
      // Chapter 0 is "authoring" (wireframe); it becomes a solid web object as you scroll.
      const across = THREE.MathUtils.clamp(smooth, 0, 1);
      solidMat.opacity = s.wire ? 0 : across;
      solid.visible = solidMat.opacity > 0.01;
      wireMat.opacity = s.wire ? 0.9 : 1 - across * 0.88;
      ghostObj.visible = s.ghost;
      pickMat.opacity = solidMat.opacity;
      PARTS.forEach((_, n) => {
        const mesh = solid.children[n] as THREE.Mesh;
        mesh.material = s.picked === n ? pickMat : solidMat;
        solid.children[n].visible = lines.children[n].visible = ghostObj.children[n].visible = !s.hidden[n];
      });
      meridianRing.visible = s.meridian;
      keys.forEach((k, n) => {
        k.scale.setScalar(n === s.pose ? 1.9 : 1);
        if (!calm) k.rotation.y += dt;
      });

      renderer.render(scene, camera);
      if (visible && !document.hidden && !calm) raf = requestAnimationFrame(render);
    };

    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(render);
    };
    kick.current = wake;

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      readScroll();
      wake();
    };
    const onScroll = () => {
      readScroll();
      wake();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      last = 0;
      if (visible) onScroll();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(el);
    const lost = (e: Event) => {
      e.preventDefault();
      setFailed(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", lost);
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", wake);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", wake);
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        if (m.material) ([] as THREE.Material[]).concat(m.material).forEach((x) => x.dispose());
      });
      pickMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      kick.current = () => {};
    };
  }, [track]);

  // restart / settle when the motion preference changes
  useEffect(() => kick.current(), [still]);

  // drag to rotate
  const drag = useRef<{ x: number; y: number } | null>(null);

  const choosePose = (i: number) => {
    setPose(i);
    state.current.pose = i;
    paintReadout();
    report();
  };
  const snap = () => {
    state.current.web.copy(quat(...(POSES[state.current.pose].slice(1) as [number, number, number])));
    state.current.orbit = { yaw: 0, pitch: 0 };
    paintReadout();
    kick.current();
    report();
  };
  const nudge = (dx: number, dy: number) => {
    rotate(dx, dy);
    if (modeRef.current === "pose") report();
  };

  return (
    <div className="stage">
      <div
        className="viewport"
        tabIndex={0}
        role="group"
        data-hover
        aria-label="Illustrative 3D scene. Drag, or use arrow keys, to rotate. Home snaps back to the authored pose."
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          const dy = e.clientY - drag.current.y;
          drag.current = { x: e.clientX, y: e.clientY };
          rotate(dx * 0.5, dy * 0.5);
        }}
        onPointerUp={() => {
          drag.current = null;
          report();
        }}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          const map: Record<string, [number, number]> = {
            ArrowLeft: [-5, 0],
            ArrowRight: [5, 0],
            ArrowUp: [0, -5],
            ArrowDown: [0, 5],
          };
          if (map[e.key]) {
            e.preventDefault();
            nudge(...map[e.key]);
          } else if (e.key === "Home") {
            e.preventDefault();
            snap();
          }
        }}
      >
        <div ref={host} className="gl" />
        {failed && (
          <svg className="fallback" viewBox="0 0 400 260" role="img" aria-label="Static drawing of a wireframe object with its authored pose outlined">
            <path d="M200 50 290 100v80l-90 50-90-50v-80zM200 50v180M110 100l180 80M290 100l-180 80" />
            <ellipse cx="200" cy="140" rx="150" ry="42" />
            <text x="200" y="252">
              3D preview unavailable in this browser
            </text>
          </svg>
        )}
        <p className="demo-tag">
          <b>Private project.</b> Illustrative scene, not ScenePort output
        </p>
        <p className="drift">
          <span className="drift-label">PoseCheck drift</span>
          <span ref={drift} className="drift-val">
            0.0°
          </span>
          <span ref={verdict} className="drift-verdict" />
          <span className="drift-meter" aria-hidden="true">
            <span ref={meter} />
          </span>
        </p>
      </div>

      <div className="controls">
        <fieldset className="outliner">
          <legend>Scene objects: select or hide</legend>
          {PARTS.map((name, n) => (
            <span key={name} className="part">
              <button
                className="tgl"
                aria-pressed={picked === n}
                aria-label={`Select ${name}`}
                onClick={() => setPicked(picked === n ? -1 : n)}
              >
                {name}
              </button>
              <button
                className="tgl"
                aria-pressed={!hidden[n]}
                aria-label={`${name} visible`}
                onClick={() => setHidden((h) => h.map((x, k) => (k === n ? !x : x)))}
              >
                <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M1 6c2-3.3 4.700-5 8-5s6 1.700 8 5c-2 3.300-4.700 5-8 5S3 9.300 1 6z" />
                  {hidden[n] ? <path d="M2 11 16 1" /> : <circle cx="9" cy="6" r="2" />}
                </svg>
              </button>
            </span>
          ))}
        </fieldset>
        <fieldset>
          <legend>Authored keyframe</legend>
          {POSES.map(([n], i) => (
            <button key={n} className="tgl" aria-pressed={pose === i} onClick={() => choosePose(i)}>
              {n}
            </button>
          ))}
          <button className="tgl" onClick={snap}>
            Snap to authored
          </button>
        </fieldset>
        <fieldset>
          <legend>Drag and arrows move</legend>
          <button className="tgl" aria-pressed={mode === "pose"} onClick={() => setMode("pose")}>
            Web pose
          </button>
          <button className="tgl" aria-pressed={mode === "view"} onClick={() => setMode("view")}>
            Camera
          </button>
          <button className="tgl" aria-label="Rotate left" onClick={() => nudge(-10, 0)}>
            ←
          </button>
          <button className="tgl" aria-label="Rotate right" onClick={() => nudge(10, 0)}>
            →
          </button>
        </fieldset>
        <fieldset>
          <legend>Studio</legend>
          <button className="tgl" aria-pressed={wire} onClick={() => setWire((v) => !v)}>
            Wireframe
          </button>
          <button className="tgl" aria-pressed={ghost} onClick={() => setGhost((v) => !v)}>
            Authored ghost
          </button>
        </fieldset>
        <fieldset>
          <legend>Meridian</legend>
          <button className="tgl" aria-pressed={meridian} onClick={() => setMeridian((v) => !v)}>
            Guide ring
          </button>
          <span className="ctl-note">A visual stand-in, not the real component’s behaviour.</span>
        </fieldset>
      </div>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
