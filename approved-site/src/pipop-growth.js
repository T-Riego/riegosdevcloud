import {
  AnimationMixer,
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  LoopOnce,
  MathUtils,
  OrthographicCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export async function createPipop(canvas, context, host) {
  // Read the same pose as the main page without mounting its scroll or physics engine.
  const stages = new URL("/runtime/mascot-stages.js", location.origin).href;
  const source = new URL("/runtime/mascot-model.js", location.origin).href;
  const [{ mascotPoses }, { scene: model, animations }] = await Promise.all([
    import(/* @vite-ignore */ stages),
    import(/* @vite-ignore */ source).then(({ modelUrl }) => new GLTFLoader().loadAsync(modelUrl)),
  ]);
  const pose = mascotPoses.growth;
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  canvas.setAttribute("aria-hidden", "true");
  const scene = new Scene();
  const rig = new Group();
  const mixer = new AnimationMixer(model);
  const actions = new Map(
    animations.map((clip) => [clip.name, mixer.clipAction(clip)]),
  );
  const idle = actions.get(pose.base);
  idle.play();
  mixer.update(0);
  const bounds = new Box3();
  model.updateMatrixWorld(true);
  model.traverse((node) => {
    if (/^Eco/.test(node.name)) node.visible = false;
    if (node.isMesh && /^(Corpo|Pe_)/.test(node.name))
      bounds.expandByObject(node);
  });
  const size = bounds.getSize(new Vector3());
  const center = bounds.getCenter(new Vector3());
  model.position.sub(center);
  rig.add(model);
  scene.add(rig, new HemisphereLight(0xfffaf3, 0xffe6d4, 1.25));
  for (const [x, y, z, power] of [
    [-4, 6, 4, 1.8],
    [4, 2, 3, 0.85],
    [2, 4, -3, 2.4],
  ]) {
    const light = new DirectionalLight(0xffffff, power);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const radius = Math.max(size.x * 1.15, size.y) * 0.84;
  const camera = new OrthographicCamera(
    -radius,
    radius,
    radius,
    -radius,
    0.1,
    100,
  );
  camera.position.z = 14;
  function resize() {
    const side = Math.round(
      host.clientWidth * 1.36 * Math.min(devicePixelRatio, 2),
    );
    renderer.setSize(side, side, false);
  }
  const observer = new ResizeObserver(resize);
  const gaze = model.getObjectByName("Olhar_CTRL");
  const authoredGaze = gaze?.position.clone();
  const effects = [
    "Sinal_CTRL",
    "Sinal_2_CTRL",
    "Rastro_0_CTRL",
    "Rastro_1_CTRL",
    "Rastro_2_CTRL",
  ]
    .map((name) => model.getObjectByName(name))
    .filter(Boolean);
  let active = idle;
  let elapsed = 0,
    nextLook = 0,
    previous = 0,
    frame = 0,
    jumpAt = -10;
  let x = 0,
    y = 0,
    until = 0,
    lookX = 0,
    lookY = 0,
    tap = 0;
  function point(event) {
    x = (2 * event.clientX) / innerWidth - 1;
    y = 1 - (2 * event.clientY) / innerHeight;
    until = event.pointerType === "touch" ? elapsed + 2.5 : Infinity;
  }
  function release() {
    until = 0;
  }
  function gesture(name) {
    const action = actions.get(name);
    if (!action || active === action) return;
    action.reset().setLoop(LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play().crossFadeFrom(active, 0.2, false);
    active = action;
    nextLook = elapsed + 9;
  }
  mixer.addEventListener("finished", ({ action }) => {
    if (action !== active) return;
    idle.reset().play().crossFadeFrom(action, 0.35, false);
    active = idle;
  });
  function draw(now) {
    const dt = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    elapsed += dt;
    if (active === idle && elapsed >= nextLook) gesture(pose.arrive);
    const px =
      (elapsed < until ? x : Math.sin(elapsed * 0.45) * 0.45) * pose.follow;
    const py =
      (elapsed < until ? y : Math.cos(elapsed * 0.37) * 0.25) * pose.follow;
    const damp = MathUtils.damp;
    rig.rotation.y = damp(rig.rotation.y, pose.yaw + px * 0.55, 6, dt);
    rig.rotation.x = damp(rig.rotation.x, pose.pitch - py * 0.22, 6, dt);
    rig.position.x = damp(rig.position.x, px * 0.18, 9, dt);
    const age = elapsed - jumpAt;
    const jump = Math.max(0, age * (7.5 - 17 * age));
    rig.position.y =
      lookY * 0.1 + Math.sin(elapsed * 1.6) * pose.bob * size.y + jump;
    // Unchanged animation tracks may skip writes. Never accumulate our offset.
    if (gaze) gaze.position.copy(authoredGaze);
    mixer.update(dt);
    if (gaze) {
      authoredGaze.copy(gaze.position);
      lookX = damp(lookX, px, 7, dt);
      lookY = damp(lookY, py, 7, dt);
      gaze.position.x += lookX * 0.06;
      gaze.position.y += lookY * 0.045;
    }
    for (const part of effects) part.visible = active !== idle;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }
  return {
    start() {
      if (frame) return;
      resize();
      observer.observe(host);
      window.addEventListener("pointermove", point, { passive: true });
      window.addEventListener("pointerdown", point, { passive: true });
      document.documentElement.addEventListener("pointerleave", release);
      previous = performance.now();
      draw(previous);
      host.prepend(canvas);
    },
    pause() {
      cancelAnimationFrame(frame);
      frame = 0;
      observer.disconnect();
      window.removeEventListener("pointermove", point);
      window.removeEventListener("pointerdown", point);
      document.documentElement.removeEventListener("pointerleave", release);
      canvas.remove();
    },
    react() {
      if (elapsed - jumpAt < 0.45) return;
      jumpAt = elapsed;
      gesture(["notify", "interact", "success", "connected"][tap++ % 4]);
    },
  };
}
