import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import brainModelUrl from '@/assets/cerebro-red.glb?url'

interface BrainSceneProps {
  speed?: number
}

function BrainScene({ speed = 0.25 }: BrainSceneProps) {
  const groupRef = useRef<THREE.Group>(null)
  const { scene } = useGLTF(brainModelUrl)

  const normalizedModel = useMemo(() => {
    const clone = scene.clone(true)
    const box = new THREE.Box3().setFromObject(clone)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    const maxAxis = Math.max(size.x, size.y, size.z)
    const targetSize = 2.88
    const scale = maxAxis > 0 ? targetSize / maxAxis : 1

    clone.scale.setScalar(scale)
    clone.position.set(-center.x * scale, -center.y * scale, -center.z * scale)
    return clone
  }, [scene])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const t = state.clock.getElapsedTime()
    groupRef.current.rotation.y += delta * speed
    groupRef.current.rotation.x = Math.sin(t * 0.45) * 0.08
  })

  return (
    <group ref={groupRef}>
      <primitive object={normalizedModel} />
    </group>
  )
}

useGLTF.preload(brainModelUrl)

interface BrainModelProps {
  className?: string
  speed?: number
}

export default function BrainModel({ className = '', speed = 0.25 }: BrainModelProps) {
  return (
    <div
      className={className}
      style={{ width: '100%', height: 'clamp(460px, 70vh, 660px)', background: 'transparent' }}
    >
      <Canvas
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[5, 6, 5]} intensity={1.8} color="#ffffff" />
        <directionalLight position={[-5, -3, -4]} intensity={1.2} color="#c4a8f3" />
        <pointLight position={[0, 3, 4]} intensity={1.1} color="#a984f2" />
        <Suspense fallback={null}>
          <BrainScene speed={speed} />
        </Suspense>
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  )
}
