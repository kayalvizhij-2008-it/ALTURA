import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useAppStore } from '../../store/AppStore';

/* Restrained atmosphere for the dashboard: a slow wireframe globe,
   contour rings and fine particles over the warm stone surface. */

function Globe() {
  const group = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const pts = useRef<THREE.Points>(null);
  const flash = useRef<THREE.Mesh>(null);
  const { alarm } = useAppStore();
  const pulse = useRef(0);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (alarm > 0) pulse.current = 1;
  }, [alarm]);

  const positions = useMemo(() => {
    const n = 130;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 9;
      arr[i * 3 + 2] = -2 - Math.random() * 5;
    }
    return arr;
  }, []);

  useMemo(() => {
    if (typeof window === 'undefined') return;
    const move = (e: PointerEvent) => {
      mouse.current.x = e.clientX / window.innerWidth - 0.5;
      mouse.current.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', move, { passive: true });
  }, []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (pulse.current > 0) {
      pulse.current = Math.max(0, pulse.current - dt * 0.9);
      if (flash.current) {
        const m = flash.current.material as THREE.MeshBasicMaterial;
        m.opacity = pulse.current * 0.55;
        flash.current.scale.setScalar(1 + (1 - pulse.current) * 1.6);
      }
    } else if (flash.current) {
      (flash.current.material as THREE.MeshBasicMaterial).opacity = 0;
    }
    if (group.current) {
      group.current.rotation.y += dt * 0.06;
      group.current.rotation.x = 0.35 + mouse.current.y * 0.18;
      group.current.position.y = 1.6 + Math.sin(t * 0.25) * 0.2;
    }
    if (rings.current) {
      rings.current.rotation.z = t * 0.02;
      rings.current.position.x = mouse.current.x * -0.8;
    }
    if (pts.current) pts.current.rotation.y = t * 0.015;
  });

  return (
    <>
      <group ref={group} position={[4.6, 1.6, -3]}>
        <mesh>
          <icosahedronGeometry args={[3.1, 2]} />
          <meshBasicMaterial color="#4E6450" wireframe transparent opacity={0.2} />
        </mesh>
        <mesh rotation={[Math.PI / 2.4, 0, 0.3]}>
          <torusGeometry args={[4.2, 0.012, 8, 128]} />
          <meshBasicMaterial color="#B87954" transparent opacity={0.4} />
        </mesh>
        <mesh rotation={[Math.PI / 1.7, 0.5, -0.4]}>
          <torusGeometry args={[4.9, 0.008, 8, 128]} />
          <meshBasicMaterial color="#C8AE78" transparent opacity={0.35} />
        </mesh>
      </group>
      <group ref={rings}>
        {[5.2, 7.4, 9.8, 12.6].map((r, i) => (
          <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6 - i * 0.02, -1]}>
            <ringGeometry args={[r, r + 0.03, 128]} />
            <meshBasicMaterial color="#687B55" transparent opacity={0.18 - i * 0.025} />
          </mesh>
        ))}
      </group>
      <mesh ref={flash} position={[4.6, 1.6, -2.8]}>
        <ringGeometry args={[3.2, 3.32, 96]} />
        <meshBasicMaterial color="#D76A58" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <points ref={pts}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#9A7F4E" size={0.045} sizeAttenuation transparent opacity={0.4} depthWrite={false} />
      </points>
    </>
  );
}

export default function DashboardBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 hidden opacity-90 md:block" aria-hidden="true">
      <Canvas dpr={[1, 1.4]} camera={{ fov: 40, position: [0, 0, 9] }} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}>
        <Globe />
      </Canvas>
    </div>
  );
}
