import { React as o, jsx as $ } from "../runtime/react.js";
import { Lc, Wc, Jc, K, Q, jc, Rc } from "../animations/runtime.js";
import { brandLogo } from "../theme.js";
function Ll({ waitForCutu: e }) {
  let t = (0, o.useRef)(null),
    [n, i] = (0, o.useState)(!1);
  return (
    Lc(() => {
      let n = window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,
        r = document.querySelector(`[data-hero-title]`),
        a = document.querySelectorAll(`[data-hero]`),
        o = new Promise((t) => {
          if (!e) return t();
          Jc(() => t());
        }),
        s = Promise.race([
          Promise.all([
            document.fonts.ready,
            o,
            new Promise((e) => setTimeout(e, n ? 0 : 700)),
          ]),
          new Promise((e) => setTimeout(e, 3500)),
        ]);
      if (n) {
        s.then(() => {
          ((Wc.revealed = !0), i(!0), Q.refresh());
        });
        return;
      }
      (Rc.current?.stop(),
        K.set(a, { opacity: 0, y: 28 }),
        r && K.set(r, { opacity: 0 }));
      let c = null;
      return (
        s.then(() => {
          let e = K.timeline({
            onComplete: () => {
              (i(!0), Rc.current?.start(), Q.refresh());
            },
          });
          (e
            .to(`[data-pre-mark]`, {
              y: -24,
              opacity: 0,
              duration: 0.45,
              ease: `power2.in`,
            })
            .to(
              t.current,
              {
                clipPath: `inset(0 0 100% 0)`,
                duration: 0.9,
                ease: `expo.inOut`,
              },
              `-=0.1`,
            )
            .add(() => {
              Wc.revealed = !0;
            }, `-=0.55`),
            r &&
              ((c = jc.create(r, {
                type: `lines`,
                mask: `lines`,
                linesClass: `pb-[0.06em]`,
              })),
              e
                .set(r, { opacity: 1 }, `-=0.6`)
                .from(
                  c.lines,
                  {
                    yPercent: 110,
                    duration: 1.1,
                    ease: `expo.out`,
                    stagger: 0.09,
                  },
                  `-=0.6`,
                )),
            e.to(
              a,
              {
                opacity: 1,
                y: 0,
                duration: 0.9,
                ease: `power3.out`,
                stagger: 0.07,
              },
              `-=0.9`,
            ));
        }),
        () => c?.revert()
      );
    }),
    n
      ? null
      : (0, $.jsx)(`div`, {
          ref: t,
          "aria-hidden": `true`,
          className: `fixed inset-0 z-[60] grid place-items-center bg-ivory`,
          style: { clipPath: `inset(0 0 0% 0)` },
          children: (0, $.jsxs)(`div`, {
            "data-pre-mark": !0,
            className: `flex flex-col items-center`,
            children: [
              (0, $.jsx)(`img`, {
                src: brandLogo(),
                alt: `Riegos Dev`,
                width: 600,
                height: 101,
                className: `h-9 w-auto sm:h-11`,
              }),
              (0, $.jsx)(`span`, {
                className: `pre-dot mt-7 size-2.5 rounded-full bg-ember`,
              }),
            ],
          }),
        })
  );
}
export { Ll as Preloader };
