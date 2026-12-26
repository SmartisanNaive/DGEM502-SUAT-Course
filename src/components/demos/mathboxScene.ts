import { mathBox } from 'mathbox';
import { Vector3, WebGL1Renderer, type PerspectiveCamera } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { surfaces, type EigenShape, type Pair } from './surfaceModels';

export function createScene(element: HTMLElement, lesson: keyof typeof surfaces) {
  const model = surfaces[lesson];
  const { minimum: [a, b], radius, yRange: [yMin, yMax], value } = model;
  let currentShape: EigenShape = 'spd';
  // MathBox 2 uses GLSL ES 1.00 shaders and requires derivatives for shaded surfaces.
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!context?.getExtension('OES_standard_derivatives') || !context.getExtension('OES_texture_float') ||
      !context.getParameter(context.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) {
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }
  const box = mathBox({
    element,
    plugins: ['bind', 'renderer', 'size', 'scene', 'camera', 'time', 'render', 'mathbox'],
    renderer: { klass: WebGL1Renderer, parameters: { canvas, context, alpha: true, antialias: true } },
    mathbox: { warmup: 0, inspect: false },
    camera: { fov: 38 },
  });
  box.set({ focus: 5 });
  const three = box.three;
  const renderer: WebGL1Renderer = three.renderer;
  const camera: PerspectiveCamera = three.camera;
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enablePan = orbit.enableZoom = false;
  orbit.minPolarAngle = 0.05;
  orbit.maxPolarAngle = 1.48;
  if (lesson === 'iteration') camera.position.set(3.8, 3.6, -0.9);
  else camera.position.set(2.7, 2.8, 3.6);
  orbit.update();
  orbit.saveState();
  const labels = model.axes.map(text => {
    const node = document.createElement('span');
    node.textContent = text;
    node.className = 'absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded bg-fd-card/90 px-1 font-medium';
    element.append(node);
    return node;
  });
  const anchors = [new Vector3(1.12, -0.66, -1), new Vector3(-1, -0.66, 1.12), new Vector3(-1, 0.77, -1)];
  function draw() {
    three.frame();
    labels.forEach((label, i) => {
      const p = anchors[i].clone().project(camera);
      label.style.left = `${50 * (1 + p.x)}%`;
      label.style.top = `${50 * (1 - p.y)}%`;
    });
  }
  function resize() {
    three.plugins.size.resize({}, three);
    camera.fov = 2 * Math.atan(0.30 / Math.min(1, camera.aspect * 0.94)) * 180 / Math.PI;
    camera.updateProjectionMatrix();
    draw();
  }
  const observer = new ResizeObserver(resize);
  function dispose() {
    observer.disconnect();
    orbit.dispose();
    three.destroy();
    renderer.dispose();
    canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext();
    labels.forEach(label => label.remove());
  }
  try {
    const view = box.cartesian({
      range: [[a - radius, a + radius], [yMin, yMax], [b - radius, b + radius]],
      scale: [1, 0.66, 1],
    });
    const origin = [a - radius, yMin, b - radius];
    for (const end of [[a + radius, yMin, b - radius], [a - radius, yMin, b + radius], [a - radius, yMax, b - radius]]) {
      view.array({ data: [origin, end], channels: 3 }).line({ width: 1.5, color: '#858783', end: true });
    }
    const point = ([x, y]: Pair) => [x, value(x, y, currentShape), y];
    const coords = Array.from({ length: 33 }, (_, i) => radius * (i / 16 - 1));
    const buildMesh = () => coords.map(dy => coords.map(dx => point([a + dx, b + dy])));
    const surfaceData = view.matrix({ data: buildMesh(), channels: 3, live: false });
    surfaceData.surface({
      color: '#508aca', opacity: 0.58, shaded: true, lineX: true, lineY: true, width: 0.7,
    });
    const front = { zTest: false, zWrite: false };
    view.array({ data: [point(model.minimum)], channels: 3 }).point({ ...front, shape: 'diamond', size: 19, color: '#3266a5', zIndex: 3 });
    const trace = view.array({ width: 97, channels: 3, data: [point(model.minimum)] });
    trace.line({ ...front, width: 3, color: '#bf591f', zIndex: 2 });
    const steps = view.array({ width: 9, channels: 3, data: [point(model.minimum)] });
    if (lesson === 'iteration') steps.point({ ...front, size: 6, color: '#bf591f', zIndex: 3 });
    const marker = view.array({ width: 1, channels: 3, data: [point(model.minimum)] });
    marker.point({ ...front, size: 12, color: '#bf591f', zIndex: 4 });
    function update(path: Pair[], shape: EigenShape = 'spd') {
      if (lesson === 'eigen' && shape !== currentShape) {
        currentShape = shape;
        surfaceData.set('data', buildMesh());
      }
      const current = path[path.length - 1];
      const points = [point(path[0])];
      if (lesson === 'fit') {
        points.unshift([current[0], yMin, current[1]]);
      } else if (lesson === 'eigen') {
        points.unshift([current[0], 0, current[1]]);
      } else {
        steps.set('data', path.map(point));
        // Sample each segment on the surface. Only the endpoints are iterates.
        path.slice(1).forEach(([x, y], i) => {
          const [u, v] = path[i];
          for (let j = 1; j <= 12; j++) points.push(point([u + (x - u) * j / 12, v + (y - v) * j / 12]));
        });
      }
      trace.set('data', points);
      marker.set('data', [point(current)]);
      draw();
    }
    orbit.addEventListener('change', draw);
    observer.observe(element);
    resize();
    return { update, dispose, reset: () => orbit.reset() };
  } catch (error) {
    dispose();
    throw error;
  }
}
