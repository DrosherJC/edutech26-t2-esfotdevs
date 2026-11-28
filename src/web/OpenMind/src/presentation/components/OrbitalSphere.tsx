'use client'; // Necesario si usas Next.js App Router

import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

interface TextSphereProps {
  text?: string;
  rows?: number;
  speed?: number;
  frontColor?: string;
  backOpacity?: number;
  radius?: number;
}

function TextSphere({
  text = 'IDEAS IN ORBIT  •  ',
  rows = 13,
  speed = 0.0005,
  frontColor = '#ffffff',
  backOpacity = 0.18,
  radius = 3.5,
}: TextSphereProps) {
  const groupRef = useRef<THREE.Group>(null);
  const backMaterialRef = useRef<THREE.MeshBasicMaterial>(null);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 2048;
    canvas.height = 1024;

    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = frontColor;
      ctx.font = 'bold 42px Arial, Helvetica, sans-serif';
      ctx.textBaseline = 'middle';

      const rowHeight = canvas.height / rows;

      for (let i = 0; i < rows; i++) {
        // Evita los polos para que el texto no se deforme
        if (i === 0 || i === rows - 1) continue;

        const y = i * rowHeight + rowHeight / 2;
        let x = i % 2 === 0 ? 0 : -150;

        while (x < canvas.width + 400) {
          ctx.fillText(text, x, y);
          x += ctx.measureText(text).width;
        }
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 16;
    return tex;
  }, [text, rows, frontColor]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // Desplaza las frases alrededor de la esfera
    if (backMaterialRef.current?.map) {
      backMaterialRef.current.map.offset.x -= speed;
    }

    // Oscila el ángulo de inclinación suavemente
    if (groupRef.current) {
      groupRef.current.rotation.z = 0.22 + Math.sin(t * 0.7) * 0.15;
      groupRef.current.rotation.x = 0.18 + Math.cos(t * 0.5) * 0.12;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Cara trasera (tenue) */}
      <mesh>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshBasicMaterial
          ref={backMaterialRef}
          map={texture}
          transparent
          opacity={backOpacity}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Cara delantera (nítida) */}
      <mesh>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshBasicMaterial
          map={texture}
          transparent
          opacity={1}
          side={THREE.FrontSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

interface OrbitalSphereProps extends TextSphereProps {
  className?: string;
}

export default function OrbitalSphere({
  className = '',
  ...props
}: OrbitalSphereProps) {
  return (
    <div
      className={className}
      style={{ width: '100%', height: '100vh', background: '#000' }}
    >
      <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
        <TextSphere {...props} />
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  );
}
