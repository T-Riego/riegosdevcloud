// An HTML/CSS sculpture of the approved vector. It is present in the initial
// render and does not load a 3D engine, a model, video or a canvas runtime.
export function PontoScene() {
  return (
    <div className="ponto-scene" aria-hidden="true">
      <div className="ponto-scene-light" />
      <svg className="ponto-orbits" viewBox="0 0 600 600" fill="none">
        <ellipse cx="300" cy="300" rx="280" ry="118" transform="rotate(-35 300 300)" />
        <ellipse cx="300" cy="300" rx="280" ry="118" transform="rotate(55 300 300)" />
        <path d="M20 300h60m440 0h60M300 20v60m0 440v60" />
      </svg>
      <div className="ponto-sculpture">
        <div className="ponto-depth ponto-depth-back" />
        <div className="ponto-depth ponto-depth-middle" />
        <div className="ponto-depth ponto-depth-front" />
        <div className="ponto-face" />
      </div>
      <div className="ponto-scene-floor" />
    </div>
  )
}
