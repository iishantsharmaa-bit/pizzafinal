import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Ekte 3D-scene: granbar med lys, julekuler, pizza-pynt og snø i dybden.
// Kameraet er satt slik at 1 enhet = 1 piksel i planet z = 0.
const FOV = 40;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
// Fast startverdi: første bilde blir likt stillbildet i public/images/christmas
let seed = 1;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const rand = (a, b) => a + random() * (b - a);

function canvasTexture(size, paint) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  paint(c.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const softDot = () =>
  canvasTexture(64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.35, 'rgba(255,255,255,0.75)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  });

const crystal = () =>
  canvasTexture(128, (g) => {
    g.translate(64, 64);
    g.strokeStyle = '#fff';
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -58);
      g.stroke();
      g.lineWidth = 3.5;
      for (const [y, l] of [[-20, 11], [-34, 15], [-47, 9]]) {
        g.beginPath();
        g.moveTo(-l, y - l * 0.7);
        g.lineTo(0, y);
        g.lineTo(l, y - l * 0.7);
        g.stroke();
      }
    }
  });

function makePizza() {
  const g = new THREE.Group();
  const std = (color, roughness = 0.55) => new THREE.MeshStandardMaterial({ color, roughness });
  const crust = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.17, 14, 48), std('#c47a2c', 0.75));
  const cheese = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.16, 48), std('#f6b93b', 0.4));
  cheese.rotation.x = Math.PI / 2;
  g.add(crust, cheese);
  const pepGeo = new THREE.CylinderGeometry(0.17, 0.18, 0.06, 24);
  const pepMat = std('#b3261e', 0.4);
  const leafGeo = new THREE.SphereGeometry(0.13, 14, 10);
  const leafMat = std('#2f8f3a', 0.5);
  for (const side of [1, -1]) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 6) * Math.PI * 2;
      const r = i === 6 ? 0 : 0.52;
      const p = new THREE.Mesh(pepGeo, pepMat);
      p.rotation.x = Math.PI / 2;
      p.position.set(Math.cos(a) * r, Math.sin(a) * r, side * 0.1);
      g.add(p);
      if (i === 6) continue;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.scale.set(1, 0.5, 0.25);
      leaf.rotation.z = a * 2;
      leaf.position.set(Math.cos(a + 0.5) * 0.36, Math.sin(a + 0.5) * 0.36, side * 0.1);
      g.add(leaf);
    }
  }
  return g;
}

function makeBall(color, metalness, roughness) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 32),
    new THREE.MeshPhysicalMaterial({ color, metalness, roughness, clearcoat: 1, clearcoatRoughness: 0.08 })
  );
}

function makeStar() {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.46 : 1.05;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelThickness: 0.16, bevelSize: 0.12, bevelSegments: 4 });
  geo.center();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#ffc850', metalness: 1, roughness: 0.22 }));
}

// x: andel av bredden, len: snorlengde, r: radius
const DESKTOP = [
  { x: -0.455, len: 210, r: 36, kind: 'red' },
  { x: -0.395, len: 90, r: 27, kind: 'gold' },
  { x: -0.345, len: 330, r: 50, kind: 'pizza' },
  { x: 0.35, len: 110, r: 30, kind: 'green' },
  { x: 0.4, len: 300, r: 38, kind: 'gold' },
  { x: 0.455, len: 170, r: 38, kind: 'star' },
];
const MOBILE = [
  { x: -0.44, len: 9, r: 12, kind: 'red' },
  { x: -0.33, len: 3, r: 8, kind: 'gold' },
  { x: 0.33, len: 3, r: 8, kind: 'green' },
  { x: 0.44, len: 7, r: 13, kind: 'pizza' },
];
const MAKE = {
  red: () => makeBall('#a00812', 0.35, 0.12),
  gold: () => makeBall('#ffbf47', 1, 0.16),
  green: () => makeBall('#0b7a45', 0.45, 0.12),
  pizza: makePizza,
  star: makeStar,
};

export function mountWinter(canvas) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  pmrem.dispose();
  const dot = softDot();
  const flakeTex = crystal();

  let scene;
  let camera;
  let update = () => {};
  let size = '';
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };

  const clear = () =>
    scene?.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
      if (o.isInstancedMesh) o.dispose();
    });

  function build(w, h) {
    clear();
    seed = 20261224;
    const small = w < 1024;
    const camZ = h / 2 / TAN;
    scene = new THREE.Scene();
    scene.environment = env;
    camera = new THREE.PerspectiveCamera(FOV, w / h, 10, camZ + 2000);
    camera.position.z = camZ;
    const key = new THREE.DirectionalLight('#fff1d6', 2.2);
    key.position.set(-300, 400, 500);
    scene.add(key);

    // Granbar
    const k = small ? 0.62 : 1;
    const swags = small ? 2 : 4;
    const garlandY = (x) => {
      const t = (((x + w / 2) / w) * swags) % 1;
      return h / 2 - 10 * k - Math.sin(Math.abs(t) * Math.PI) * 32 * k;
    };
    const m = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0);
    const dir = new THREE.Vector3();
    const color = new THREE.Color();
    const n = Math.round((w + 80) * (small ? 9 : 7));
    const needles = new THREE.InstancedMesh(
      new THREE.ConeGeometry(1.15 * k, 1, 4),
      new THREE.MeshStandardMaterial({ roughness: 0.9, envMapIntensity: 0.35 }),
      n
    );
    for (let i = 0; i < n; i++) {
      const x = -w / 2 - 40 + (i / n) * (w + 80);
      const a = random() * Math.PI * 2;
      const len = rand(18, 34) * k;
      dir.set(rand(-0.9, 0.9), Math.sin(a), Math.cos(a)).normalize();
      m.position.set(x, garlandY(x), 0).addScaledVector(dir, len / 2);
      m.quaternion.setFromUnitVectors(up, dir);
      m.scale.set(1, len, 1);
      m.updateMatrix();
      needles.setMatrixAt(i, m.matrix);
      if (dir.y > 0.45 && random() < 0.45) color.set('#cfe0f2');
      else color.setHSL(rand(0.36, 0.42), 0.55, rand(0.05, 0.15));
      needles.setColorAt(i, color);
    }
    scene.add(needles);

    // Varme lys i baren
    const lights = [];
    const bulbGeo = new THREE.SphereGeometry(3.6 * k, 12, 10);
    const gap = 58 * k;
    for (let x = -w / 2 + gap / 2; x < w / 2; x += gap) {
      const bulb = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: '#fff0c4' }));
      bulb.position.set(x, garlandY(x) - 9 * k, 24 * k);
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: dot, color: '#ffb23e', blending: THREE.AdditiveBlending, depthWrite: false })
      );
      halo.scale.setScalar(40 * k);
      halo.position.copy(bulb.position);
      scene.add(bulb, halo);
      lights.push({ halo, phase: random() * 6.28, speed: rand(0.8, 2) });
    }

    // Pynt som henger og svinger
    const hung = (small ? MOBILE : DESKTOP).map(({ x, len, r, kind }, i) => {
      const pivot = new THREE.Group();
      pivot.position.set(x * w, garlandY(x * w), 12);
      const gold = new THREE.MeshStandardMaterial({ color: '#f2c768', metalness: 1, roughness: 0.25 });
      const string = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, len, 6), gold);
      string.position.y = -len / 2;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.24, r * 0.26, 20), gold);
      cap.position.y = -len;
      const body = MAKE[kind]();
      body.scale.setScalar(r);
      body.position.y = -len - r * 1.02;
      pivot.add(string, cap, body);
      scene.add(pivot);
      return { pivot, body, kind, phase: i * 1.7, speed: 1.5 - len / 500 };
    });

    // Myk snø i hele volumet
    const near = camZ * 0.72;
    const spawn = () => {
      const z = rand(-700, near);
      const half = (camZ - z) * TAN;
      return { z, half, x: rand(-1, 1) * half * (w / h), y: rand(-1, 1) * half };
    };
    const count = small ? 260 : 650;
    const pos = new Float32Array(count * 3);
    const snow = Array.from({ length: count }, () => ({ ...spawn(), v: rand(28, 62), p: rand(0, 6.28) }));
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const points = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({ map: dot, size: (small ? 6 : 7) / TAN, transparent: true, opacity: 0.9, depthWrite: false })
    );
    points.frustumCulled = false;
    scene.add(points);

    // Krystaller som tumler rundt i 3D
    const cn = small ? 14 : 38;
    const crystals = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: flakeTex, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }),
      cn
    );
    crystals.frustumCulled = false;
    const spin = Array.from({ length: cn }, () => ({
      ...spawn(), v: rand(22, 45), p: rand(0, 6.28), s: rand(14, 28) * (small ? 0.75 : 1), rx: rand(-1, 1), ry: rand(-1.4, 1.4),
    }));
    scene.add(crystals);

    const fall = (f, t, dt) => {
      const limit = f.half + 30;
      const side = limit * (w / h);
      f.y -= f.v * dt;
      f.x += (Math.sin(t * 0.7 + f.p) * 14 + eased.x * 90) * dt;
      if (f.y < -limit) f.y = limit;
      if (f.x > side) f.x = -side;
      else if (f.x < -side) f.x = side;
    };

    update = (t, dt) => {
      eased.x += (pointer.x - eased.x) * Math.min(1, dt * 3);
      eased.y += (pointer.y - eased.y) * Math.min(1, dt * 3);
      camera.position.x = eased.x * 45;
      camera.position.y = -eased.y * 14;

      for (const l of lights) l.halo.material.opacity = 0.38 + Math.sin(t * l.speed + l.phase) * 0.24;
      for (const o of hung) {
        o.pivot.rotation.z = Math.sin(t * o.speed + o.phase) * 0.055 + eased.x * 0.12;
        o.pivot.rotation.x = Math.cos(t * o.speed * 0.8 + o.phase) * 0.05;
        // Flat pynt svinger foran kameraet så motivet alltid er synlig
        o.body.rotation.y = Math.sin(t * 0.7 + o.phase) * (o.kind === 'star' ? 0.35 : 0.6);
      }
      snow.forEach((f, i) => {
        fall(f, t, dt);
        pos[i * 3] = f.x;
        pos[i * 3 + 1] = f.y;
        pos[i * 3 + 2] = f.z;
      });
      snowGeo.attributes.position.needsUpdate = true;
      spin.forEach((f, i) => {
        fall(f, t, dt);
        m.position.set(f.x, f.y, f.z);
        m.rotation.set(t * f.rx + f.p, t * f.ry, t * 0.3 + f.p);
        m.scale.setScalar(f.s);
        m.updateMatrix();
        crystals.setMatrixAt(i, m.matrix);
      });
      crystals.instanceMatrix.needsUpdate = true;
    };
  }

  let raf = 0;
  let last = 0;
  let elapsed = 0;
  let visible = true;
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    elapsed += dt;
    update(elapsed, dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const start = () => {
    if (raf || reduced || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h || size === `${w}x${h}`) return;
    size = `${w}x${h}`;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 1024 ? 2 : 1.75));
    renderer.setSize(w, h, false);
    build(w, h);
    update(elapsed, 0);
    renderer.render(scene, camera);
  };

  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };

  resize();
  start();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  // Ingen animasjon når hero-seksjonen er scrollet ut av syne
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  io.observe(canvas);
  window.addEventListener('pointermove', onMove, { passive: true });

  return () => {
    stop();
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('pointermove', onMove);
    clear();
    env.dispose();
    dot.dispose();
    flakeTex.dispose();
    renderer.dispose();
  };
}
