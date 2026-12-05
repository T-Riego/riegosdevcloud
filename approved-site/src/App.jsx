import React, { jsx } from "./runtime/react.js";
import { Header } from "./components/Header.js";
import { Hero } from "./components/Hero.js";
import { Button } from "./components/Button.js";
import { Mascot } from "./components/Mascot.js";
import { Desktop, Phone } from "./components/Devices.js";
import { Preloader } from "./components/Preloader.js";
import { Cursor } from "./components/Cursor.js";
import { createConectaDemo } from "./components/ConectaDemo.js";
import { createRiegosProjects } from "./components/Projects.js";
import { createRiegosGrowth } from "./components/Growth.js";
import { createRiegosClosing } from "./components/Closing.js";
import {
  useConectaJourney,
  useConectaPipeline,
  useClosingJourney,
  useRiegosProjectsJourney,
  useGrowthReveal,
} from "./animations/journeys.js";
import { Vc, Hc, Qc, $c, zc, Zc, Q } from "./animations/runtime.js";

const Demo = createConectaDemo(
  React,
  Desktop,
  Phone,
  useConectaJourney,
  useConectaPipeline,
);
const Projects = createRiegosProjects(React, useRiegosProjectsJourney);
const Growth = createRiegosGrowth(React, useGrowthReveal);
const { Closing, Footer } = createRiegosClosing(jsx, {
  Button,
  Mascot,
  useJourney: useClosingJourney,
});
const sceneUrl = new URL("/assets/SceneCanvas-juk2FaRL.js", location.origin)
  .href;
const Scene = React.lazy(() =>
  import(/* @vite-ignore */ sceneUrl).then((module) => module.t),
);

export default function App() {
  const reducedMotion = Vc();
  const isTouch = Hc();
  const [webgl] = React.useState(() => Qc());
  const showScene = webgl && !reducedMotion;
  zc(reducedMotion || isTouch);
  Zc();

  React.useEffect(() => {
    if (!webgl) $c();
    document.fonts.ready.then(() => Q.refresh());
    const refresh = () => Q.refresh();
    window.addEventListener("load", refresh);
    return () => window.removeEventListener("load", refresh);
  }, [webgl]);

  return (
    <div className="relative isolate">
      <a href="#conteudo" className="skip-link">
        Pular pro conteúdo
      </a>
      <Preloader waitForCutu={showScene} />
      {!reducedMotion && <Cursor />}
      <Header />
      {showScene && (
        <React.Suspense fallback={null}>
          <Scene isTouch={isTouch} physics />
        </React.Suspense>
      )}
      <main id="conteudo" className="relative z-10">
        <Hero />
        <Demo />
        <Projects />
        <Growth />
        <Closing />
      </main>
      <Footer />
    </div>
  );
}
