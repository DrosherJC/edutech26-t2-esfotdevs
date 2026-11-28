import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import brainModelUrl from '@/assets/cerebro-red.glb?url'
import type { Theme } from '@domain/entities/Theme'
import { useTheme } from '@presentation/theme/ThemeContext'

// Color por parte del modelo (nombre del material en el .glb) y por tema.
const PALETA: Record<Theme, Record<string, { color: string; emissive: string; intensity: number }>> = {
  dark: {
    Nodos: { color: '#e879f9', emissive: '#d946ef', intensity: 1.6 },
    Conexiones: { color: '#a78bfa', emissive: '#8b5cf6', intensity: 0.9 },
    Surcos: { color: '#c084fc', emissive: '#a855f7', intensity: 1.1 },
  },
  light: {
    Nodos: { color: '#a21caf', emissive: '#c026d3', intensity: 0.35 },
    Conexiones: { color: '#6d28d9', emissive: '#7c3aed', intensity: 0.25 },
    Surcos: { color: '#7e22ce', emissive: '#9333ea', intensity: 0.3 },
  },
}

interface BrainSceneProps {
  speed?: number
}

function BrainScene({ speed = 0.25 }: BrainSceneProps) {
  const groupRef = useRef<THREE.Group>(null)
  const { scene } = useGLTF(brainModelUrl)
  const theme = useTheme()

  const normalizedModel = useMemo(() => {
    const clone = scene.clone(true)
    const box = new THREE.Box3().setFromObject(clone)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    const maxAxis = Math.max(size.x, size.y, size.z)
    const targetSize = 3.35
    const scale = maxAxis > 0 ? targetSize / maxAxis : 1

    clone.scale.setScalar(scale)
    clone.position.set(-center.x * scale, -center.y * scale, -center.z * scale)

    clone.traverse((objeto) => {
      if (!(objeto instanceof THREE.Mesh) || !(objeto.material instanceof THREE.MeshStandardMaterial)) return
      const tono = PALETA[theme][objeto.material.name]
      if (!tono) return
      const material = objeto.material.clone()
      material.color.set(tono.color)
      material.emissive.set(tono.emissive)
      material.emissiveIntensity = tono.intensity
      material.toneMapped = theme === 'light'
      objeto.material = material
    })
    return clone
  }, [scene, theme])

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
  const theme = useTheme()
  const claro = theme === 'light'
  return (
    <div
      className={`brain-model ${className}`.trim()}
      style={{ width: '100%', height: 'clamp(28rem, calc(100svh - 7rem), 46rem)' }}
    >
      <Canvas
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={claro ? 1.1 : 0.5} />
        <directionalLight position={[5, 6, 5]} intensity={claro ? 1.4 : 1} color={claro ? '#ffffff' : '#f0abfc'} />
        <directionalLight position={[-5, -3, -4]} intensity={1.2} color={claro ? '#7c3aed' : '#8b5cf6'} />
        <pointLight position={[0, 3, 4]} intensity={claro ? 0.6 : 1.4} color={claro ? '#c026d3' : '#d946ef'} />
        <Suspense fallback={null}>
          <BrainScene speed={speed} />
        </Suspense>
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  )
}
