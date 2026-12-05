// Keep the captured runtime at a stable URL for the lazy 3D modules.
const runtimeUrl = new URL("/runtime/motion.js", location.origin).href;
const runtime = await import(/* @vite-ignore */ runtimeUrl);
export const { Kc, Lc, Wc, Jc, K, Q, jc, Rc, Vc, Hc, Qc, $c, zc, Zc } = runtime;
export const Xc = runtime.i;
export const mascotSegmentFor = runtime.mascotSegmentFor;
