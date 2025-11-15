import { useRef } from 'react';
import * as THREE from 'three';

interface LegoBrickProps {
  position: [number, number, number];
  size: { width: number; depth: number }; // in studs (1 stud = 0.8 units)
  color: string;
  isPreview?: boolean;
  onClick?: () => void;
}

export function LegoBrick({ position, size, color, isPreview = false, onClick }: LegoBrickProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  // Lego dimensions (in units)
  const studRadius = 0.3;
  const studHeight = 0.15;
  const baseHeight = 0.96;
  const unitSize = 0.8; // 1 stud width
  
  const width = size.width * unitSize;
  const depth = size.depth * unitSize;
  
  // Generate stud positions
  const studs: [number, number][] = [];
  for (let x = 0; x < size.width; x++) {
    for (let z = 0; z < size.depth; z++) {
      studs.push([
        (x - (size.width - 1) / 2) * unitSize,
        (z - (size.depth - 1) / 2) * unitSize
      ]);
    }
  }
  
  return (
    <group ref={groupRef} position={position} onClick={onClick}>
      {/* Main brick body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, baseHeight, depth]} />
        <meshStandardMaterial 
          color={color} 
          opacity={isPreview ? 0.5 : 1}
          transparent={isPreview}
        />
      </mesh>
      
      {/* Studs on top */}
      {studs.map((studPos, index) => (
        <mesh 
          key={index} 
          position={[studPos[0], baseHeight / 2 + studHeight / 2, studPos[1]]}
          castShadow
        >
          <cylinderGeometry args={[studRadius, studRadius, studHeight, 16]} />
          <meshStandardMaterial 
            color={color}
            opacity={isPreview ? 0.5 : 1}
            transparent={isPreview}
          />
        </mesh>
      ))}
      
      {/* Hollow bottom (visual detail) */}
      <mesh position={[0, -baseHeight / 2 + 0.05, 0]}>
        <boxGeometry args={[width - 0.1, 0.1, depth - 0.1]} />
        <meshStandardMaterial 
          color={new THREE.Color(color).multiplyScalar(0.7)}
          opacity={isPreview ? 0.5 : 1}
          transparent={isPreview}
        />
      </mesh>
    </group>
  );
}
