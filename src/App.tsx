import { Cursor, Header, WeightField } from "./components/Chrome";
import { Approach, Capabilities, Contact } from "./components/Closing";
import { Hero, Profile, Work } from "./components/Intro";
import ScenePort from "./components/ScenePort";
import WeightLab from "./components/WeightLab";
import { MotionProvider } from "./motion";

export default function App() {
  return (
    <MotionProvider>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <WeightField />
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Profile />
        <Work />
        <WeightLab />
        <ScenePort />
        <Approach />
        <Capabilities />
        <Contact />
      </main>
      <Cursor />
    </MotionProvider>
  );
}
