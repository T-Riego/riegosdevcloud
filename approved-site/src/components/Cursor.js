import { React as o, jsx as $ } from "../runtime/react.js";
import { Lc, Wc, K } from "../animations/runtime.js";
function Rl() {
  let e = (0, o.useRef)(null),
    t = (0, o.useRef)(null);
  return (
    Lc(() => {
      let n = e.current;
      if (
        !n ||
        !window.matchMedia(`(pointer: fine)`).matches ||
        window.matchMedia(`(prefers-reduced-motion: reduce)`).matches
      )
        return;
      (document.documentElement.classList.add(`has-cursor`),
        K.set(n, { xPercent: -50, yPercent: -50, opacity: 0 }));
      let r = K.quickTo(n, `x`, { duration: 0.25, ease: `power3` }),
        i = K.quickTo(n, `y`, { duration: 0.25, ease: `power3` }),
        a = !1,
        o = !1,
        s = !1,
        c = (e) => {
          (a ||
            ((a = !0),
            K.set(n, { x: e.clientX, y: e.clientY }),
            K.to(n, { opacity: 1, duration: 0.3 })),
            r(e.clientX),
            i(e.clientY));
          let t = !!e.target?.closest?.(`a,button`);
          t !== s &&
            ((s = t),
            K.to(n, {
              scale: s ? 2.2 : 1,
              duration: 0.35,
              ease: `power3.out`,
            }));
        },
        l = () => {
          let e = Wc.hoverCutu && !s;
          e !== o &&
            ((o = e),
            K.to(n, {
              width: e ? 36 : 12,
              height: e ? 36 : 12,
              duration: 0.45,
              ease: `expo.out`,
            }),
            K.to(t.current, { opacity: +!!e, duration: 0.25 }));
        },
        u = () => K.to(n, { opacity: 0, duration: 0.2 }),
        d = () => a && K.to(n, { opacity: 1, duration: 0.2 });
      return (
        window.addEventListener(`pointermove`, c, { passive: !0 }),
        document.documentElement.addEventListener(`pointerleave`, u),
        document.documentElement.addEventListener(`pointerenter`, d),
        K.ticker.add(l),
        () => {
          (document.documentElement.classList.remove(`has-cursor`),
            window.removeEventListener(`pointermove`, c),
            document.documentElement.removeEventListener(`pointerleave`, u),
            document.documentElement.removeEventListener(`pointerenter`, d),
            K.ticker.remove(l));
        }
      );
    }),
    (0, $.jsx)(`div`, {
      ref: e,
      "aria-hidden": `true`,
      className: `riegos-cursor pointer-events-none fixed left-0 top-0 z-[70] hidden size-3 place-items-center rounded-full bg-ember [@media(pointer:fine)]:grid motion-reduce:!hidden`,
      children: (0, $.jsx)(`span`, {
        ref: t,
        className: `text-ink opacity-0`,
        style: { fontSize: 9, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap" },
        children: "Pipop",
      }),
    })
  );
}
export { Rl as Cursor };
