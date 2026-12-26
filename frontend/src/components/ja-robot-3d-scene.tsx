"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";

type AvatarState = "idle" | "connecting" | "listening" | "speaking" | "thinking" | "error";

function HumanoidBust({ state }: { state: AvatarState }) {
  const root = useRef<Group>(null!);
  const head = useRef<Group>(null!);
  const mouth = useRef<Mesh>(null!);
  const leftEye = useRef<Mesh>(null!);
  const rightEye = useRef<Mesh>(null!);
  const speaking = state === "speaking";
  const listening = state === "listening";
  const thinking = state === "thinking" || state === "connecting";
  const glow = state === "error" ? "#ff526b" : speaking ? "#f6c75b" : listening ? "#55d9d0" : "#63baff";

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (root.current) {
      root.current.position.y = Math.sin(t * 1.15) * 0.035;
      root.current.rotation.y = Math.sin(t * 0.32) * 0.055;
    }
    if (head.current) {
      head.current.rotation.y = Math.sin(t * 0.55) * (thinking ? 0.13 : 0.055);
      head.current.rotation.x = Math.sin(t * 0.72) * 0.025 + (thinking ? -0.045 : 0);
    }
    const pulse = speaking ? 0.12 + Math.abs(Math.sin(t * 13)) * 0.2 : 0.14;
    if (mouth.current) mouth.current.scale.y += (pulse - mouth.current.scale.y) * Math.min(1, delta * 15);
    const blink = Math.pow(Math.max(0, Math.cos(t * 0.72 + 0.7)), 42);
    const eyeScale = 1 - blink * 0.92;
    if (leftEye.current) leftEye.current.scale.y = 0.14 * eyeScale;
    if (rightEye.current) rightEye.current.scale.y = 0.14 * eyeScale;
  });

  return (
    <group ref={root}>
      <group position={[0, -0.05, 0]}>
        <mesh position={[0, -1.04, -0.02]} scale={[1.05, 0.48, 0.48]}>
          <sphereGeometry args={[1, 48, 32]} />
          <meshPhysicalMaterial color="#657b91" metalness={0.82} roughness={0.27} clearcoat={0.8} />
        </mesh>
        <mesh position={[0, -0.83, 0.18]} scale={[0.66, 0.34, 0.39]}>
          <sphereGeometry args={[1, 40, 28]} />
          <meshPhysicalMaterial color="#dce8f1" metalness={0.72} roughness={0.24} clearcoat={1} />
        </mesh>
        <mesh position={[0, -0.61, 0]} scale={[0.28, 0.43, 0.29]}>
          <cylinderGeometry args={[0.34, 0.42, 0.8, 32]} />
          <meshPhysicalMaterial color="#9eafbd" metalness={0.88} roughness={0.24} />
        </mesh>
        <mesh position={[0, -0.34, 0.03]} scale={[0.31, 0.12, 0.31]}>
          <torusGeometry args={[0.72, 0.09, 12, 48]} />
          <meshStandardMaterial color="#59cfff" emissive="#1478a8" emissiveIntensity={0.8} metalness={0.7} />
        </mesh>
        <group ref={head} position={[0, 0.48, 0]}>
          <mesh scale={[0.76, 0.9, 0.62]}>
            <sphereGeometry args={[1, 64, 48]} />
            <meshPhysicalMaterial color="#dce5ec" metalness={0.58} roughness={0.22} clearcoat={1} clearcoatRoughness={0.12} />
          </mesh>
          <mesh position={[0, -0.48, 0.17]} scale={[0.56, 0.34, 0.48]}>
            <sphereGeometry args={[1, 48, 32]} />
            <meshPhysicalMaterial color="#a9bac8" metalness={0.76} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.72, 0.06]} scale={[0.35, 0.13, 0.34]}>
            <sphereGeometry args={[1, 40, 24]} />
            <meshStandardMaterial color="#24394d" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.72, 0.36]} scale={[0.19, 0.045, 0.025]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#a9e9ff" emissive="#168ed0" emissiveIntensity={1.5} />
          </mesh>
          <mesh position={[-0.31, 0.08, 0.53]} scale={[0.22, 0.19, 0.08]}>
            <sphereGeometry args={[1, 32, 24]} />
            <meshPhysicalMaterial color="#344c62" metalness={0.72} roughness={0.2} />
          </mesh>
          <mesh position={[0.31, 0.08, 0.53]} scale={[0.22, 0.19, 0.08]}>
            <sphereGeometry args={[1, 32, 24]} />
            <meshPhysicalMaterial color="#344c62" metalness={0.72} roughness={0.2} />
          </mesh>
          <mesh ref={leftEye} position={[-0.29, 0.13, 0.575]} scale={[0.105, 0.14, 0.045]}>
            <sphereGeometry args={[1, 32, 24]} />
            <meshStandardMaterial color="#9cecff" emissive={glow} emissiveIntensity={2.4} />
          </mesh>
          <mesh ref={rightEye} position={[0.29, 0.13, 0.575]} scale={[0.105, 0.14, 0.045]}>
            <sphereGeometry args={[1, 32, 24]} />
            <meshStandardMaterial color="#9cecff" emissive={glow} emissiveIntensity={2.4} />
          </mesh>
          <mesh position={[0, -0.08, 0.59]} scale={[0.07, 0.18, 0.075]}>
            <sphereGeometry args={[1, 24, 20]} />
            <meshPhysicalMaterial color="#c8d6e0" metalness={0.68} roughness={0.24} />
          </mesh>
          <mesh ref={mouth} position={[0, -0.34, 0.575]} scale={[0.2, 0.14, 0.035]}>
            <sphereGeometry args={[1, 32, 24]} />
            <meshStandardMaterial color="#101e2b" emissive={speaking ? "#7d3147" : "#102d42"} emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, -0.49, 0.48]} scale={[0.25, 0.035, 0.035]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.7} />
          </mesh>
          <mesh position={[-0.79, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.17, 0.17, 0.17, 32]} />
            <meshPhysicalMaterial color="#70879b" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0.79, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.17, 0.17, 0.17, 32]} />
            <meshPhysicalMaterial color="#70879b" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0, 1.0, 0]} scale={[0.055, 0.2, 0.055]}>
            <cylinderGeometry args={[0.8, 1, 1, 20]} />
            <meshStandardMaterial color="#8ca7bd" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <sphereGeometry args={[0.105, 24, 20]} />
            <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={2.3} />
          </mesh>
          <mesh position={[-0.79, -0.04, 0]} scale={[0.07, 0.12, 0.07]}>
            <sphereGeometry args={[1, 24, 20]} />
            <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={1.3} />
          </mesh>
          <mesh position={[0.79, -0.04, 0]} scale={[0.07, 0.12, 0.07]}>
            <sphereGeometry args={[1, 24, 20]} />
            <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={1.3} />
          </mesh>
          <mesh position={[0, 0.98, 0.06]} scale={[0.23, 0.075, 0.035]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#152b3c" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.98, 0.1]} scale={[0.13, 0.025, 0.02]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#9be8ff" emissive="#168ed0" emissiveIntensity={1.2} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function JaRobot3DScene({ state }: { state: AvatarState }) {
  return (
    <Canvas
      camera={{ position: [0, 0.05, 5.2], fov: 38 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      fallback={<div className="ja-avatar-fallback">3D view is unavailable in this browser.</div>}
    >
      <ambientLight intensity={1.15} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#e7f5ff" />
      <pointLight position={[-3, 1, 3]} intensity={22} distance={8} color="#38aaff" />
      <pointLight position={[2, -1, 2]} intensity={12} distance={6} color="#e3b86c" />
      <HumanoidBust state={state} />
    </Canvas>
  );
}
