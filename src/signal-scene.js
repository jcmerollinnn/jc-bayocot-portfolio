import * as THREE from 'three';
import { createSpring } from './motion-spring';

// Adapts the depth, streak, and opacity treatment of ThreeUI's Particle Network.
// See THIRD_PARTY_NOTICES.md for attribution. The pipeline geometry is original.
const stage = document.querySelector('.signal-stage');
const toggle = stage.closest('figure').querySelector('.signal-toggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 901px)');
const landing = document.querySelector('.signal-landing');

function mount() {
  const canvas = stage.querySelector('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4, 4, 1.8, -1.8, .1, 40);
  camera.position.set(0, 3.5, 8);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const field = new THREE.Group();
  scene.add(field);
  scene.add(new THREE.HemisphereLight(0xe5f6dc, 0x346850, 2));
  const key = new THREE.DirectionalLight(0xffe3a2, 2);
  key.position.set(4, 6, 4);
  scene.add(key);

  const jade = new THREE.MeshStandardMaterial({ color: 0x70be95, roughness: .44 });
  const amber = new THREE.MeshStandardMaterial({ color: 0xe4b96e, roughness: .38 });
  const lineMaterial = new THREE.LineBasicMaterial({ transparent: true });
  function applyTheme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    lineMaterial.color.setHex(dark ? 0x9cdec0 : 0x397452);
    lineMaterial.opacity = dark ? .48 : .44;
    jade.color.setHex(dark ? 0x82d5ab : 0x33815a);
    amber.color.setHex(dark ? 0xf0c67e : 0xaa6624);
  }
  applyTheme();
  const routes = Array.from({ length: 8 }, (_, i) => {
    const angle = i * Math.PI / 4;
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.1, Math.sin(angle) * .85, Math.cos(angle) * 1.1),
      new THREE.Vector3(-1.7, Math.sin(angle) * .62, Math.cos(angle) * .76),
      new THREE.Vector3(-.25, Math.sin(angle) * .37, Math.cos(angle) * .44),
      new THREE.Vector3(1.05, 0, 0),
      new THREE.Vector3(3.15, 0, 0),
    ]);
  });
  for (const route of routes) {
    field.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(route.getPoints(45)), lineMaterial));
  }
  const ring = new THREE.TorusGeometry(.65, .022, 8, 56);
  for (const x of [-1.45, -.65, .15]) {
    const gate = new THREE.Mesh(ring, jade);
    gate.position.x = x;
    gate.rotation.y = Math.PI / 2;
    field.add(gate);
  }
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(.3, 1), amber);
  core.position.x = 2.45;
  field.add(core);
  const moteGeometry = new THREE.SphereGeometry(.047, 8, 6);
  const motes = Array.from({ length: 24 }, (_, i) => {
    const mesh = new THREE.Mesh(moteGeometry, i % 4 === 0 ? amber : jade);
    field.add(mesh);
    return mesh;
  });
  const tilt = createSpring({ stiffness: 260, damping: 24 });
  let target = 0;
  let time = 0;
  let last = null;
  let frame = 0;
  let visible = true;
  let paused = reducedMotion.matches;
  let contextLost = false;
  let scrollFrame = 0;
  const coreProjection = new THREE.Vector3();

  function handoff() {
    if (paused || !desktop.matches) {
      canvas.style.transform = '';
      canvas.style.opacity = '';
      landing.style.opacity = '';
      stage.style.removeProperty('--signal-halo-opacity');
      return { progress: 0 };
    }
    const source = stage.getBoundingClientRect();
    const destination = landing.getBoundingClientRect();
    const start = 40;
    const end = Math.max(start + 180, destination.top + scrollY - innerHeight * .36);
    const raw = (scrollY - start) / (end - start);
    const fraction = THREE.MathUtils.clamp(raw, 0, 1);
    const progress = fraction * fraction * (3 - 2 * fraction);
    const x = destination.left + destination.width / 2 - (source.left + source.width / 2);
    const y = destination.top + destination.height / 2 - (source.top + source.height / 2);
    return { progress, source, destination, x, y };
  }

  function paint(delta = 0) {
    const { progress, source, destination, x, y } = handoff();
    field.rotation.y = tilt.step(paused ? 0 : target, delta) * (1 - progress);
    field.position.x = -core.position.x * progress;
    const separation = 1 - THREE.MathUtils.smoothstep(progress, .12, .72);
    if (source && source.width && source.height) {
      // Align the projected orb with the marker before their opacities crossfade.
      const travel = THREE.MathUtils.smoothstep(progress, 0, .82);
      const arrival = THREE.MathUtils.smoothstep(progress, .84, 1);
      const orbWidth = .6 * source.width / (camera.right - camera.left);
      const restingScale = Math.min(1, destination.width / orbWidth);
      const scale = THREE.MathUtils.lerp(1, restingScale, travel);
      core.getWorldPosition(coreProjection).project(camera);
      const translateX = (x - coreProjection.x * source.width / 2 * scale) * travel;
      const translateY = (y + coreProjection.y * source.height / 2 * scale) * travel;
      canvas.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
      canvas.style.opacity = 1 - arrival;
      landing.style.opacity = arrival;
      stage.style.setProperty('--signal-halo-opacity', 1 - THREE.MathUtils.smoothstep(progress, .04, .27));
    }
    lineMaterial.opacity = (document.documentElement.dataset.theme === 'dark' ? .48 : .44) * separation;
    jade.transparent = true;
    jade.opacity = separation;
    core.rotation.set(time * .55, time * .85, .25);
    motes.forEach((mesh, i) => {
      const phase = (time * (.11 + (i % 3) * .018) + i * .381966) % 1;
      const p = routes[i % routes.length].getPoint(phase);
      mesh.position.copy(p);
      const fade = Math.min(1, phase * 12, (1 - phase) * 14) * separation;
      mesh.scale.set(1.8 * fade, fade, fade);
    });
    renderer.render(scene, camera);
  }

  function tick(now) {
    const delta = last === null ? 0 : Math.min(.05, (now - last) / 1000);
    last = now;
    time += delta;
    paint(delta);
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = null;
    if (!contextLost && !paused && desktop.matches && visible && !document.hidden) frame = requestAnimationFrame(tick);
    toggle.textContent = paused ? 'Play motion' : 'Pause motion';
    if (!contextLost) paint();
  }

  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (contextLost || !width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    const halfHeight = Math.max(1.55, 3.8 * height / width);
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.left = -halfHeight * width / height;
    camera.right = -camera.left;
    camera.updateProjectionMatrix();
    paint();
    stage.classList.add('is-rendered');
    toggle.hidden = !desktop.matches;
  }).observe(stage);

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(stage);
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(() => {
    if (contextLost) return;
    applyTheme();
    paint();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  reducedMotion.addEventListener('change', event => { paused = event.matches; sync(); });
  desktop.addEventListener('change', () => { toggle.hidden = contextLost || !desktop.matches; sync(); });
  addEventListener('scroll', () => {
    if (contextLost || paused || !desktop.matches || scrollFrame || (visible && !document.hidden)) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      paint();
    });
  }, { passive: true });
  stage.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') target = (event.offsetX / stage.clientWidth - .5) * .34;
  });
  stage.addEventListener('pointerleave', () => { target = 0; });
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  canvas.addEventListener('webglcontextlost', () => {
    contextLost = true;
    sync();
    stage.classList.remove('is-rendered');
    toggle.hidden = true;
    landing.style.opacity = '';
    stage.style.removeProperty('--signal-halo-opacity');
  });
  sync();
}

try {
  mount();
} catch {
  // The HTML diagram remains visible when WebGL cannot initialize.
}
