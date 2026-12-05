import { React as o } from "../runtime/react.js";
import { Lc, Kc, Xc, Q, Wc, K, mascotSegmentFor } from "./runtime.js";
function useConectaJourney(section, track) {
  Lc(
    () => {
      const sync = ({ progress }) => {
        for (let i = 0; i < 4; i++) Kc(i, Xc(progress * 4 - i));
      };
      const trigger = Q.create({
        trigger: section.current,
        endTrigger: track.current,
        start: "top 82%",
        end: "top 82%",
        onUpdate: sync,
        onRefresh: sync,
      });
      return () => trigger.kill();
    },
    { scope: section },
  );
}
function useConectaPipeline(track, stage, setPipelineStage) {
  Lc(
    () => {
      const screen = stage.current;
      const journey = track.current;
      const stickyTop = () => Number.parseFloat(getComputedStyle(screen).top);
      const travel = () =>
        Math.max(1, journey.offsetHeight - screen.offsetHeight);
      let currentStage = -1;
      const sync = ({ progress }) => {
        const transition = Xc((progress - 0.37) / 0.28);
        const nextStage =
          transition < 0.5 ? -1 : progress < 0.75 ? 0 : progress < 0.9 ? 1 : 2;
        screen.style.setProperty("--conecta-transition", String(transition));
        Kc(4, progress);
        Wc.pipeline = nextStage >= 0;
        if (nextStage !== currentStage) {
          currentStage = nextStage;
          setPipelineStage(nextStage);
        }
      };
      const trigger = Q.create({
        trigger: journey,
        start: () => "top " + stickyTop() + "px",
        end: () => "+=" + travel(),
        onUpdate: sync,
        onRefresh: (state) => {
          journey.style.setProperty(
            "--conecta-pipeline-marker",
            Math.max(0, travel() * 0.68 - stickyTop()) + "px",
          );
          sync(state);
        },
      });
      return () => {
        trigger.kill();
        Wc.flat = 0;
        Wc.pipeline = false;
      };
    },
    { scope: track },
  );
}
function useClosingJourney() {
  const anchor = o.useRef(null);
  Lc(() => {
    const sync = ({ progress }) => Kc(mascotSegmentFor("final"), progress);
    const trigger = Q.create({
      trigger: anchor.current,
      start: "top 96%",
      end: "center 60%",
      onUpdate: sync,
      onRefresh: sync,
    });
    return () => trigger.kill();
  });
  return anchor;
}
function useRiegosProjectsJourney(section) {
  Lc(
    () => {
      const sync = ({ progress }) => Kc(5, progress);
      const trigger = Q.create({
        trigger: section.current,
        start: "top 100%",
        end: "top 24%",
        onUpdate: sync,
        onRefresh: sync,
      });
      return () => trigger.kill();
    },
    { scope: section },
  );
}

function useGrowthReveal(section) {
  Lc(
    () => {
      const group = section.current.querySelector(".conecta-wrap");
      const arrival = Q.create({
        trigger: section.current,
        start: "top 100%",
        end: "top 24%",
        onUpdate: ({ progress }) => Kc(mascotSegmentFor("growth"), progress),
        onRefresh: ({ progress }) => Kc(mascotSegmentFor("growth"), progress),
      });
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return () => arrival.kill();
      // The outer section stays still so refreshes never measure its own transform.
      // Title, card and the mascot's destination rise as one group, in both directions.
      const reveal = K.fromTo(
        group,
        { opacity: 0, y: () => Math.min(200, innerHeight * 0.24) },
        {
          opacity: 1,
          y: 0,
          ease: "power1.out",
          scrollTrigger: {
            trigger: section.current,
            start: "top 100%",
            end: "top 24%",
            scrub: 0.25,
            invalidateOnRefresh: true,
          },
        },
      );
      return () => {
        arrival.kill();
        reveal.scrollTrigger?.kill();
        reveal.revert();
      };
    },
    { scope: section },
  );
}

export {
  useConectaJourney,
  useConectaPipeline,
  useClosingJourney,
  useRiegosProjectsJourney,
  useGrowthReveal,
};
