import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';

const R = 1.5; // globe radius

// Real Earth textures (loaded from CDN at runtime — these are images, not scripts).
const EARTH_TEX = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg';
const BUMP_TEX = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png';

// Convert latitude/longitude to a point on the sphere surface.
function latLngToVec3(lat, lng, radius) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function Pin({ lat, lng }) {
  const pos = latLngToVec3(lat, lng, R + 0.01);
  const halo = useRef();
  useFrame(({ clock }) => {
    if (halo.current) {
      const s = 1 + Math.sin(clock.elapsedTime * 3) * 0.4;
      halo.current.scale.setScalar(s);
    }
  });
  return (
    <group position={pos}>
      <mesh>
        <sphereGeometry args={[0.028, 16, 16]} />
        <meshBasicMaterial color="#ff4d6d" />
      </mesh>
      <mesh ref={halo}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color="#ff8da1" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

// Earth + atmosphere + pins all rotate together so pins stay on their spot.
function Earth({ points }) {
  const [map, bump] = useLoader(THREE.TextureLoader, [EARTH_TEX, BUMP_TEX]);
  const group = useRef();
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.06;
  });
  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[R, 96, 96]} />
        <meshStandardMaterial map={map} bumpMap={bump} bumpScale={0.05} roughness={0.85} metalness={0.15} />
      </mesh>
      {points.map((p, i) => (
        <Pin key={p._id || i} lat={p.lat} lng={p.lng} />
      ))}
    </group>
  );
}

// Fallback globe (shows while textures load or if the CDN is unreachable).
function PlainGlobe() {
  return (
    <mesh>
      <sphereGeometry args={[R, 64, 64]} />
      <meshStandardMaterial color="#163a66" roughness={0.8} />
    </mesh>
  );
}

function Atmosphere() {
  return (
    <mesh>
      <sphereGeometry args={[R * 1.14, 64, 64]} />
      <meshBasicMaterial color="#3aa0ff" transparent opacity={0.12} side={THREE.BackSide} />
    </mesh>
  );
}

export default function Globe({ points = [] }) {
  return (
    <Canvas camera={{ position: [0, 0, 4.2], fov: 45 }} dpr={[1, 2]}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 3, 5]} intensity={1.6} color="#fff6e6" />
      <pointLight position={[-5, -2, -4]} intensity={0.5} color="#3aa0ff" />
      <Stars radius={120} depth={60} count={5000} factor={4} fade speed={0.5} />

      <Atmosphere />
      <Suspense fallback={<PlainGlobe />}>
        <Earth points={points} />
      </Suspense>

      <OrbitControls enablePan={false} enableZoom minDistance={2.4} maxDistance={8} rotateSpeed={0.5} />
    </Canvas>
  );
}
