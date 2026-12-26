/* The backdrop: one 3D world behind the whole page. The AudioBox mark stands in a field
   of level bars. Scrolling opens it, the speakers rise out of the field, and every sound
   travels through the bars as a ring. The mark and speakers match the app and trailer. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

import { BEAT, stage } from '@/lib/stage';

const TOP = 'M30 67Q26 64 30 61.5L141 5Q165 -5 189 5L300 61.5Q304 64 300 67L246 94Q236 99 226 94L188 75.5Q165 65 142 75.5L104 94Q94 99 84 94Z';
const LEFT = 'M0 101Q0 82 17 89L79 119.5Q83 122 79 124.5L58 135Q43.5 142 43.5 158L43.5 217Q43.5 233 58 241L90 257Q106 265 106 284Q106 299 92 294L22 259Q0 248 0 224Z';
const BARS = [[80, 51, 24], [121.5, 100, 25], [165, 173, 26], [208.5, 100, 25], [250, 51, 24]]; // x, height, width
const UNIT = 1 / 60;
const BG = new THREE.Color('#0b0f0d');
const MINT = new THREE.Color('#34d399');

type Vec3 = [number, number, number];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a)); // Also runs backwards when a > b.
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - Math.pow(1 - clamp(t), 4);

function shape(path: string, mirror = false) {
  const s = new THREE.Shape();
  const x = (v: number) => (mirror ? 165 - v : v - 165) * UNIT;
  const y = (v: number) => (148 - v) * UNIT;
  for (const [, command, rest] of path.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const n = rest.trim().split(/\s+/).map(Number);
    if (command === 'M') s.moveTo(x(n[0]), y(n[1]));
    if (command === 'L') s.lineTo(x(n[0]), y(n[1]));
    if (command === 'Q') s.quadraticCurveTo(x(n[0]), y(n[1]), x(n[2]), y(n[3]));
  }
  return s;
}
const solid = (path: string, mirror = false) =>
  new THREE.ExtrudeGeometry(shape(path, mirror), {
    depth: 0.8, bevelEnabled: true, bevelThickness: 0.13, bevelSize: 0.1, bevelOffset: -0.1, bevelSegments: 5, curveSegments: 16,
  }).translate(0, 0, -0.4);

function hexagon(radius: number, hole = 0) {
  const ring = (target: THREE.Path, r: number) => {
    const corner = (i: number) => [Math.sin((i * Math.PI) / 3) * r, Math.cos((i * Math.PI) / 3) * r];
    const near = (a: number[], b: number[]) => [mix(a[0], b[0], 0.2), mix(a[1], b[1], 0.2)];
    for (let i = 0; i < 6; i++) {
      const at = corner(i);
      const from = near(at, corner(i - 1));
      const to = near(at, corner(i + 1));
      if (i) target.lineTo(from[0], from[1]);
      else target.moveTo(from[0], from[1]);
      target.quadraticCurveTo(at[0], at[1], to[0], to[1]);
    }
    target.closePath();
  };
  const s = new THREE.Shape();
  ring(s, radius);
  if (hole) {
    const inner = new THREE.Path();
    ring(inner, radius * hole);
    s.holes.push(inner);
  }
  return new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 4, curveSegments: 10 }).center();
}

/* Mint at the upper left to deep emerald at the lower right, like the logo. */
function tint(geometry: THREE.BufferGeometry) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  const at = geometry.attributes.position;
  const stops = ['#5cf0ae', '#2fcf99', '#0c7355'].map((c) => new THREE.Color(c));
  const color = new THREE.Color();
  const colors: number[] = [];
  for (let i = 0; i < at.count; i++) {
    const t = ((at.getX(i) - min.x) / (max.x - min.x)) * 0.4 + ((max.y - at.getY(i)) / (max.y - min.y)) * 0.6;
    if (t < 0.5) color.lerpColors(stops[0], stops[1], t * 2);
    else color.lerpColors(stops[1], stops[2], t * 2 - 1);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

/* Soft studio panels, so the glossy edges have something to reflect. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const panel = (color: string, power: number, w: number, h: number, at: Vec3) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  room.background = new THREE.Color('#06110d');
  panel('#eafff6', 7, 7, 3, [-4, 7, 4]);
  panel('#34d399', 5, 3, 9, [9, 1, 1]);
  panel('#10b981', 3, 9, 3, [0, -8, 2]);
  panel('#bff5de', 3, 2, 6, [-9, 0, 3]);
  const generator = new THREE.PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.03);
  generator.dispose();
  dispose(room);
  return target;
}

function dispose(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    for (const m of [mesh.material].flat()) {
      if (!m) continue;
      (m as THREE.MeshBasicMaterial).map?.dispose();
      m.dispose();
    }
  });
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.25, 'rgba(255,255,255,.42)');
  r.addColorStop(0.6, 'rgba(255,255,255,.09)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/* ---------- the field of level bars ---------- */
function makeField(small: boolean) {
  const step = small ? 0.72 : 0.62;
  const [w, front, back] = small ? [7.5, 6, -13] : [17, 6, -15];
  const spots: [number, number][] = [];
  for (let z = back, row = 0; z <= front; z += step * 0.866, row++) {
    for (let x = -w + (row % 2) * step * 0.5; x <= w; x += step) spots.push([x, z]);
  }
  const uniforms = {
    uTime: { value: 0 },
    uBright: { value: 1 },
    uSource: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, // x, z, delay in seconds, strength
    uPointer: { value: new THREE.Vector3(0, 0, 0) }, // x, z, strength
    uTap: { value: new THREE.Vector4(0, 0, 9, 0) }, // x, z, age, strength
    uMint: { value: MINT },
    uBg: { value: BG },
  };
  const material = new THREE.MeshStandardMaterial({ color: '#123a2d', metalness: 0.35, roughness: 0.38, envMapIntensity: 0.55 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uTime; uniform vec4 uSource[4]; uniform vec3 uPointer; uniform vec4 uTap; varying float vHeat;
        float ring(float d, float t) { // One soft ring leaving the source on every beat.
          float w = fract((t - d / 5.2) / ${BEAT.toFixed(1)});
          return exp(-pow((w - .1) / .065, 2.)) * exp(-d * .15);
        }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec2 spot = instanceMatrix[3].xz;
        float heat = 0., flat_ = 1.;
        for (int i = 0; i < 4; i++) {
          float d = distance(spot, uSource[i].xy);
          heat += ring(d, uTime - uSource[i].z) * uSource[i].w;
        }
        float td = distance(spot, uTap.xy);
        heat += exp(-pow((td - uTap.z * 6.) / .55, 2.)) * uTap.w * exp(-uTap.z * 1.6) * 1.2;
        float pd = distance(spot, uPointer.xy);
        heat += exp(-pd * pd * .55) * uPointer.z;
        float swell = sin(spot.x * .55 + uTime * .6) * sin(spot.y * .47 - uTime * .45);
        transformed.y += heat * .78 + swell * .16;
        vHeat = heat * smoothstep(-.75, .8, position.y) + max(0., swell) * .06;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uBright; uniform vec3 uMint; uniform vec3 uBg; varying float vHeat;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, uMint, clamp(vHeat, 0., 1.) * .8);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uMint * vHeat * vHeat * .55;`)
      .replace('#include <opaque_fragment>', `outgoingLight = mix(uBg, outgoingLight, uBright);
        #include <opaque_fragment>`);
  };
  const mesh = new THREE.InstancedMesh(new THREE.CapsuleGeometry(step * 0.3, 1.5, 3, 8), material, spots.length);
  const m = new THREE.Matrix4();
  spots.forEach(([x, z], i) => mesh.setMatrixAt(i, m.makeTranslation(x, -0.98, z)));
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

/* ---------- the four speakers ---------- */
type Speaker = {
  group: THREE.Group; body: THREE.MeshPhysicalMaterial; lit: THREE.MeshBasicMaterial;
  moving: THREE.Object3D[]; rings: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>[]; glow: THREE.Sprite; level: number;
};
const OFF = new THREE.Color('#0d2019');
const BODY = new THREE.Color('#1f5a45');
const DIM = new THREE.Color('#12352a');
const LIT = new THREE.Color('#4be8ad');

function makeSpeakers(glowMap: THREE.Texture): Speaker[] {
  return [0, 1, 2, 3].map((i) => {
    const group = new THREE.Group();
    const body = new THREE.MeshPhysicalMaterial({ color: '#1b4a3a', metalness: 0.45, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.2 });
    const soft = new THREE.MeshStandardMaterial({ color: '#0a1b15', metalness: 0.2, roughness: 0.75 });
    const lit = new THREE.MeshBasicMaterial({ color: LIT, toneMapped: false });
    const moving: THREE.Object3D[] = [];
    const add = (geometry: THREE.BufferGeometry, material: THREE.Material, at: Vec3 = [0, 0, 0], parent: THREE.Object3D = group) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(...at);
      parent.add(mesh);
      return mesh;
    };
    if (i === 0) {
      add(new RoundedBoxGeometry(1.55, 2.5, 1.2, 5, 0.16), body, [0, 1.25, 0]);
      for (const [y, r] of [[0.86, 0.52], [1.88, 0.25]]) {
        add(new THREE.TorusGeometry(r, 0.035, 10, 48), lit, [0, y, 0.61]);
        const cone = new THREE.Group();
        cone.position.set(0, y, 0.6);
        group.add(cone);
        moving.push(cone);
        const dish = add(new THREE.LatheGeometry([[0, -0.16], [r * 0.35, -0.13], [r * 0.95, 0.02]].map(([a, b]) => new THREE.Vector2(a, b)), 40), soft, [0, 0, 0.02], cone);
        dish.rotation.x = Math.PI / 2;
        soft.side = THREE.DoubleSide;
        add(new THREE.SphereGeometry(r * 0.34, 24, 14), body, [0, 0, -0.03], cone).scale.z = 0.6;
      }
    }
    if (i === 1) {
      const points: THREE.Vector2[] = [];
      for (let a = 0; a <= 8; a++) points.push(new THREE.Vector2(0.52 + 0.16 * Math.sin((a / 16) * Math.PI), 0.16 * (1 - Math.cos((a / 16) * Math.PI))));
      for (let a = 0; a <= 8; a++) points.push(new THREE.Vector2(0.52 + 0.16 * Math.cos((a / 16) * Math.PI), 2.2 + 0.16 * Math.sin((a / 16) * Math.PI)));
      points.push(new THREE.Vector2(0, 2.36));
      add(new THREE.LatheGeometry(points, 48), body);
      add(new THREE.CylinderGeometry(0.695, 0.695, 1.35, 48, 1, true), soft, [0, 1.12, 0]);
      for (const y of [0.43, 1.81]) add(new THREE.TorusGeometry(0.7, 0.03, 8, 56), lit, [0, y, 0]).rotation.x = Math.PI / 2;
      BARS.forEach(([, h], k) => moving.push(add(new THREE.CapsuleGeometry(0.035, (h / 173) * 0.55, 5, 10), lit, [(k - 2) * 0.13, 1.12, 0.71 - (k - 2) ** 2 * 0.012])));
    }
    if (i === 2) {
      add(new RoundedBoxGeometry(3.1, 1.85, 0.14, 4, 0.06), body, [0, 1.5, 0]);
      add(new THREE.PlaneGeometry(2.94, 1.69), soft, [0, 1.5, 0.075]);
      for (let k = 0; k < 17; k++) moving.push(add(new THREE.CapsuleGeometry(0.03, 0.5, 4, 8), lit, [(k - 8) * 0.14, 1.5, 0.1]));
      add(new RoundedBoxGeometry(0.3, 0.62, 0.1, 3, 0.04), body, [0, 0.35, -0.08]);
      add(new RoundedBoxGeometry(1.15, 0.07, 0.6, 3, 0.03), body, [0, 0.035, 0]);
    }
    if (i === 3) {
      const set = new THREE.Group();
      set.rotation.y = -0.62;
      group.add(set);
      add(new THREE.TorusGeometry(0.92, 0.085, 14, 56, Math.PI), body, [0, 1.35, 0], set).scale.y = 1.12;
      const pad = add(new THREE.TorusGeometry(0.83, 0.07, 10, 48, Math.PI * 0.6), soft, [0, 1.36, 0], set);
      pad.rotation.z = Math.PI * 0.2;
      pad.scale.y = 1.1;
      for (const s of [-1, 1]) {
        const cup = new THREE.Group();
        cup.position.set(s * 0.95, 0.86, 0);
        set.add(cup);
        moving.push(cup);
        add(new THREE.CylinderGeometry(0.56, 0.5, 0.2, 40), body, [s * 0.1, 0, 0], cup).rotation.z = (-s * Math.PI) / 2;
        add(new THREE.TorusGeometry(0.37, 0.15, 14, 36), soft, [-s * 0.08, 0, 0], cup).rotation.y = Math.PI / 2;
        add(new THREE.TorusGeometry(0.36, 0.028, 8, 48), lit, [s * 0.21, 0, 0], cup).rotation.y = Math.PI / 2;
        add(new RoundedBoxGeometry(0.13, 0.7, 0.16, 3, 0.05), body, [s * 0.03, 0.5, 0], cup);
      }
    }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color: '#10b981', blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    glow.scale.setScalar(6);
    glow.position.set(0, 1.3, -1.6);
    group.add(glow);
    const rings = [0, 1].map(() => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.986, 1, 72),
        new THREE.MeshBasicMaterial({ color: MINT, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false }),
      );
      ring.position.set(0, 1.3, -1);
      group.add(ring);
      return ring;
    });
    return { group, body, lit, moving, rings, glow, level: 1 };
  });
}

/* ---------- camera and mark, per section ---------- */
type Pose = { cam: Vec3; look: Vec3; mark: Vec3; size: number; turn: number; bright: number; sound: number; loose: number };
const P = (cam: Vec3, look: Vec3, mark: Vec3, size: number, turn: number, bright: number, sound: number, loose = 1): Pose => ({ cam, look, mark, size, turn, bright, sound, loose });
const WIDE: Record<string, Pose> = {
  hero: P([0, 3.1, 15], [0, 2.35, 0], [3.7, 3.05, 0], 0.88, -0.42, 1, 1),
  together: P([0, 2.7, 15.5], [0, 2.3, 0], [0, 3, 0], 0.8, 0, 1, 1, 0.4),
  timing: P([0, 7.5, 13], [0, 0.5, -1], [0, 13, -4], 0.6, 0.6, 0.36, 1, 0),
  'per-app': P([0, 5, 14], [0, 4, 0], [0, 13, -4], 0.6, 0.8, 0.6, 0.55),
  trailer: P([0, 4.4, 15], [0, 3.8, 0], [0, 13, -4], 0.6, 0.8, 0.55, 0.6, 0.7),
  questions: P([0, 5.6, 14], [0, 5.4, 0], [0, 13, -4], 0.6, 0.6, 0.5, 0.4),
  download: P([0, 2.7, 15], [0, 3.45, 0], [0, 5.5, 0], 0.56, 0, 1, 1),
};
const TALL: Record<string, Pose> = {
  hero: P([0, 3.4, 15], [0, 3.35, 0], [0, 5.6, 0], 0.5, -0.3, 1, 1, 0.8),
  together: P([0, 6, 15.5], [0, 0.9, 0], [0, 3, 0], 0.46, 0, 1, 1, 0.3),
  timing: P([0, 8, 12], [0, 0.5, -1], [0, 13, -4], 0.4, 0.6, 0.34, 1, 0),
  'per-app': P([0, 5, 14], [0, 4.3, 0], [0, 13, -4], 0.4, 0.8, 0.5, 0.5, 0.5),
  trailer: P([0, 4.4, 15], [0, 3.4, 0], [0, 13, -4], 0.4, 0.8, 0.6, 0.6, 0.6),
  questions: P([0, 5.6, 14], [0, 5.6, 0], [0, 13, -4], 0.4, 0.6, 0.45, 0.4, 0.5),
  download: P([0, 2.8, 15], [0, 3.6, 0], [0, 5.85, 0], 0.4, 0, 1, 1, 0.8),
};
function blend(a: Pose, b: Pose, k: number): Pose {
  const v = (p: Vec3, q: Vec3): Vec3 => [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k)];
  return {
    cam: v(a.cam, b.cam), look: v(a.look, b.look), mark: v(a.mark, b.mark), size: mix(a.size, b.size, k), turn: mix(a.turn, b.turn, k),
    bright: mix(a.bright, b.bright, k), sound: mix(a.sound, b.sound, k), loose: mix(a.loose, b.loose, k),
  };
}
const SPOTS: Vec3[] = [[-4.5, 0.3, 0], [-1.55, 0.3, 0], [1.75, 0.3, 0], [4.95, 0.3, 0]];
const SPOTS_TALL: Vec3[] = [[-1.0, 0.1, 1.6], [0.95, 0.1, 1.6], [-0.95, 0.1, -2.6], [1.35, 0.1, -2.6]];

export function startScene(canvas: HTMLCanvasElement, calm: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.debug.checkShaderErrors = false; // Windows drivers log harmless precision notes.
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  let ratio = Math.min(devicePixelRatio, 1.5);
  renderer.setPixelRatio(ratio);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const env = studio(renderer);
  scene.environment = env.texture;
  scene.fog = new THREE.Fog(BG, 14, 30);
  const key = new THREE.DirectionalLight('#eafff6', 1.4);
  key.position.set(-5, 8, 9);
  scene.add(key);

  const isTall = () => innerWidth < 760 || innerWidth < innerHeight * 0.95; // Phones and upright tablets.
  let small = isTall();
  let squat = 0; // 1 on short phones, where the mark must leave room for the words.
  let field = makeField(small);
  scene.add(field.mesh);

  const gloss = new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.25, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.18 });
  const dark = new THREE.MeshPhysicalMaterial({ color: '#12382c', metalness: 0.55, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2 });
  const glowMap = glowTexture();

  const mark = new THREE.Group();
  scene.add(mark);
  const markGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color: '#10b981', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.4 }));
  scene.add(markGlow);
  // Where each panel comes from in the opening, and where it goes when the box opens.
  const panels = ([
    [solid(TOP), [0, 7, 3], [1.6, 0, 0], [0, 4.6, -3], [-1.3, 0, 0.3]],
    [solid(LEFT), [-9, -2, 2], [0, -2.2, 0], [-8.5, 1.5, -4], [0.3, -1.7, 0.2]],
    [solid(LEFT, true), [9, -2, 2], [0, 2.2, 0], [8.5, 1.5, -4], [0.3, 1.7, -0.2]],
  ] as [THREE.BufferGeometry, Vec3, Vec3, Vec3, Vec3][]).map(([geometry, from, spin, away, twist]) => {
    const mesh = new THREE.Mesh(tint(geometry), gloss);
    mark.add(mesh);
    return { mesh, from, spin, away, twist };
  });
  const bars = BARS.map(([x, height, width], i) => {
    const mesh = new THREE.Mesh(tint(new THREE.CapsuleGeometry((width / 2) * UNIT, (height - width) * UNIT, 8, 20)), gloss);
    const home = new THREE.Vector3((x - 165) * UNIT, (148 - (i === 2 ? 188.5 : 187)) * UNIT, 0);
    mark.add(mesh);
    return { mesh, home, level: 0 };
  });

  const units = makeSpeakers(glowMap);
  for (const { group } of units) scene.add(group);

  // Loose pieces drift past as you scroll. x and y are fractions of the view.
  const loose = ([
    [hexagon(1.15, 0.58), gloss, 0.52, -0.72, -4, 0.5],
    [hexagon(0.8), dark, -0.53, 0.12, -2, 0.75],
    [new THREE.CapsuleGeometry(0.24, 1.5, 8, 20), dark, 0.52, -0.3, -1, 0.95],
    [new THREE.CapsuleGeometry(0.17, 0.8, 8, 20), dark, -0.52, 0.62, -4, 0.6],
    [new THREE.SphereGeometry(0.34, 32, 20), gloss, -0.5, -0.42, -3, 0.45],
    [new THREE.SphereGeometry(0.2, 28, 18), gloss, 0.52, 0.72, 1, 1.1],
    [hexagon(0.55, 0.55), gloss, 0.525, 0.95, 0, 0.85],
  ] as [THREE.BufferGeometry, THREE.Material, number, number, number, number][]).map(([geometry, material, x, y, z, pace], i) => {
    const mesh = new THREE.Mesh(material === gloss ? tint(geometry) : geometry, material);
    mesh.rotation.set(i, i * 1.7, i * 0.6);
    scene.add(mesh);
    return { mesh, x, y, z, pace, i };
  });

  /* ---------- where the page is ---------- */
  let stops: { name: string; from: number; to: number }[] = [];
  function measure() {
    stops = [...document.querySelectorAll<HTMLElement>('[data-scene]')].map((el) => {
      const top = el.getBoundingClientRect().top + scrollY;
      return { name: el.dataset.scene!, from: top, to: Math.max(top, top + el.offsetHeight - innerHeight) };
    });
  }
  function read(): { pose: Pose; open: number; sink: number } {
    const poses = small ? TALL : WIDE;
    const y = scrollY;
    let i = 0;
    while (i < stops.length - 1 && y >= stops[i + 1].from) i++;
    const here = stops[i];
    const next = stops[i + 1];
    if (!here) return { pose: poses.hero, open: 0, sink: 0 };
    const pose = next && y > here.to ? blend(poses[here.name], poses[next.name], smooth(seg(y, here.to, next.from))) : poses[here.name];
    const box = stops.find((s) => s.name === 'together');
    let open = 0; // The box opening and the speakers rising, 0 to 1.
    let sink = 0; // The speakers leaving again, 0 to 1.
    if (box) {
      open = seg(y, box.from - innerHeight * 0.1, mix(box.from, box.to, 0.72));
      sink = seg(y, box.to, box.to + innerHeight * 0.75);
    }
    return { pose, open, sink };
  }

  function resize() {
    const nowSmall = isTall();
    squat = nowSmall && innerWidth < 760 ? seg(innerHeight / innerWidth, 2.1, 1.7) : 0;
    if (nowSmall !== small) {
      small = nowSmall;
      scene.remove(field.mesh);
      field.mesh.geometry.dispose();
      field.mesh.material.dispose();
      field.mesh.dispose();
      field = makeField(small);
      scene.add(field.mesh);
    }
    // The canvas is as tall as the largest viewport, so phone toolbars do not resize it.
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the same width in view on windows narrower than 16:10.
    camera.fov = small ? 30 : clamp(30 * Math.max(1, 1.6 / camera.aspect), 30, 48);
    camera.updateProjectionMatrix();
    measure();
  }

  /* ---------- pointer ---------- */
  const pointer = new THREE.Vector2(0, 0);
  const lean = new THREE.Vector2(0, 0);
  const touch = matchMedia('(hover: none)').matches;
  let near = 0; // How strongly the field answers the pointer.
  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const upright = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    near = 1;
  };
  const onDown = (e: PointerEvent) => {
    if (calm) return;
    ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera);
    if (ray.ray.intersectPlane(ground, hit)) field.uniforms.uTap.value.set(hit.x, hit.z, 0, 1);
  };

  /* ---------- one frame ---------- */
  resize();
  let { pose: now, open, sink } = read();
  let clock = calm ? 40.2 : 0;
  let place = '';
  const v = new THREE.Vector3();

  function step(dt: number, snap = false) {
    clock += dt;
    const goal = read();
    const k = snap ? 1 : 1 - Math.exp(-dt * 7);
    now = blend(now, goal.pose, k);
    open = mix(open, goal.open, k);
    sink = mix(sink, goal.sink, k);
    const size = now.size * (1 - squat * 0.27);
    const lookY = now.look[1] + squat * 0.9 * smooth(seg(open, 0, 0.4)) * (1 - smooth(sink));
    lean.lerp(pointer, snap ? 0 : 1 - Math.exp(-dt * 3));
    const age = calm ? 9 : clock;
    const beat = (delay = 0) => Math.exp(-((((clock - delay) % BEAT) + BEAT) % BEAT) * 5);

    camera.position.set(now.cam[0] + lean.x * 0.55, now.cam[1] + lean.y * 0.25, now.cam[2]);
    camera.lookAt(now.look[0], lookY, now.look[2]);

    // The mark: assembles on arrival, opens in "Together", closes again at the end.
    const apart = out(seg(open, 0.12, 0.62));
    const inEnd = scrollY > (stops.find((s) => s.name === 'questions')?.from ?? Infinity);
    const spread = inEnd ? 0 : apart;
    mark.visible = spread < 0.995 && now.mark[1] < 11;
    mark.position.set(now.mark[0], now.mark[1] + (calm ? 0 : Math.sin(clock * 0.7) * 0.09), now.mark[2]);
    mark.scale.setScalar(size);
    mark.rotation.set(-lean.y * 0.12, now.turn + lean.x * 0.24 + (calm ? 0 : Math.sin(clock * 0.37) * 0.06), 0);
    panels.forEach(({ mesh, from, spin, away, twist }, i) => {
      const a = 1 - out((age - 0.05 - i * 0.09) / 0.95);
      mesh.position.set(from[0] * a + away[0] * spread, from[1] * a + away[1] * spread, from[2] * a + away[2] * spread);
      mesh.rotation.set(spin[0] * a + twist[0] * spread, spin[1] * a + twist[1] * spread, spin[2] * a + twist[2] * spread);
      mesh.scale.setScalar(1 - seg(spread, 0.6, 1));
    });
    ray.setFromCamera(pointer, camera);
    const over = near && ray.ray.intersectPlane(upright, hit) ? mark.worldToLocal(hit.clone()) : null;
    const spots = small ? SPOTS_TALL : SPOTS;
    bars.forEach((bar, i) => {
      const close = over && Math.abs(over.y) < 3 ? Math.exp(-((over.x - bar.home.x) ** 2) * 1.6) : 0;
      const want = Math.max(close * 0.8, beat(Math.abs(i - 2) * 0.05) * [0.55, 0.4, 0.2, 0.4, 0.55][i] * (calm ? 0 : 1));
      bar.level += (want - bar.level) * Math.min(1, dt * (want > bar.level ? 18 : 6));
      const grow = out((age - 0.45 - Math.abs(i - 2) * 0.07) / 0.7);
      const fly = smooth(spread);
      v.set(...spots[Math.min(3, i)]).setY(0.4).sub(mark.position).divideScalar(size);
      bar.mesh.position.lerpVectors(bar.home, v, fly);
      bar.mesh.position.y += Math.sin(fly * Math.PI) * 1.2;
      bar.mesh.position.z += bar.level * 0.4;
      bar.mesh.scale.setScalar(1 - seg(fly, 0.7, 1));
      bar.mesh.scale.y *= Math.max(0.001, grow) * (1 + bar.level * 0.7);
    });
    markGlow.position.set(now.mark[0], now.mark[1], -3);
    markGlow.scale.setScalar(13 * size);
    (markGlow.material as THREE.SpriteMaterial).opacity = (0.34 + 0.12 * beat()) * (1 - spread) * out(age / 1.4);

    // The speakers.
    let shown = 0;
    units.forEach((u, i) => {
      const up = out(seg(open, 0.34 + i * 0.09, 0.7 + i * 0.09)) * (1 - smooth(sink));
      shown = Math.max(shown, up);
      u.level += ((stage.on[i] ? 1 : 0) - u.level) * (snap ? 1 : Math.min(1, dt * 7));
      const on = u.level * seg(up, 0.6, 1);
      const p = beat() * on;
      const scale = small ? 0.72 : 1;
      u.group.visible = up > 0.01;
      u.group.position.set(spots[i][0], spots[i][1] - (1 - up) * 3.4 * scale, spots[i][2]);
      u.group.scale.setScalar(scale * (1 + p * 0.025));
      u.group.rotation.y = (i - 1.5) * -0.07 + lean.x * 0.12;
      u.body.color.lerpColors(DIM, BODY, on);
      u.body.envMapIntensity = 0.3 + on * 0.8;
      u.lit.color.lerpColors(OFF, LIT, on * (0.62 + 0.38 * p));
      u.moving.forEach((part, j) => {
        if (i === 0) part.position.z = 0.6 + p * 0.09;
        else if (i === 1) part.scale.y = 0.4 + (0.75 * p + 0.35) * on * (1 + 0.4 * Math.sin(clock * 9 + j * 2));
        else if (i === 2) part.scale.y = 0.14 + on * (0.35 + p * 0.9) * (0.5 + 0.5 * Math.sin(j * 1.7 + clock * 6)) * (0.6 + 0.4 * Math.sin(j * 0.6 - clock * 4));
        else part.scale.setScalar(1 + p * 0.05);
      });
      (u.glow.material as THREE.SpriteMaterial).opacity = on * (0.16 + 0.22 * p);
      u.rings.forEach((ring, j) => {
        const t = ((clock + j * BEAT) % (BEAT * 2)) / (BEAT * 1.6);
        ring.visible = t < 1 && on > 0.02;
        ring.scale.setScalar(0.9 + out(t * 0.55) * 3);
        ring.material.opacity = on * 0.5 * (1 - t) ** 1.6;
      });
    });

    // Who makes rings in the field: the mark, the four speakers, or the two test speakers.
    const f = field.uniforms;
    f.uTime.value = clock;
    f.uBright.value = now.bright * out((age - 0.2) / 1.4);
    const inTiming = smooth(seg(sink, 0.5, 1));
    f.uSource.value.forEach((s, i) => {
      if (inTiming > 0.5 && !inEnd) {
        const two = i < 2 ? 1 : 0;
        s.set(i ? (small ? 1.8 : 5) : small ? -1.8 : -5, 0, i ? Math.abs(stage.gap) / 1000 * 2.5 : 0, two * 0.8 * now.sound * seg(inTiming, 0.5, 1));
      } else if (shown > 0.4 && !inEnd) {
        s.set(spots[i][0], spots[i][2], 0, units[i].level * seg(shown, 0.4, 1) * 0.55 * now.sound * (1 - seg(inTiming, 0, 0.5)));
      } else s.set(now.mark[0], now.mark[2], 0, i ? 0 : 0.95 * now.sound * (1 - seg(shown, 0, 0.4)));
    });
    f.uTap.value.z += dt;
    ray.setFromCamera(pointer, camera);
    const p = f.uPointer.value;
    const lit = near && !touch && ray.ray.intersectPlane(ground, hit) && hit.z > -14;
    if (lit) {
      const s = 1 - Math.exp(-dt * 9);
      p.x = mix(p.x, hit.x, s);
      p.y = mix(p.y, hit.z, s);
    }
    p.z = mix(p.z, lit ? 0.75 : 0, 1 - Math.exp(-dt * 5));

    const high = 2 * Math.tan((camera.fov * Math.PI) / 360) * now.cam[2];
    const wide = high * camera.aspect;
    for (const { mesh, x, y, z, pace, i } of loose) {
      const depth = (now.cam[2] - z) / now.cam[2];
      const at = ((((y + (scrollY / innerHeight) * pace * 0.32 + 0.8) % 1.8) + 1.8) % 1.8) - 0.8;
      mesh.position.set(x * wide * depth + lean.x * pace * 0.4, now.look[1] + at * high * depth + lean.y * pace * 0.3, z);
      mesh.rotation.x += dt * 0.12 * pace;
      mesh.rotation.y += dt * 0.18 * pace;
      const s = now.loose * (small ? 0.42 : 1) * out((age - 0.7 - i * 0.06) / 1.1);
      mesh.visible = s > 0.02 && mesh.position.y > 0.5 && !(small && i % 2);
      mesh.scale.setScalar(Math.max(0.001, s));
    }

    renderer.render(scene, camera);

    if (stage.place) {
      const xs = SPOTS.map((spot) => ((v.set(...spot).project(camera).x + 1) / 2) * canvas.clientWidth);
      const keyed = xs.map((x) => x.toFixed(1)).join();
      if (keyed !== place) {
        place = keyed;
        stage.place(small ? [] : xs);
      }
    }
  }

  /* ---------- running ---------- */
  let last = 0;
  let raf = 0;
  let slow = 0;
  function frame(time: number) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(0.05, (time - last) / 1000) : 1 / 60;
    last = time;
    // Slower graphics get fewer pixels rather than fewer frames.
    slow = clamp(slow + (dt > 0.024 ? 1 : -0.5), 0, 60);
    if (slow >= 45 && ratio > 0.7) {
      ratio = Math.max(0.7, ratio * 0.8);
      renderer.setPixelRatio(ratio);
      slow = 0;
    }
    step(dt);
  }
  const still = () => step(1e-6, true);
  const run = () => {
    cancelAnimationFrame(raf);
    last = 0;
    if (document.hidden) return;
    if (calm) still();
    else raf = requestAnimationFrame(frame);
  };
  const onResize = () => { resize(); if (calm) still(); };
  const onLost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(raf); canvas.dataset.state = 'off'; };
  const sizes = new ResizeObserver(onResize);
  sizes.observe(document.body);
  sizes.observe(canvas);
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onDown, { passive: true });
  document.addEventListener('visibilitychange', run);
  canvas.addEventListener('webglcontextlost', onLost);
  if (calm) addEventListener('scroll', still, { passive: true });
  stage.refresh = () => { if (calm) for (let i = 0; i < 2; i++) still(); };
  renderer.compile(scene, camera);
  canvas.dataset.state = 'on';
  run();

  return () => {
    cancelAnimationFrame(raf);
    sizes.disconnect();
    removeEventListener('pointermove', onMove);
    removeEventListener('pointerdown', onDown);
    removeEventListener('scroll', still);
    document.removeEventListener('visibilitychange', run);
    canvas.removeEventListener('webglcontextlost', onLost);
    stage.refresh = null;
    dispose(scene);
    glowMap.dispose();
    env.dispose();
    renderer.dispose();
  };
}
