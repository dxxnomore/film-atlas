import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { filmBoxes, loadFilmBoxes } from './box-model.js';

const stage = document.querySelector('.archive-cartridge-stage');
const canvas = stage.querySelector('canvas');
const canvasLabel = canvas.getAttribute('aria-label');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const interval = 3400;
const transition = 780;
const wrap = THREE.MathUtils.euclideanModulo;
const count = filmBoxes.length;

function describeBox(index) {
  const { brand, name } = filmBoxes[index];
  canvas.setAttribute('aria-label', `${canvasLabel} · ${brand} ${name}`);
}

function makeShadows(scene) {
  const surface = document.createElement('canvas');
  surface.width = surface.height = 128;
  const context = surface.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 63);
  gradient.addColorStop(0, 'rgba(64, 44, 28, .50)');
  gradient.addColorStop(.45, 'rgba(64, 44, 28, .23)');
  gradient.addColorStop(1, 'rgba(64, 44, 28, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const map = new THREE.CanvasTexture(surface);
  map.colorSpace = THREE.SRGBColorSpace;
  const geometry = new THREE.PlaneGeometry(2.5, .65);

  return filmBoxes.map(() => {
    const shadow = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      map, transparent: true, depthWrite: false
    }));
    shadow.rotation.x = -Math.PI / 2.65;
    scene.add(shadow);
    return shadow;
  });
}

async function start() {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 60);
  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(environment, .035).texture;
  scene.environmentIntensity = .28;
  environment.dispose();
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight('#fffaf3', '#c3b8a9', .76));
  const light = new THREE.DirectionalLight('#fff9f1', 1.28);
  light.position.set(-3, 5, 7);
  scene.add(light);
  const fill = new THREE.DirectionalLight('#fff9f1', .44);
  fill.position.set(4, 2, -3);
  scene.add(fill);

  const boxes = await loadFilmBoxes(renderer);
  const shadows = makeShadows(scene);
  for (const { body } of boxes) scene.add(body);
  const times = { from: 0, to: 0, start: 0, next: performance.now() + interval };
  const inspection = { yaw: 0, pitch: 0, index: 0 };
  let playing = !reduceMotion.matches;
  let inView = true;
  let pointer = null;
  let position = 0;

  function setPlaying(value) {
    playing = value;
    if (playing) times.next = performance.now() + interval;
    stage.dataset.playing = String(playing);
  }

  function advance(direction, time) {
    if (times.from !== times.to) return;
    times.to = times.from + direction;
    times.start = time;
    times.next = time + interval;
    inspection.index = wrap(times.to, count);
    inspection.yaw = inspection.pitch = 0;
    describeBox(inspection.index);
    stage.dataset.selected = String(inspection.index);
  }

  function render(time) {
    if (!inView) return;
    if (playing && !pointer && time >= times.next) advance(1, time);
    const progress = times.from === times.to ? 1 : Math.min(1, (time - times.start) / transition);
    const eased = progress * progress * (3 - 2 * progress);
    position = THREE.MathUtils.lerp(times.from, times.to, eased);
    if (progress === 1) times.from = times.to = wrap(times.to, count);

    boxes.forEach(({ body, faces }, index) => {
      const distance = wrap(index - position + count / 2, count) - count / 2;
      const abs = Math.abs(distance);
      const front = Math.max(0, 1 - abs);
      const opacity = 1 - THREE.MathUtils.smoothstep(abs, 1.06, 1.61);
      const active = index === inspection.index;
      const float = playing && !reduceMotion.matches ? .16 * Math.sin(time * .0011 + index * 2) : 0;
      body.visible = opacity > .005;
      body.position.set(distance * 2.19, .10 + front * .10, -.57 * abs);
      body.scale.setScalar(.73 + front * .53);
      body.rotation.set(
        .23 + (active ? inspection.pitch : 0),
        -.36 - .27 * distance + float + (active ? inspection.yaw : 0),
        -.08 + .09 * distance
      );
      for (const face of faces) face.opacity = opacity;
      const shadow = shadows[index];
      shadow.visible = body.visible;
      shadow.position.set(body.position.x, -1.02 + .12 * abs, body.position.z - .08);
      shadow.scale.setScalar(.73 + front * .35);
      shadow.material.opacity = opacity * (.62 + front * .28);
    });
    stage.dataset.yaw = inspection.yaw.toFixed(4);
    renderer.render(scene, camera);
  }

  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(0, .21, Math.max(4.65, 9.5 / camera.aspect));
    camera.lookAt(0, .12, 0);
    camera.updateProjectionMatrix();
    render(performance.now());
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || times.from !== times.to) return;
    setPlaying(false);
    pointer = {id: event.pointerId, x: event.clientX, y: event.clientY};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    inspection.yaw += (event.clientX - pointer.x) * .013;
    inspection.pitch = THREE.MathUtils.clamp(inspection.pitch + (event.clientY - pointer.y) * .008, -.62, .62);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    render(performance.now());
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, event => {
      if (pointer?.id === event.pointerId) pointer = null;
    });
  }
  canvas.addEventListener('focus', () => setPlaying(false));
  canvas.addEventListener('blur', () => setPlaying(!reduceMotion.matches));
  canvas.addEventListener('keydown', event => {
    if (event.code === 'Space') {
      event.preventDefault();
      setPlaying(!playing);
      return;
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    setPlaying(false);
    advance(event.key === 'ArrowLeft' ? -1 : 1, performance.now());
  });
  reduceMotion.addEventListener('change', event => {
    if (event.matches) setPlaying(false);
  });
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) times.next = performance.now() + interval;
  }).observe(stage);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    renderer.setAnimationLoop(null);
    stage.dataset.ready = 'unavailable';
  });

  setPlaying(playing);
  describeBox(0);
  stage.dataset.selected = '0';
  resize();
  stage.dataset.ready = 'true';
  renderer.setAnimationLoop(render);
}

start().catch(error => {
  stage.dataset.ready = 'unavailable';
  console.error('Could not render the film cartons', error);
});
