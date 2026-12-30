import { useState, type CSSProperties } from "react";
import { LINKS, STEPS } from "../data";
import { Arrow, Letters, Magnetic, Reveal, SectionHead, Ticker, useScrollVar } from "../motion";

const PRINCIPLES = [
  ["Inspect before you change", "Look at the actual values and the actual scene first.", "WeightLab, ScenePort"],
  ["Keep a way back", "Edits stay reversible. Originals can be restored, and work happens on copies.", "WeightLab"],
  ["Verify, don’t eyeball", "Run a check on the exported file. Measure pose drift rather than trusting a glance.", "WeightLab, PoseCheck"],
  ["Stay in open formats", "SafeTensors, GGUF, ONNX and NumPy let the work travel to other tools.", "WeightLab"],
  ["Author here, edit there", "Build in the right tool, then deliver something that is still editable on the web.", "ScenePort"],
  ["Precision over decoration", "Show how a value rounds and where a pose differs. The detail is the point.", "Both"],
];

const PATHS = [
  {
    name: "WeightLab path",
    lead: "Numbers first, with a way back.",
    steps: STEPS.map((x) => [x.key, x.body]),
  },
  {
    name: "ScenePort path",
    lead: "Author once, keep editing on the web.",
    steps: [
      ["Author", "Set up objects, transforms, cameras and poses in Blender."],
      ["Export", "Carry the scene into Three.js as an editable scene, not a rendered image or video."],
      ["Edit", "Open the web scene, look it over and adjust it."],
      ["Verify", "Use PoseCheck to compare the authored pose with what the web scene shows."],
    ],
  },
];

function Path({ name, lead, steps }: (typeof PATHS)[number]) {
  const ref = useScrollVar<HTMLDivElement>(0.85, 0.3);
  return (
    <div ref={ref} className="path">
      <div className="path-head">
        <h3>{name}</h3>
        <p className="serif">{lead}</p>
      </div>
      <ol style={{ "--n": steps.length } as CSSProperties}>
        {steps.map(([t, d], i) => (
          <li key={t} style={{ "--at": i / steps.length } as CSSProperties}>
            <span className="path-n" aria-hidden="true">
              {i + 1}
            </span>
            <h4>{t}</h4>
            <p>{d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Approach() {
  return (
    <section id="approach" className="section" aria-labelledby="approach-title">
      <div className="wrap">
        <SectionHead
          n="05"
          label="Process"
          id="approach-title"
          title="Approach"
          intro="Two working paths, then six rules read off how the two projects behave."
        />
        {PATHS.map((x) => (
          <Path key={x.name} {...x} />
        ))}

        <h3 id="principles" className="subhead">
          Six working rules
        </h3>
        <ol className="principles">
          {PRINCIPLES.map(([t, d, from], i) => (
            <Reveal as="li" key={t} variant="rule">
              <div className="principle" data-hover>
                <span className="p-n" aria-hidden="true">
                  {i + 1}
                </span>
                <h4>{t}</h4>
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
  {
    title: "This site",
    lead: "The portfolio stack",
    items: ["React", "TypeScript", "Vite", "Tailwind CSS", "Three.js"],
    text: "What the portfolio you are reading is built with.",
  },
];

export function Capabilities() {
  const [open, setOpen] = useState(0);
  return (
    <section id="capabilities" className="section" aria-labelledby="cap-title">
      <div className="wrap">
        <SectionHead
          n="06"
          label="Stack, as evidenced by the work"
          id="cap-title"
          title="Capabilities"
          intro="Only what the projects and this site involve. No scores, no percentages."
        />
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
  const ref = useScrollVar<HTMLDivElement>(1, 0.7);
  return (
    <>
      <section id="contact" className="section contact" aria-labelledby="ct-title">
        <Ticker items={["WeightLab", "ScenePort", "RageStar"]} />
        <div className="wrap contact-inner">
          <p className="label shead-label">07, Contact</p>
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
            <span>
              <span className="mega-small label">Find me on GitHub</span>
              <span className="mega-handle">rajwardhanspimple</span>
            </span>
            <Arrow />
          </Magnetic>
          <ul className="link-rows">
            {[
              ["WeightLab live demo", "Open the tool in your browser", LINKS.demo],
              ["WeightLab repository", "Source code on GitHub", LINKS.repo],
              ["WeightLab v0.3.0", "Release notes for Expert Zero", LINKS.release],
            ].map(([t, d, href]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <span className="link-title">{t}</span>
                  <span className="link-desc">{d}</span>
                  <Arrow />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
            <li>
              <p>
                <span className="link-title">ScenePort</span>
                <span className="link-desc">Private, so there is no public link</span>
              </p>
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
