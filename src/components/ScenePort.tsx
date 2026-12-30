import { useRef } from "react";
import { Reveal, useInView, useScrollVar } from "../motion";
import SceneStage from "./SceneStage";

const CHAPTERS = [
  {
    name: "Author in Blender",
    body: "The scene begins where 3D work belongs, in Blender: objects, transforms, cameras and poses are set up with proper authoring tools.",
    note: "In the demo: a bare wireframe.",
  },
  {
    name: "Bring it to the web",
    body: "ScenePort carries the scene into Three.js as an editable scene. It is not a rendered image or a video. The objects are still objects, and they can still be changed.",
    note: "In the demo: scrolling turns the wireframe into a solid, live object.",
  },
  {
    name: "PoseCheck",
    body: "A pose can drift on the way across, for instance through differences in axes, rotation order or interpolation. PoseCheck is the step concerned with that drift: compare the authored pose with what the web scene shows, and verify instead of eyeballing.",
    note: "Try it: rotate the solid away from its ghost and watch the readout.",
  },
  {
    name: "Studio",
    body: "Studio is the editing side of ScenePort: the environment where the web scene is opened, looked over and adjusted.",
    note: "In the demo: switch wireframe and the authored ghost.",
  },
  {
    name: "Meridian",
    body: "Meridian is a named part of ScenePort, within the same path from Blender to the web. ScenePort is private, so this page names it and makes no further claims about its internals.",
    note: "In the demo: the guide ring is only a visual marker.",
  },
];

function Pipeline() {
  const [ref, inView] = useInView<HTMLOListElement>();
  return (
    <ol ref={ref} className={`pipeline ${inView ? "in" : ""}`} aria-label="Pipeline from Blender to editable Three.js">
      {[
        ["Blender", "Author the scene"],
        ["ScenePort", "Carry it across"],
        ["Three.js", "Keep editing on the web"],
        ["PoseCheck", "Verify the pose"],
      ].map(([a, b], i) => (
        <li key={a} style={{ transitionDelay: `${i * 160}ms` }}>
          <b>{a}</b>
          <span>{b}</span>
        </li>
      ))}
    </ol>
  );
}

export default function ScenePort() {
  const track = useRef<HTMLDivElement>(null);
  const head = useScrollVar<HTMLDivElement>(1, 0);
  return (
    <section id="sceneport" className="section project-sec sp-sec" aria-labelledby="sp-title">
      <div ref={head} className="spread">
        <span className="numeral" aria-hidden="true">
          04
        </span>
        <div className="wrap relative">
          <p className="label spread-kicker">Project 02</p>
          <p className="private">
            <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true">
              <path d="M4 8V5a4 4 0 0 1 8 0v3M2 8h12v8H2z" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
            Private project
          </p>
          <h2 id="sp-title" className="giant">
            <Reveal as="span" variant="line">
              Scene
            </Reveal>
            <Reveal as="span" variant="line" delay={120} className="giant-outline">
              Port
            </Reveal>
          </h2>
          <div className="grid-12 mt-10">
            <p className="lede col-span-12 md:col-span-7">
              Takes scenes from Blender to the web as editable Three.js, so the work stays a scene you can open and change.
              It includes PoseCheck for stock GLB and glTF animation.
            </p>
            <p className="footnote col-span-12 md:col-span-4 md:col-start-9">
              There is no public repository or demo, so none is linked. Everything below describes the project in general
              terms.
            </p>
          </div>
          <Pipeline />
        </div>
      </div>

      <div className="wrap">
        <h3 className="subhead">Interactive preview, private project</h3>
        <p className="body">
          Scroll through five chapters while the scene responds. It is an illustration built for this page, not ScenePort’s
          code or output.
        </p>
      </div>

      <div ref={track} className="wrap world">
        <div className="world-stage">
          <SceneStage track={track} />
        </div>
        <ol className="world-copy">
          {CHAPTERS.map((c, i) => (
            <li key={c.name} data-chapter className="chapter">
              <Reveal>
                <p className="step-n">
                  Chapter {i + 1} of {CHAPTERS.length}
                </p>
                <h3>{c.name}</h3>
                <p className="body">{c.body}</p>
                <p className="footnote">{c.note}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>

      <div className="wrap py-24">
        <table className="spec">
          <caption>ScenePort at a glance</caption>
          <tbody>
            {[
              ["Source", "Blender"],
              ["Target", "Editable Three.js"],
              ["Checks", "PoseCheck drift"],
              ["Animation", "Stock GLB and glTF"],
              ["Environment", "Studio"],
              ["Component", "Meridian"],
              ["Status", "Private"],
            ].map(([k, v]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
