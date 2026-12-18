import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'

function Scene() {
  const group = useRef(null)
  const orbit = useRef(null)

  useFrame((state, dt) => {
    const g = group.current
    if (g) {
      g.rotation.y += dt * 0.25
      g.rotation.x += dt * 0.1
      // ease toward the pointer for a parallax feel
      g.position.x += (state.pointer.x * 0.6 - g.position.x) * 0.05
      g.position.y += (state.pointer.y * 0.4 - g.position.y) * 0.05
    }
    if (orbit.current) orbit.current.rotation.z += dt * 0.5
  })

  return (
    <>
      {/* warm key + cool-cream rim: faceted gold reads like a polished object */}
      <ambientLight intensity={0.7} color="#fff3d6" />
      <directionalLight position={[3, 4, 5]} intensity={2.6} color="#fff1cc" />
      <directionalLight position={[-4, -2, -3]} intensity={1.1} color="#f5ecd9" />
      <pointLight position={[0, 0, 4]} intensity={6} distance={10} color="#ffd98a" />

      <group ref={group}>
        <mesh>
          <icosahedronGeometry args={[1.5, 1]} />
          <meshStandardMaterial color="#c9973f" flatShading roughness={0.28} metalness={0.55} />
        </mesh>
        <mesh scale={1.22}>
          <icosahedronGeometry args={[1.5, 1]} />
          <meshBasicMaterial color="#14110b" wireframe transparent opacity={0.45} />
        </mesh>
        <mesh rotation={[Math.PI / 2.4, 0, 0]}>
          <torusGeometry args={[2.3, 0.05, 16, 120]} />
          <meshStandardMaterial color="#e0b866" roughness={0.2} metalness={0.6} />
        </mesh>
      </group>

      <group ref={orbit}>
        <mesh position={[2.9, 0, 0]}>
          <sphereGeometry args={[0.22, 24, 24]} />
          <meshStandardMaterial color="#f1d38c" roughness={0.25} metalness={0.5} />
        </mesh>
        <mesh position={[-2.6, 0.8, 0]}>
          <octahedronGeometry args={[0.28]} />
          <meshStandardMaterial color="#14110b" flatShading />
        </mesh>
      </group>
    </>
  )
}

/** `active` pauses rendering entirely while the hero is off-screen. */
export default function Hero3D({ active = true }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} camera={{ position: [0, 0, 7], fov: 45 }} dpr={[1, 1.75]} gl={{ alpha: true, antialias: true }}>
      <Scene />
    </Canvas>
  )
}
