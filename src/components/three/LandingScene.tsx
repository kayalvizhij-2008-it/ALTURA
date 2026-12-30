import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { Suspense, useMemo, useRef, type MutableRefObject, type ReactNode } from 'react';
import * as THREE from 'three';
import { STRATEGIES } from '../../lib/data';

/* ------------------------------------------------------------------
   ALTURA landing scene.
   A miniature restaurant goes through five states as the visitor
   scrolls: normal → flood → intelligence scan → four pathways →
   one pathway fails and the network reroutes.
   Mood stays inside the ALTURA palette (obsidian, forest, gold, coral).
------------------------------------------------------------------- */

type MoodSpec = {
  key: string;
  fill: string;
  bg: string;
  deep: string;
  crest: string;
  net: number;
  rain: number;
  waterY: number;
  waterAlpha: number;
  damage: number;
  paths: number;
  scan: number;
  keyInt: number;
  fillInt: number;
  ambInt: number;
  lamp: number;
};

const MOODS: MoodSpec[] = [
  { key: '#FFE7BE', fill: '#C8AE78', bg: '#12130F', deep: '#1B2A22', crest: '#6F8064', net: 0.22, rain: 0.1, waterY: -0.5, waterAlpha: 0.35, damage: 0, paths: 0, scan: 0, keyInt: 2.1, fillInt: 0.7, ambInt: 0.55, lamp: 2.6 },
  { key: '#FF9F86', fill: '#B87954', bg: '#1A1210', deep: '#1C2A25', crest: '#7D6E52', net: 0.42, rain: 1, waterY: 0.44, waterAlpha: 0.9, damage: 1, paths: 0, scan: 0, keyInt: 1.25, fillInt: 0.55, ambInt: 0.4, lamp: 0.45 },
  { key: '#F3D9A4', fill: '#9BAC8A', bg: '#0F1813', deep: '#173229', crest: '#C8AE78', net: 1, rain: 0.28, waterY: 0.36, waterAlpha: 0.86, damage: 1, paths: 0, scan: 1, keyInt: 2.0, fillInt: 0.9, ambInt: 0.55, lamp: 1.2 },
  { key: '#F6E3B8', fill: '#C8AE78', bg: '#0E1612', deep: '#17342A', crest: '#D6BC83', net: 0.82, rain: 0, waterY: 0.16, waterAlpha: 0.7, damage: 1, paths: 1, scan: 0, keyInt: 2.2, fillInt: 0.9, ambInt: 0.58, lamp: 1.8 },
  { key: '#E8F0D8', fill: '#9BAC8A', bg: '#101B15', deep: '#16382B', crest: '#9BAC8A', net: 0.9, rain: 0, waterY: 0.08, waterAlpha: 0.52, damage: 1, paths: 1, scan: 0, keyInt: 2.3, fillInt: 1.0, ambInt: 0.62, lamp: 2.0 },
];

type CameraKey = { pos: [number, number, number]; look: [number, number, number] };

const CAMS: CameraKey[] = [
  { pos: [8.6, 5.4, 10.2], look: [0, 1.05, 0] },
  { pos: [5.4, 2.7, 8.4], look: [0.1, 0.85, -0.3] },
  { pos: [10.6, 7.0, 4.4], look: [0, 0.85, -0.3] },
  { pos: [0.6, 13.4, 8.2], look: [0, 0.2, 0.4] },
  { pos: [7.4, 6.6, 9.6], look: [0, 0.6, 0.4] },
];

export type Mood = {
  p: number;
  i: number;
  key: THREE.Color;
  fill: THREE.Color;
  bg: THREE.Color;
  deep: THREE.Color;
  crest: THREE.Color;
  net: number;
  rain: number;
  waterY: number;
  waterAlpha: number;
  damage: number;
  paths: number;
  fail: number;
  scan: number;
  scanQ: number;
  keyInt: number;
  fillInt: number;
  ambInt: number;
  lamp: number;
};

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function makeMood(): Mood {
  const m0 = MOODS[0];
  return {
    p: 0,
    i: 0,
    key: new THREE.Color(m0.key),
    fill: new THREE.Color(m0.fill),
    bg: new THREE.Color(m0.bg),
    deep: new THREE.Color(m0.deep),
    crest: new THREE.Color(m0.crest),
    net: m0.net,
    rain: m0.rain,
    waterY: m0.waterY,
    waterAlpha: m0.waterAlpha,
    damage: m0.damage,
    paths: m0.paths,
    fail: 0,
    scan: m0.scan,
    scanQ: 0,
    keyInt: m0.keyInt,
    fillInt: m0.fillInt,
    ambInt: m0.ambInt,
    lamp: m0.lamp,
  };
}

type MoodRef = MutableRefObject<Mood>;

/* ------------------------------------------------------------------ */

function Director({
  mood,
  progress,
  lite,
}: {
  mood: MoodRef;
  progress: MutableRefObject<number>;
  lite: boolean;
}) {
  const { camera, scene, size } = useThree();
  const mouse = useRef({ x: 0, y: 0 });
  const look = useRef(new THREE.Vector3(0, 1, 0));
  const tmpA = useMemo(() => new THREE.Color(), []);
  const tmpB = useMemo(() => new THREE.Color(), []);
  const clock = useRef(0);

  useMemo(() => {
    if (typeof window === 'undefined') return;
    const onMove = (e: PointerEvent) => {
      mouse.current.x = e.clientX / window.innerWidth - 0.5;
      mouse.current.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
  }, []);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    clock.current += d;
    const m = mood.current;
    const p = Math.min(1, Math.max(0, progress.current));
    m.p = p;
    const raw = Math.min(p * 5, 4.999);
    const i = Math.floor(raw);
    const t = smoothstep(0, 1, raw - i);
    m.i = i;

    const a = MOODS[i];
    const b = MOODS[i + 1];
    m.key.copy(tmpA.set(a.key)).lerp(tmpB.set(b.key), t);
    m.fill.copy(tmpA.set(a.fill)).lerp(tmpB.set(b.fill), t);
    m.bg.copy(tmpA.set(a.bg)).lerp(tmpB.set(b.bg), t);
    m.deep.copy(tmpA.set(a.deep)).lerp(tmpB.set(b.deep), t);
    m.crest.copy(tmpA.set(a.crest)).lerp(tmpB.set(b.crest), t);
    m.net = mix(a.net, b.net, t);
    m.rain = mix(a.rain, b.rain, t);
    m.waterY = mix(a.waterY, b.waterY, t);
    m.waterAlpha = mix(a.waterAlpha, b.waterAlpha, t);
    m.damage = mix(a.damage, b.damage, t);
    m.paths = mix(a.paths, b.paths, t);
    m.scan = mix(a.scan, b.scan, t);
    m.keyInt = mix(a.keyInt, b.keyInt, t);
    m.fillInt = mix(a.fillInt, b.fillInt, t);
    m.ambInt = mix(a.ambInt, b.ambInt, t);
    m.lamp = mix(a.lamp, b.lamp, t);
    m.fail = smoothstep(0.815, 0.865, p);
    m.scanQ = Math.min(1, Math.max(0, p * 5 - 2));

    if (scene.background instanceof THREE.Color) scene.background.copy(m.bg);
    else scene.background = m.bg.clone();

    // camera
    const ca = CAMS[i];
    const cb = CAMS[i + 1];
    const sway = lite ? 0 : 1;
    const px = mouse.current.x * (size.width < 768 ? 0.4 : 1.1) * sway;
    const py = mouse.current.y * (size.width < 768 ? 0.2 : 0.6) * sway;
    const targX = mix(ca.pos[0], cb.pos[0], t) + px * 1.3 + Math.sin(clock.current * 0.22) * 0.35 * sway;
    const targY = mix(ca.pos[1], cb.pos[1], t) - py * 0.9 + Math.cos(clock.current * 0.19) * 0.18 * sway;
    const targZ = mix(ca.pos[2], cb.pos[2], t);
    const k = 1 - Math.exp(-2.6 * d);
    camera.position.x += (targX - camera.position.x) * k;
    camera.position.y += (targY - camera.position.y) * k;
    camera.position.z += (targZ - camera.position.z) * k;

    look.current.x += (mix(ca.look[0], cb.look[0], t) - look.current.x) * k;
    look.current.y += (mix(ca.look[1], cb.look[1], t) - look.current.y) * k;
    look.current.z += (mix(ca.look[2], cb.look[2], t) - look.current.z) * k;
    camera.lookAt(look.current);
  }, -1);

  return null;
}

/* ------------------------------ water ------------------------------ */

const WATER_VERT = /* glsl */ `
  uniform float uTime;
  varying vec3 vPos;
  void main() {
    vec3 p = position;
    float w = sin(p.x * 1.35 + uTime * 1.05) * 0.045 + cos(p.y * 1.9 + uTime * 0.75) * 0.035;
    p.z += w;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uCrest;
  uniform float uOpacity;
  varying vec3 vPos;
  void main() {
    float a = sin(vPos.x * 2.1 + uTime * 0.85 + sin(vPos.z * 1.4)) * 0.5 + 0.5;
    float b = sin(vPos.z * 2.7 - uTime * 1.1) * 0.5 + 0.5;
    float ripple = smoothstep(0.5, 0.95, a * b * 1.7);
    float band = smoothstep(0.72, 1.0, sin(vPos.x * 2.6 + vPos.z * 1.9 + uTime * 1.25) * 0.5 + 0.5);
    vec3 col = mix(uDeep, uCrest, clamp(ripple * 0.65 + band * 0.35, 0.0, 1.0));
    float fade = 1.0 - smoothstep(7.0, 17.0, length(vPos.xz));
    gl_FragColor = vec4(col, uOpacity * fade);
  }
`;

function Water({ mood }: { mood: MoodRef }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color('#1B2A22') },
      uCrest: { value: new THREE.Color('#C8AE78') },
      uOpacity: { value: 0.5 },
    }),
    [],
  );
  useFrame((state) => {
    const m = mood.current;
    if (mat.current) {
      mat.current.uniforms.uTime.value = state.clock.elapsedTime;
      (mat.current.uniforms.uDeep.value as THREE.Color).copy(m.deep);
      (mat.current.uniforms.uCrest.value as THREE.Color).copy(m.crest);
      mat.current.uniforms.uOpacity.value = m.waterAlpha;
    }
    if (mesh.current) mesh.current.position.y = m.waterY + Math.sin(state.clock.elapsedTime * 0.8) * 0.012;
  });
  return (
    <>
      <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, 0]} renderOrder={2}>
        <planeGeometry args={[44, 44, 64, 64]} />
        <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={WATER_VERT} fragmentShader={WATER_FRAG} transparent depthWrite={false} />
      </mesh>
      {/* dark ground under the water */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
        <circleGeometry args={[26, 48]} />
        <meshStandardMaterial color="#14150F" roughness={1} />
      </mesh>
      {/* topographic rings */}
      {[6.4, 8.4, 10.6, 13.2].map((r, idx) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02 + idx * 0.004, 0]}>
          <ringGeometry args={[r, r + 0.025, 96]} />
          <meshBasicMaterial color="#C8AE78" transparent opacity={0.1} />
        </mesh>
      ))}
    </>
  );
}

/* ---------------------------- restaurant --------------------------- */

function Box({
  args,
  position,
  color,
  rotation,
  rough = 0.7,
  metal = 0.1,
  emissive,
  emissiveIntensity = 0,
  children,
}: {
  args: [number, number, number];
  position: [number, number, number];
  color: string;
  rotation?: [number, number, number];
  rough?: number;
  metal?: number;
  emissive?: string;
  emissiveIntensity?: number;
  children?: ReactNode;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} emissive={emissive} emissiveIntensity={emissiveIntensity} />
      {children}
    </mesh>
  );
}

function Restaurant({ mood }: { mood: MoodRef }) {
  const oven = useRef<THREE.Group>(null);
  const beacons = useRef<THREE.Group>(null);
  const lamps = useRef<THREE.MeshStandardMaterial[]>([]);
  const sign = useRef<THREE.MeshStandardMaterial>(null);

  const tables: [number, number, number][] = [
    [-1.55, 0, 1.05],
    [-0.25, 0, 1.35],
    [1.25, 0, 0.85],
  ];
  const chairs: { p: [number, number, number]; c: string }[] = [
    { p: [-2.2, 0, 1.05], c: '#5F6F4E' },
    { p: [-0.9, 0, 1.2], c: '#7A5A3C' },
    { p: [-0.6, 0, 1.85], c: '#5F6F4E' },
    { p: [0.15, 0, 1.9], c: '#7A5A3C' },
    { p: [0.9, 0, 1.05], c: '#5F6F4E' },
    { p: [1.75, 0, 0.55], c: '#7A5A3C' },
    { p: [1.7, 0, 1.35], c: '#5F6F4E' },
  ];

  useFrame((state) => {
    const m = mood.current;
    const tm = state.clock.elapsedTime;
    if (oven.current) {
      oven.current.rotation.z = m.damage * 0.14;
      oven.current.rotation.x = -m.damage * 0.06;
      oven.current.position.y = m.damage * -0.14;
    }
    if (beacons.current) {
      beacons.current.visible = m.damage > 0.04;
      beacons.current.children.forEach((c, idx) => {
        const s = m.damage * (0.75 + 0.35 * Math.sin(tm * 3.2 + idx * 1.4));
        c.scale.setScalar(Math.max(0.001, s));
        c.rotation.y = tm * (0.8 + idx * 0.2);
      });
    }
    lamps.current.forEach((mt) => {
      if (mt) mt.emissiveIntensity = m.lamp * (1 + Math.sin(tm * 1.6) * 0.04);
    });
    if (sign.current) sign.current.emissiveIntensity = 0.7 + m.net * 1.4 + Math.sin(tm * 2.2) * 0.15;
  });

  return (
    <group position={[0, 0, 0]}>
      {/* foundation */}
      <Box args={[5.6, 0.18, 4.0]} position={[0, 0.09, 0]} color="#33332B" rough={0.85} metal={0.05} />
      <Box args={[5.9, 0.1, 4.3]} position={[0, 0.0, 0]} color="#22231D" rough={0.9} metal={0.05} />
      {/* walls: back, left, low right (cutaway) */}
      <Box args={[5.6, 2.7, 0.16]} position={[0, 1.52, -1.95]} color="#26261F" rough={0.9} metal={0.02} />
      <Box args={[0.16, 2.7, 4.0]} position={[-2.75, 1.52, 0]} color="#2B2B23" rough={0.9} metal={0.02} />
      <Box args={[0.16, 1.05, 4.0]} position={[2.75, 0.7, 0]} color="#2B2B23" rough={0.9} metal={0.02} />
      <Box args={[5.6, 0.12, 0.2]} position={[0, 2.82, -1.95]} color="#3A3A30" rough={0.8} />
      {/* warm sign strip on back wall */}
      <mesh position={[-0.3, 2.42, -1.84]}>
        <boxGeometry args={[2.4, 0.1, 0.05]} />
        <meshStandardMaterial ref={sign} color="#C8AE78" emissive="#C8AE78" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>
      {/* menu boards */}
      <Box args={[0.62, 0.86, 0.04]} position={[-2.1, 1.92, -1.85]} color="#1C1D18" rough={0.6} />
      <Box args={[0.62, 0.86, 0.04]} position={[-1.4, 1.92, -1.85]} color="#1C1D18" rough={0.6} />

      {/* counter + top */}
      <Box args={[2.8, 0.74, 0.62]} position={[-1.15, 0.55, 0.35]} color="#4E3628" rough={0.7} metal={0.05} />
      <Box args={[2.95, 0.08, 0.72]} position={[-1.15, 0.96, 0.35]} color="#C8AE78" rough={0.35} metal={0.55} />
      {/* shelf + stock on back-left */}
      <Box args={[1.5, 0.06, 0.4]} position={[-1.75, 1.55, -1.68]} color="#6B5A3F" rough={0.6} />
      <Box args={[1.5, 0.06, 0.4]} position={[-1.75, 0.95, -1.68]} color="#6B5A3F" rough={0.6} />
      {[
        [-2.3, 1.72, '#9BAC8A', 0.26],
        [-1.95, 1.72, '#C8AE78', 0.22],
        [-1.55, 1.72, '#B87954', 0.28],
        [-2.2, 1.12, '#B87954', 0.24],
        [-1.7, 1.12, '#9BAC8A', 0.3],
      ].map(([x, y, c, s], i) => (
        <Box key={i} args={[s as number, s as number, s as number]} position={[x as number, y as number, -1.66]} color={c as string} rough={0.75} />
      ))}

      {/* kitchen line: range, oven, fridge */}
      <Box args={[0.76, 0.86, 0.7]} position={[0.16, 0.61, -1.42]} color="#5E625B" rough={0.4} metal={0.8} />
      {[
        [0.0, -1.3],
        [0.32, -1.3],
        [0.0, -1.56],
        [0.32, -1.56],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.055, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.02, 16]} />
          <meshStandardMaterial color="#1C1C18" roughness={0.6} metalness={0.6} />
        </mesh>
      ))}

      <group ref={oven} position={[1.12, 0, -1.42]}>
        <Box args={[0.96, 0.94, 0.74]} position={[0, 0.65, 0]} color="#868B83" rough={0.32} metal={0.85} />
        <Box args={[0.66, 0.46, 0.04]} position={[0, 0.62, 0.38]} color="#1D1F1B" rough={0.3} metal={0.5} />
        <Box args={[0.7, 0.05, 0.06]} position={[0, 0.9, 0.41]} color="#D9D4C4" rough={0.3} metal={0.9} />
        {[0.24, 0.34, 0.44, 0.54].map((y) => (
          <mesh key={y} position={[0, y, 0.39]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.04, 12]} />
            <meshStandardMaterial color="#2A2C26" roughness={0.4} metalness={0.7} />
          </mesh>
        ))}
        <Box args={[0.9, 0.08, 0.7]} position={[0, 1.15, 0]} color="#3E423C" rough={0.5} metal={0.7} />
      </group>

      <Box args={[0.74, 1.5, 0.72]} position={[2.05, 0.93, -1.5]} color="#9AA39A" rough={0.35} metal={0.7} />
      <Box args={[0.64, 0.62, 0.03]} position={[2.05, 1.18, -1.13]} color="#7C857D" rough={0.35} metal={0.6} />
      <Box args={[0.64, 0.56, 0.03]} position={[2.05, 0.5, -1.13]} color="#7C857D" rough={0.35} metal={0.6} />

      {/* extractor hood */}
      <Box args={[2.1, 0.34, 0.9]} position={[0.62, 2.08, -1.45]} color="#3A3E39" rough={0.4} metal={0.8} />
      <Box args={[0.5, 0.6, 0.5]} position={[0.62, 2.52, -1.55]} color="#32352F" rough={0.5} metal={0.7} />

      {/* tables + chairs */}
      {tables.map((t, i) => (
        <group key={i} position={t}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.44, 0.44, 0.055, 28]} />
            <meshStandardMaterial color={i === 1 ? '#D6BC83' : '#C8AE78'} roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.44, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.72, 12]} />
            <meshStandardMaterial color="#2C2D26" roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.24, 0.28, 0.05, 20]} />
            <meshStandardMaterial color="#2C2D26" roughness={0.5} metalness={0.6} />
          </mesh>
          {/* plates */}
          <mesh position={[0.12, 0.84, 0.08]}>
            <cylinderGeometry args={[0.1, 0.1, 0.02, 16]} />
            <meshStandardMaterial color="#EDE6D4" roughness={0.5} />
          </mesh>
        </group>
      ))}
      {chairs.map((c, i) => (
        <group key={i} position={c.p}>
          <Box args={[0.36, 0.07, 0.36]} position={[0, 0.5, 0]} color={c.c} rough={0.8} />
          <Box args={[0.36, 0.46, 0.06]} position={[0, 0.74, 0.17]} color={c.c} rough={0.8} />
          <Box args={[0.3, 0.46, 0.3]} position={[0, 0.24, 0]} color="#2A2B25" rough={0.6} metal={0.3} />
        </group>
      ))}

      {/* pendant lamps */}
      {[
        [-1.4, 0.35],
        [-0.2, 1.2],
        [1.2, 0.8],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 2.42, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.9, 6]} />
            <meshStandardMaterial color="#3B3A32" />
          </mesh>
          <mesh position={[0, 1.95, 0]}>
            <sphereGeometry args={[0.11, 18, 18]} />
            <meshStandardMaterial
              ref={(r) => {
                if (r) lamps.current[i] = r;
              }}
              color="#FFE3B0"
              emissive="#FFC978"
              emissiveIntensity={2}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* damage beacons: oven, fridge, stock shelf */}
      <group ref={beacons}>
        {[
          [1.12, 1.72, -1.3],
          [2.05, 2.06, -1.35],
          [-1.72, 2.1, -1.6],
        ].map(([x, y, z], i) => (
          <group key={i} position={[x, y, z]}>
            <mesh>
              <octahedronGeometry args={[0.11, 0]} />
              <meshBasicMaterial color="#FF6B57" toneMapped={false} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.24, 0.012, 8, 32]} />
              <meshBasicMaterial color="#D76A58" transparent opacity={0.55} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* ----------------------------- network ----------------------------- */

const NET_NODES: { pos: [number, number, number]; label: string }[] = [
  { pos: [-5.4, 2.6, -2.2], label: 'suppliers' },
  { pos: [4.6, 3.4, -2.6], label: 'power' },
  { pos: [5.2, 1.7, 1.4], label: 'transport' },
  { pos: [-4.6, 1.9, 2.6], label: 'partner' },
  { pos: [-2.2, 3.8, -4.4], label: 'stock' },
  { pos: [2.8, 4.3, 3.2], label: 'funds' },
];

function Network({ mood }: { mood: MoodRef }) {
  const group = useRef<THREE.Group>(null);
  const lineRefs = useRef<any[]>([]);
  const nodeRefs = useRef<THREE.Mesh[]>([]);

  useFrame((state) => {
    const m = mood.current;
    const tm = state.clock.elapsedTime;
    lineRefs.current.forEach((line, idx) => {
      if (line?.material) {
        line.material.opacity = (0.06 + 0.55 * m.net) * (0.7 + 0.3 * Math.sin(tm * 1.7 + idx));
        line.material.color.copy(m.key);
      }
    });
    nodeRefs.current.forEach((n, idx) => {
      if (!n) return;
      const s = (0.55 + 0.55 * m.net) * (1 + Math.sin(tm * 2 + idx * 1.1) * 0.12);
      n.scale.setScalar(s);
      n.position.y = NET_NODES[idx].pos[1] + Math.sin(tm * 0.6 + idx) * 0.14;
    });
  });

  return (
    <group ref={group}>
      {NET_NODES.map((n, idx) => (
        <Line
          key={`l-${idx}`}
          ref={(r: any) => {
            lineRefs.current[idx] = r;
          }}
          points={[
            [0, 1.5, 0],
            [(n.pos[0]) * 0.5, 2.6 + (idx % 3) * 0.3, n.pos[2] * 0.5],
            n.pos,
          ]}
          color="#C8AE78"
          lineWidth={1}
          transparent
          opacity={0.3}
          dashed={false}
        />
      ))}
      {NET_NODES.map((n, idx) => (
        <mesh
          key={`n-${idx}`}
          ref={(r) => {
            if (r) nodeRefs.current[idx] = r;
          }}
          position={n.pos}
        >
          <icosahedronGeometry args={[0.14, 1]} />
          <meshStandardMaterial color="#C8AE78" emissive="#C8AE78" emissiveIntensity={2.4} toneMapped={false} roughness={0.4} />
        </mesh>
      ))}
      {/* faint halo circles under the nodes */}
      {NET_NODES.map((n, idx) => (
        <mesh key={`h-${idx}`} position={[n.pos[0], 0.3, n.pos[2]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.34, 40]} />
          <meshBasicMaterial color="#C8AE78" transparent opacity={0.16} />
        </mesh>
      ))}
    </group>
  );
}

/* ----------------------------- pathways ---------------------------- */

function Pathway({
  index,
  mood,
}: {
  index: number;
  mood: MoodRef;
}) {
  const strategy = STRATEGIES[index];
  const mesh = useRef<THREE.Mesh>(null);
  const marker = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const baseColor = useMemo(() => new THREE.Color(strategy.color), [strategy.color]);
  const failColor = useMemo(() => new THREE.Color('#FF4F3D'), []);
  const gold = useMemo(() => new THREE.Color('#E9D2A0'), []);

  const endpoint: [number, number, number] = strategy.endpoint;
  const { geo, curve } = useMemo(() => {
    const start = new THREE.Vector3(0.0, 0.9, 0.1);
    const end = new THREE.Vector3(...endpoint);
    const mid = start.clone().lerp(end, 0.5);
    mid.y = 2.6 + end.length() * 0.22;
    const c = new THREE.QuadraticBezierCurve3(start, mid, end);
    return { geo: new THREE.TubeGeometry(c, 56, 0.04, 8, false), curve: c };
  }, [endpoint]);

  useFrame((state) => {
    const m = mood.current;
    const tm = state.clock.elapsedTime;
    const isPartner = index === 3;
    const isBestAfter = index === 1;
    const pathOpacity = m.paths * (index === 0 ? 0.75 : 1);
    let opacity = pathOpacity;
    let color = baseColor;
    if (isPartner) {
      const flicker = m.fail > 0.5 ? 0.45 + 0.45 * Math.abs(Math.sin(tm * 9)) * (0.6 + 0.4 * Math.sin(tm * 23)) : 1;
      opacity = pathOpacity * (1 - m.fail * 0.5) * (m.fail > 0 ? 0.35 + 0.65 * flicker : 1);
      color = baseColor.clone().lerp(failColor, m.fail);
    }
    if (isBestAfter) {
      color = baseColor.clone().lerp(gold, m.fail * 0.85);
    }

    if (mesh.current) {
      const total = geo.index ? geo.index.count : 0;
      geo.setDrawRange(0, Math.floor((total * Math.min(1, m.paths * 1.1)) / 6) * 6);
      mesh.current.visible = m.paths > 0.01;
    }
    if (mat.current) {
      mat.current.opacity = opacity;
      mat.current.color.copy(color);
      mat.current.emissive.copy(color);
      mat.current.emissiveIntensity = isBestAfter ? 1.6 + m.fail * 1.8 + Math.sin(tm * 4) * 0.3 : 1.5 + Math.sin(tm * 2 + index) * 0.3;
    }
    if (marker.current) {
      const s = m.paths * (isPartner ? 1 - m.fail * 0.45 : isBestAfter ? 1 + m.fail * 0.35 + Math.sin(tm * 4) * 0.08 : 1);
      marker.current.scale.setScalar(Math.max(0.001, s));
      marker.current.rotation.y = tm * 0.5 + index;
      marker.current.position.y = endpoint[1] + Math.sin(tm * 1.2 + index * 1.7) * 0.12;
      marker.current.visible = m.paths > 0.02;
    }
    if (ringMat.current) {
      ringMat.current.opacity = 0.35 * m.paths;
      ringMat.current.color.copy(color);
    }
    void curve;
  });

  return (
    <group>
      <mesh ref={mesh} geometry={geo}>
        <meshStandardMaterial ref={mat} color={strategy.color} emissive={strategy.color} emissiveIntensity={1.6} transparent opacity={1} roughness={0.4} toneMapped={false} depthWrite={false} />
      </mesh>
      <group ref={marker} position={endpoint}>
        <mesh>
          <octahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color={strategy.color} emissive={strategy.color} emissiveIntensity={2.2} roughness={0.3} toneMapped={false} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.52, 0.02, 8, 48]} />
          <meshBasicMaterial ref={ringMat} color={strategy.color} transparent opacity={0.35} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------- scan ------------------------------ */

function ScanFx({ mood }: { mood: MoodRef }) {
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const beam = useRef<THREE.Mesh>(null);
  const matA = useRef<THREE.MeshBasicMaterial>(null);
  const matB = useRef<THREE.MeshBasicMaterial>(null);
  const matBeam = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state) => {
    const m = mood.current;
    const tm = state.clock.elapsedTime;
    const q = m.scanQ;
    const active = m.scan > 0.02;
    const a = m.scan * Math.sin(Math.PI * Math.min(1, Math.max(0, q)));
    [ringA, ringB].forEach((r, i) => {
      if (!r.current) return;
      const qq = Math.min(1, Math.max(0, q - i * 0.22));
      const radius = 0.5 + qq * 4.6;
      r.current.scale.set(radius, radius, 1);
      r.current.visible = active;
      r.current.position.y = 1.0 + i * 0.35;
      r.current.rotation.z = tm * 0.35 * (i ? -1 : 1);
    });
    if (matA.current) matA.current.opacity = a * 0.9;
    if (matB.current) matB.current.opacity = a * 0.55;
    if (beam.current) {
      beam.current.visible = active;
      beam.current.position.y = 0.35 + (0.5 - 0.5 * Math.cos(q * Math.PI * 2)) * 0.5 + 1.3 * Math.min(1, q * 1.5);
      beam.current.position.y = 0.3 + (Math.sin(q * Math.PI * 3) * 0.5 + 0.5) * 2.3;
    }
    if (matBeam.current) matBeam.current.opacity = a * 0.22;
  });

  return (
    <group>
      <mesh ref={ringA} rotation={[-Math.PI / 2, 0, 0]} position={[0, 1, 0]}>
        <ringGeometry args={[0.96, 1, 96]} />
        <meshBasicMaterial ref={matA} color="#F3D9A4" transparent opacity={0} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh ref={ringB} rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.3, 0]}>
        <ringGeometry args={[0.95, 1, 96]} />
        <meshBasicMaterial ref={matB} color="#9BAC8A" transparent opacity={0} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh ref={beam} position={[0, 1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.4, 3.9]} />
        <meshBasicMaterial ref={matBeam} color="#F3D9A4" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------- rain ------------------------------ */

function Rain({ mood, count = 700 }: { mood: MoodRef; count?: number }) {
  const pts = useRef<THREE.Points>(null);
  const mat = useRef<THREE.PointsMaterial>(null);
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = Math.random() * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 1;
      speeds[i] = 6 + Math.random() * 8;
    }
    return { positions, speeds };
  }, [count]);

  useFrame((_, dt) => {
    const m = mood.current;
    if (mat.current) {
      mat.current.opacity = 0.16 + m.rain * 0.55;
      mat.current.color.copy(m.key);
    }
    const geo = pts.current?.geometry;
    if (!geo) return;
    const arr = geo.attributes.position.array as Float32Array;
    const d = Math.min(dt, 0.05);
    for (let i = 0; i < count; i++) {
      let y = arr[i * 3 + 1] - speeds[i] * d * (0.35 + m.rain);
      arr[i * 3] -= d * 1.6 * m.rain;
      if (y < 0.05) {
        y = 9 + Math.random() * 2;
        arr[i * 3] = (Math.random() - 0.5) * 22;
        arr[i * 3 + 2] = (Math.random() - 0.5) * 18 - 1;
      }
      arr[i * 3 + 1] = y;
    }
    geo.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pts}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial ref={mat} color="#F3D9A4" size={0.035} sizeAttenuation transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  );
}

function Embers({ mood, count = 140 }: { mood: MoodRef; count?: number }) {
  const pts = useRef<THREE.Points>(null);
  const mat = useRef<THREE.PointsMaterial>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2 + Math.random() * 8;
      const a = Math.random() * Math.PI * 2;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = 0.4 + Math.random() * 5;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    const m = mood.current;
    const tm = state.clock.elapsedTime;
    if (pts.current) {
      pts.current.rotation.y = tm * 0.035;
      pts.current.position.y = Math.sin(tm * 0.3) * 0.2;
    }
    if (mat.current) {
      mat.current.opacity = 0.18 + m.net * 0.5;
      mat.current.color.copy(m.key).lerp(m.fill, 0.5);
    }
  });

  return (
    <points ref={pts}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial ref={mat} color="#C8AE78" size={0.06} sizeAttenuation transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  );
}

/* ------------------------------- lights ---------------------------- */

function Lights({ mood }: { mood: MoodRef }) {
  const key = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const amb = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);

  useFrame(() => {
    const m = mood.current;
    if (key.current) {
      key.current.color.copy(m.key);
      key.current.intensity = m.keyInt;
    }
    if (fill.current) {
      fill.current.color.copy(m.fill);
      fill.current.intensity = m.fillInt;
    }
    if (amb.current) {
      amb.current.color.copy(m.fill);
      amb.current.intensity = m.ambInt;
    }
    if (hemi.current) hemi.current.intensity = 0.25 + m.net * 0.35;
  });

  return (
    <>
      <ambientLight ref={amb} intensity={0.5} color="#C8AE78" />
      <hemisphereLight ref={hemi} args={['#354B39', '#10110F', 0.4]} />
      <directionalLight ref={key} position={[7, 11, 7]} intensity={2} color="#FFE7BE" />
      <directionalLight ref={fill} position={[-8, 5, -6]} intensity={0.7} color="#C8AE78" />
    </>
  );
}

/* ------------------------------- shell ----------------------------- */

function SceneContent({ mood, progress, lite }: { mood: MoodRef; progress: MutableRefObject<number>; lite: boolean }) {
  return (
    <>
      <Director mood={mood} progress={progress} lite={lite} />
      <Lights mood={mood} />
      <Suspense fallback={null}>
        <Restaurant mood={mood} />
        <Water mood={mood} />
        <Network mood={mood} />
        {[0, 1, 2, 3].map((i) => (
          <Pathway key={i} index={i} mood={mood} />
        ))}
        <ScanFx mood={mood} />
        {!lite && <Rain mood={mood} count={700} />}
        {!lite && <Embers mood={mood} count={140} />}
      </Suspense>
    </>
  );
}

export function LandingScene({
  progress,
  lite,
}: {
  progress: MutableRefObject<number>;
  lite: boolean;
}) {
  const mood = useRef<Mood>(makeMood());
  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.65]}
        camera={{ fov: 38, near: 0.1, far: 90, position: [8.6, 5.4, 10.2] }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
        }}
      >
        <SceneContent mood={mood} progress={progress} lite={lite} />
      </Canvas>
    </div>
  );
}

export default LandingScene;
