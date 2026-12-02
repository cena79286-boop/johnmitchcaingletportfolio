// 3D background: geometric IT-grid and circuit paths with a Matrix-style code rain.
// Skipped when: reduced motion, animations/3D disabled in admin, no WebGL, Save-Data, or very low-end devices.
import { clamp } from "./util.js";

const ROUTES = {
  home: { cam: [0, 0, 10.5], core: [3.6, 0.3, -1] },
  projects: { cam: [-1.2, 0.4, 11.5], core: [-4.6, 1.6, -3] },
  project: { cam: [0.4, -0.4, 9], core: [4.6, -1, -2] },
};

function cssColor(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

export function canRun3D() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (navigator.connection?.saveData) return false;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return false;
  try { const c = document.createElement("canvas"); return Boolean(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

export async function initScene(canvas, { intensity = "medium" } = {}) {
  const THREE = await import("/vendor/three.module.min.js");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" }); } catch { return null; }
  const mobile = matchMedia("(max-width: 760px)").matches;
  const motion = { low: 0.5, medium: 1, high: 1.5 }[intensity] || 1;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.5));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 60);
  camera.position.set(0, 0, 10.5);

  let seed = 19;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const grid = new THREE.Group();
  scene.add(grid);

  const gridHelper = new THREE.GridHelper(mobile ? 28 : 34, mobile ? 28 : 34);
  gridHelper.rotation.x = Math.PI / 2;
  gridHelper.position.set(0, 0, -7);
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.12;
  gridHelper.material.depthWrite = false;
  grid.add(gridHelper);

  const circuit = new THREE.Group();
  scene.add(circuit);
  const circuitSegments = [];
  const circuitNodes = [];
  const circuitCount = mobile ? 18 : 32;

  for (let i = 0; i < circuitCount; i++) {
    const x = (rnd() - 0.5) * (mobile ? 10 : 18);
    const y = (rnd() - 0.5) * 10;
    const z = -2 - rnd() * 4;
    const step = 0.7 + rnd() * 1.4;
    const horizontal = rnd() > 0.5;

    if (horizontal) {
      circuitSegments.push(x, y, z, x + step, y, z, x + step, y, z, x + step, y + (rnd() > 0.5 ? 0.5 : -0.5), z);
    } else {
      circuitSegments.push(x, y, z, x, y + step, z, x, y + step, z, x + (rnd() > 0.5 ? 0.7 : -0.7), y + step, z);
    }

    const node = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.075, 0),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, wireframe: true })
    );
    node.position.set(x, y, z);
    circuitNodes.push(node);
    circuit.add(node);
  }

  const circuitGeo = new THREE.BufferGeometry();
  circuitGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(circuitSegments), 3));
  const circuitMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.28, depthWrite: false });
  circuit.add(new THREE.LineSegments(circuitGeo, circuitMat));

  const matrixCanvas = document.createElement("canvas");
  matrixCanvas.className = "matrix-overlay";
  matrixCanvas.setAttribute("aria-hidden", "true");
  document.body.append(matrixCanvas);
  const matrixContext = matrixCanvas.getContext("2d");
  const glyphs = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン";
  const fontSize = 14;
  let matrixColumns = [];
  let matrixWidth = 0;
  let matrixHeight = 0;

  function randomColumn(head = false) {
    const rows = matrixHeight / fontSize;
    return {
      y: head ? rnd() * rows : -rnd() * rows,
      speed: 0.45 + rnd() * 1.35,
      length: 7 + Math.floor(rnd() * 13),
      characters: Array.from({ length: 20 }, () => glyphs[Math.floor(rnd() * glyphs.length)]),
    };
  }

  function resizeMatrix() {
    const width = innerWidth;
    const height = innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.5);
    matrixWidth = width;
    matrixHeight = height;
    matrixCanvas.width = Math.round(width * ratio);
    matrixCanvas.height = Math.round(height * ratio);
    matrixContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    matrixColumns = Array.from({ length: Math.ceil(width / (fontSize * 1.5)) }, () => randomColumn(true));
  }

  function drawMatrix(dt) {
    matrixContext.clearRect(0, 0, matrixWidth, matrixHeight);
    matrixContext.font = `${fontSize}px ${getComputedStyle(document.documentElement).getPropertyValue("--mono") || "monospace"}`;
    matrixContext.textAlign = "center";
    matrixColumns.forEach((column, columnIndex) => {
      column.y += column.speed * dt * 30 * motion;
      if (column.y - column.length > matrixHeight / fontSize) Object.assign(column, randomColumn());
      for (let tail = 0; tail < column.length; tail++) {
        const row = Math.floor(column.y) - tail;
        const y = row * fontSize;
        if (y < 0 || y > matrixHeight) continue;
        if (rnd() < 0.025) column.characters[tail] = glyphs[Math.floor(rnd() * glyphs.length)];
        const opacity = Math.max(0.08, 1 - tail / column.length);
        matrixContext.fillStyle = tail === 0 ? `rgba(220, 255, 230, ${opacity})` : `rgba(38, 255, 110, ${opacity * 0.78})`;
        matrixContext.fillText(column.characters[tail], columnIndex * fontSize * 1.5 + fontSize, y);
      }
    });
  }
  resizeMatrix();

  function applyColors() {
    const dark = document.documentElement.getAttribute("data-theme") !== "light";
    const a1 = new THREE.Color(cssColor("--a1", "#39d353")), a2 = new THREE.Color(cssColor("--a2", "#087a36"));
    gridHelper.material.color.copy(a2);
    circuitMat.color.copy(a2);
    circuitNodes.forEach((node, i) => node.material.color.copy(i % 2 ? a1 : a2));
    const blend = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    [gridHelper.material, circuitMat].forEach((m) => { m.blending = blend; m.needsUpdate = true; });
    gridHelper.material.opacity = dark ? 0.13 : 0.16;
    circuitMat.opacity = dark ? 0.32 : 0.38;
  }
  applyColors();

  const mouse = { x: 0, y: 0 }; let scroll = 0; let route = ROUTES.home;
  const target = { cam: new THREE.Vector3(...route.cam), core: new THREE.Vector3(...route.core) };
  const onMove = (e) => { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1; };
  const onScroll = () => { scroll = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight), 0, 1); };
  addEventListener("pointermove", onMove, { passive: true }); addEventListener("scroll", onScroll, { passive: true });

  function resize() {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.position.z = (route === ROUTES.home ? 10.5 : route.cam[2]) + (w < 760 ? 3.5 : 0); camera.updateProjectionMatrix();
    resizeMatrix();
  }
  let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(resize, 120); }; addEventListener("resize", onResize); resize();

  let raf = 0, last = performance.now(), running = true, acc = 0; const frameMs = intensity === "low" ? 1000 / 30 : 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt * 1000; if (frameMs && acc < frameMs) return; acc = 0;
    const t = now / 1000, k = 1 - Math.pow(0.002, dt);       // frame-rate independent easing
    grid.rotation.z = scroll * 0.08;
    grid.position.y = -scroll * 1.8;
    circuit.rotation.z = Math.sin(t * 0.12) * 0.035;
    circuit.position.y = -scroll * 0.8;
    circuitNodes.forEach((node, i) => {
      node.scale.setScalar(0.85 + Math.sin(t * 1.2 + i) * 0.25);
    });
    drawMatrix(dt);
    const mobileShift = innerWidth < 760 ? 0.6 : 1;
    const wantCam = target.cam.clone(); wantCam.x += mouse.x * 0.9 * motion; wantCam.y += -mouse.y * 0.6 * motion - scroll * 2.2; if (innerWidth < 760) wantCam.z += 3.5;
    camera.position.lerp(wantCam, k * 0.6); camera.lookAt(0, -scroll * 1.2, -2);
    circuit.position.lerp(target.core.clone().multiplyScalar(mobileShift).add(new THREE.Vector3(0, -scroll * 3, 0)), k * 0.6);
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); cancelAnimationFrame(raf); canvas.classList.remove("ready"); });

  return {
    setRoute(name) { route = ROUTES[name] || ROUTES.home; target.cam.set(...route.cam); target.core.set(...route.core); },
    refreshColors: applyColors,
    destroy() { running = false; cancelAnimationFrame(raf); removeEventListener("pointermove", onMove); removeEventListener("scroll", onScroll); removeEventListener("resize", onResize); matrixCanvas.remove(); renderer.dispose(); circuitGeo.dispose(); },
    get running() { return running; },
  };
}
