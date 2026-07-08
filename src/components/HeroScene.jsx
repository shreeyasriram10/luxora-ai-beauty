import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, OrbitControls, Sparkles } from '@react-three/drei';
import { useRef } from 'react';

function SerumBottle({ position, rotation, scale, tone }) {
  return (
    <Float speed={1.4} rotationIntensity={0.42} floatIntensity={1.6}>
      <group position={position} rotation={rotation} scale={scale}>
        <mesh>
          <cylinderGeometry args={[0.48, 0.58, 1.78, 24]} />
          <meshPhysicalMaterial
            color={tone}
            roughness={0.18}
            metalness={0.12}
            transmission={0.78}
            thickness={0.8}
            transparent
            opacity={0.86}
          />
        </mesh>
        <mesh position={[0, 1.03, 0]}>
          <cylinderGeometry args={[0.28, 0.34, 0.52, 20]} />
          <meshPhysicalMaterial color="#fff5eb" roughness={0.12} metalness={0.22} />
        </mesh>
        <mesh position={[0, -0.18, 0]}>
          <sphereGeometry args={[0.42, 24, 24]} />
          <meshPhysicalMaterial color="#ffe9ef" roughness={0.16} metalness={0.08} transmission={0.6} opacity={0.8} transparent />
        </mesh>
      </group>
    </Float>
  );
}

function CreamJar({ position, rotation, scale, tone }) {
  return (
    <Float speed={1.2} rotationIntensity={0.52} floatIntensity={1.3}>
      <group position={position} rotation={rotation} scale={scale}>
        <mesh>
          <cylinderGeometry args={[0.68, 0.72, 0.86, 28]} />
          <meshPhysicalMaterial color={tone} roughness={0.15} metalness={0.08} transmission={0.72} thickness={0.5} transparent opacity={0.9} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.72, 0.72, 0.26, 28]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.1} metalness={0.22} />
        </mesh>
      </group>
    </Float>
  );
}

function Leaf({ position, rotation, scale, tone }) {
  return (
    <Float speed={0.9} rotationIntensity={0.3} floatIntensity={1.15}>
      <mesh position={position} rotation={rotation} scale={scale}>
        <sphereGeometry args={[0.34, 24, 24]} />
        <meshPhysicalMaterial color={tone} roughness={0.24} metalness={0.05} transparent opacity={0.7} />
      </mesh>
    </Float>
  );
}

function Drop({ position, tone, scale }) {
  return (
    <Float speed={2} rotationIntensity={1.2} floatIntensity={2.2}>
      <mesh position={position} scale={scale}>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshPhysicalMaterial color={tone} roughness={0.12} metalness={0.02} transmission={0.92} thickness={0.75} transparent opacity={0.92} />
      </mesh>
    </Float>
  );
}

function Strand({ position, rotation, scale, tone }) {
  return (
    <Float speed={1.1} rotationIntensity={0.8} floatIntensity={1.1}>
      <mesh position={position} rotation={rotation} scale={scale}>
        <cylinderGeometry args={[0.03, 0.03, 2.6, 10]} />
        <meshStandardMaterial color={tone} transparent opacity={0.58} roughness={0.7} />
      </mesh>
    </Float>
  );
}

function SceneCore() {
  const group = useRef(null);

  useFrame(({ clock, mouse }) => {
    if (!group.current) return;

    group.current.rotation.y = mouse.x * 0.28;
    group.current.rotation.x = -mouse.y * 0.12;
    group.current.position.y = Math.sin(clock.elapsedTime * 0.9) * 0.05;
  });

  return (
    <group ref={group}>
      <ambientLight intensity={1.8} />
      <hemisphereLight intensity={1.5} groundColor="#d9c4ae" color="#fff5ee" />
      <directionalLight position={[4, 6, 8]} intensity={2.2} color="#fff2e8" />
      <pointLight position={[-4, 1, 4]} intensity={1.6} color="#f6dce2" />
      <pointLight position={[2, -2, 3]} intensity={1.4} color="#d9d1ff" />

      <SerumBottle position={[-1.95, 0.1, 0.8]} rotation={[0.2, -0.4, 0.05]} scale={1.1} tone="#f7ddd6" />
      <SerumBottle position={[1.55, -0.2, -0.35]} rotation={[-0.08, 0.48, -0.06]} scale={0.94} tone="#f2ece1" />
      <CreamJar position={[0.2, -1.1, 0.15]} rotation={[0.08, 0.2, 0]} scale={1.12} tone="#f7efe4" />

      <Leaf position={[-2.7, 1.45, -0.9]} rotation={[0.6, 0.2, 0.3]} scale={[1.1, 0.4, 0.75]} tone="#e3dcc7" />
      <Leaf position={[2.6, 1.05, 0.7]} rotation={[-0.4, 0.55, -0.18]} scale={[0.95, 0.35, 0.7]} tone="#ecd9c9" />
      <Leaf position={[-0.45, -1.65, -0.4]} rotation={[0.2, 0.15, 1.3]} scale={[0.85, 0.28, 0.62]} tone="#f0e3c9" />

      <Drop position={[-0.95, 1.95, 0.35]} tone="#f7d6df" scale={1.1} />
      <Drop position={[0.95, 1.7, -0.5]} tone="#ede4ff" scale={0.9} />
      <Drop position={[1.95, -0.55, 0.82]} tone="#f4e4c8" scale={0.72} />
      <Drop position={[-2.2, -0.5, 1.1]} tone="#f8efea" scale={0.82} />

      <Strand position={[-1.4, -0.15, -1.15]} rotation={[0.4, 0.2, 0.6]} scale={[1, 1.35, 1]} tone="#d8b38f" />
      <Strand position={[-0.9, 0.2, -1.5]} rotation={[-0.15, 0.4, -0.6]} scale={[1, 1.1, 1]} tone="#b98c68" />
      <Strand position={[0.35, -0.1, -1.45]} rotation={[0.08, -0.3, 0.52]} scale={[1, 1.28, 1]} tone="#e0c09f" />
      <Strand position={[0.95, 0.3, -1.3]} rotation={[0.32, -0.2, -0.75]} scale={[1, 1.08, 1]} tone="#c49e7a" />

      <mesh position={[0, -1.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.7, 64]} />
        <meshStandardMaterial color="#e8d3be" roughness={1} metalness={0} transparent opacity={0.28} />
      </mesh>

      <Sparkles count={70} scale={7} size={3} speed={0.25} color="#fff7eb" opacity={0.6} />
      <ContactShadows position={[0, -1.55, 0]} opacity={0.42} scale={9} blur={2.8} far={4.5} color="#c7a47a" />
      <Environment preset="apartment" background={false} />
      <OrbitControls enabled={false} />
    </group>
  );
}

export default function HeroScene() {
  return (
    <div className="relative h-[420px] overflow-hidden rounded-[32px] border border-white/60 bg-white/35 shadow-[0_30px_90px_rgba(91,66,34,0.16)] md:h-[620px]">
      <div className="absolute inset-0 premium-gradient opacity-70 animate-shimmer" />
      <Canvas camera={{ position: [0, 0, 7], fov: 42 }} dpr={[1, 1.75]}>
        <SceneCore />
      </Canvas>
    </div>
  );
}
