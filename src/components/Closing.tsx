import { useState } from "react";
import { LINKS } from "../data";
import { Arrow, FillText, Letters, Magnetic, Reveal, useScrollVar } from "../motion";

const PRINCIPLES = [
  ["Inspect before you change", "Look at the actual values and the actual scene first.", "WeightLab, ScenePort"],
  ["Keep a way back", "Edits stay reversible. Originals can be restored, and work happens on copies.", "WeightLab"],
  ["Verify, don’t eyeball", "Run a check on the exported file. Measure pose drift rather than trusting a glance.", "WeightLab, PoseCheck"],
  ["Stay in open formats", "SafeTensors, GGUF, ONNX and NumPy let the work travel to other tools.", "WeightLab"],
  ["Author here, edit there", "Build in the right tool, then deliver something that is still editable on the web.", "ScenePort"],
  ["Precision over decoration", "Show how a value rounds and where a pose differs. The detail is the point.", "Both"],
];

export function Principles() {
  return (
    <section id="principles" className="blue-sec scroll-mt-16" aria-labelledby="pr-title">
      <div className="wrap py-24 md:py-36">
        <h2 id="pr-title" className="display">
          <FillText text="Principles" />
        </h2>
        <p className="lede mt-6">Six working rules, read off how the two projects behave.</p>
        <ol className="principles">
          {PRINCIPLES.map(([t, d, from], i) => (
            <Reveal as="li" key={t} variant="rule">
              <div className="principle" data-hover>
                <span className="p-n" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{t}</h3>
                <p>{d}</p>
                <p className="p-from">Seen in: {from}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

const CAPS = [
  {
    title: "Model-weight tooling",
    lead: "From WeightLab",
    items: ["BF16", "Qwen", "SafeTensors", "GGUF", "ONNX", "NumPy", "Edit", "Restore", "Check", "Save", "Export"],
    text: "Inspecting and editing neural-network weights, with a reversible workflow and four interchange formats.",
  },
  {
    title: "3D and web",
    lead: "From ScenePort",
    items: ["Blender", "Three.js", "WebGL", "Scene pipelines", "Pose and drift checking"],
    text: "Moving authored scenes onto the web as editable Three.js, and checking that poses arrive as intended.",
  },
  {
    title: "Interface craft",
    lead: "Across both, and this page",
    items: ["Editorial typography", "Interaction design", "Motion", "Accessibility"],
    text: "Making dense, technical material readable and operable, including by keyboard and with motion turned off.",
  },
];

export function Capabilities() {
  const [open, setOpen] = useState(0);
  return (
    <section id="capabilities" className="relative scroll-mt-16" aria-labelledby="cap-title">
      <div className="wrap py-24 md:py-36">
        <h2 id="cap-title" className="display">
          <FillText text="Capabilities" />
        </h2>
        <p className="body mt-6">Only what the two projects involve. No scores, no percentages.</p>
        <div className="mt-14 border-t-2 border-ink">
          {CAPS.map((c, i) => (
            <div key={c.title} className={`cap ${open === i ? "open" : ""}`}>
              <h3>
                <button
                  id={`cap-b${i}`}
                  aria-expanded={open === i}
                  aria-controls={`cap-p${i}`}
                  onClick={() => setOpen(open === i ? -1 : i)}
                >
                  <span className="cap-title">
                    <Letters text={c.title} />
                  </span>
                  <span className="cap-lead">{c.lead}</span>
                  <span className="cap-sign" aria-hidden="true" />
                </button>
              </h3>
              <div id={`cap-p${i}`} role="region" aria-labelledby={`cap-b${i}`} className="cap-panel" inert={open !== i}>
                <div>
                  <p className="body">{c.text}</p>
                  <ul>
                    {c.items.map((x, k) => (
                      <li key={x} style={{ transitionDelay: `${k * 35}ms` }}>
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const ref = useScrollVar<HTMLDivElement>(1, 0.78);
  return (
    <>
      <section id="contact" className="contact scroll-mt-16" aria-labelledby="ct-title">
        <div className="wrap py-24 md:py-36">
          <h2 id="ct-title" className="contact-title">
            <Reveal as="span" variant="line">
              The code is
            </Reveal>
            <Reveal as="span" variant="line" delay={120} className="serif">
              the conversation.
            </Reveal>
          </h2>
          <p className="lede mt-8">GitHub is the one place to reach me and follow the work.</p>
          <Magnetic href={LINKS.github} className="mega">
            <span>Find me on GitHub</span>
            <Arrow />
          </Magnetic>
          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-2">
            <li>
              <a className="ulink tap" href={LINKS.demo} target="_blank" rel="noopener noreferrer">
                WeightLab live demo<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a className="ulink tap" href={LINKS.repo} target="_blank" rel="noopener noreferrer">
                WeightLab repository<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </div>
      </section>
      <footer className="footer">
        <div ref={ref} className="overflow-hidden" aria-hidden="true">
          <p className="footer-mark">RAGESTAR</p>
        </div>
        <div className="wrap footer-meta">
          <p>Rajwardhan Pimple, “RageStar”</p>
          <p>Built with React, TypeScript, Vite, Tailwind CSS and Three.js</p>
          <a className="ulink tap" href="#top">
            Back to top
          </a>
        </div>
      </footer>
    </>
  );
}
