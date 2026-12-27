import "./animations/action-touch.js";
import "./styles/action-motion.css";
import { installProjectEffects } from "./animations/project-effects.js";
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
import { Vc, Hc, Jc, Qc, $c, zc, Zc, Q } from "./animations/runtime.js";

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
  import(/* @vite-ignore */ sceneUrl)
    .then((module) => module.t)
    .catch(() => {
      $c();
      return { default: () => null };
    }),
);

export default function App() {
  React.useEffect(installProjectEffects, []);
  const reducedMotion = Vc();
  const isTouch = Hc();
  const [interactive, setInteractive] = React.useState(() => !isTouch || Boolean(location.hash) || window.scrollY > 0);
  const [saveData] = React.useState(() => Boolean(navigator.connection?.saveData));
  const [webgl, setWebgl] = React.useState(null);
  React.useEffect(() => {
    if (saveData || reducedMotion || interactive) return;
    const controller = new AbortController();
    const activate = () => {
      controller.abort();
      setInteractive(true);
    };
    for (const event of ["pointerdown", "keydown", "scroll"]) {
      window.addEventListener(event, activate, { passive: true, signal: controller.signal });
    }
    return () => controller.abort();
  }, [interactive, reducedMotion, saveData]);
  React.useEffect(() => {
    if (interactive && !saveData && !reducedMotion && webgl === null) setWebgl(Qc());
  }, [interactive, reducedMotion, saveData, webgl]);
  const [ready, setReady] = React.useState(false);
  const [physics, setPhysics] = React.useState(false);
  const showScene = webgl === true && !reducedMotion;
  React.useEffect(() => {
    if (!showScene) return;
    return Jc(() => setReady(true));
  }, [showScene]);

  // Keep the optional falling shapes out of the critical rendering path.
  React.useEffect(() => {
    if (!ready || !showScene) return;
    const start = () => {
      if (window.scrollY >= innerHeight * 1.15) return;
      setPhysics(true);
      window.removeEventListener("scroll", start);
    };
    const timer = setTimeout(() => {
      window.addEventListener("scroll", start, { passive: true });
      start();
    }, 350);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", start);
    };
  }, [ready, showScene]);
  zc(reducedMotion || isTouch);
  Zc();

  React.useEffect(() => {
    if (webgl === false || saveData) $c();
  }, [webgl, saveData]);

  React.useEffect(() => {
    document.fonts.ready.then(() => Q.refresh());
    const refresh = () => Q.refresh();
    window.addEventListener("load", refresh);
    return () => window.removeEventListener("load", refresh);
  }, []);

  return (
    <div className="relative isolate">
      <a href="#conteudo" className="skip-link">
        Pular pro conteúdo
      </a>
      <Preloader />
      {!reducedMotion && <Cursor />}
      <Header />
      {showScene && (
        <React.Suspense fallback={null}>
          <Scene isTouch={isTouch} physics={physics} />
        </React.Suspense>
      )}
      <main id="conteudo" className="relative z-10" data-loading-scene={(!saveData && !reducedMotion && webgl !== false && !ready) || undefined}>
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
