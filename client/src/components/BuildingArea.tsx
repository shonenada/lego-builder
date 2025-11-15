import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { LegoBrick } from './LegoBrick';
import { useLego } from '@/lib/stores/useLego';

export function BuildingArea() {
  const { camera, raycaster, pointer, size } = useThree();
  const planeRef = useRef<THREE.Mesh>(null);
  const { 
    placedBricks, 
    selectedSize, 
    selectedColor, 
    previewPosition,
    setPreviewPosition,
    addBrick,
    canPlaceBrick
  } = useLego();
  
  // Snap position to grid
  const snapToGrid = (position: THREE.Vector3, height: number = 0): [number, number, number] => {
    const gridSize = 0.8; // 1 stud = 0.8 units
    const snappedX = Math.round(position.x / gridSize) * gridSize;
    const snappedZ = Math.round(position.z / gridSize) * gridSize;
    return [snappedX, height, snappedZ];
  };
  
  // Handle mouse move for preview - always runs
  useFrame(() => {
    if (!planeRef.current) {
      return;
    }
    
    // Update raycaster from camera and pointer position
    raycaster.setFromCamera(pointer, camera);
    
    // Check intersection with the ground plane
    const intersects = raycaster.intersectObject(planeRef.current);
    
    if (intersects.length > 0) {
      const point = intersects[0].point;
      
      // Check if point is within building area bounds
      const buildingAreaSize = 25; // Half of the 50x50 plane
      if (Math.abs(point.x) > buildingAreaSize || Math.abs(point.z) > buildingAreaSize) {
        setPreviewPosition(null);
        return;
      }
      
      // Check if there are bricks below the mouse position
      let targetHeight = 0.48; // Half of brick height, starting from ground
      
      // Find the highest brick at this position
      for (const brick of placedBricks) {
        const unitSize = 0.8;
        const brickMinX = brick.position[0] - (brick.size.width * unitSize) / 2;
        const brickMaxX = brick.position[0] + (brick.size.width * unitSize) / 2;
        const brickMinZ = brick.position[2] - (brick.size.depth * unitSize) / 2;
        const brickMaxZ = brick.position[2] + (brick.size.depth * unitSize) / 2;
        
        // Check if mouse is over this brick
        if (point.x >= brickMinX && point.x <= brickMaxX &&
            point.z >= brickMinZ && point.z <= brickMaxZ) {
          const brickTop = brick.position[1] + 0.48; // Top of this brick
          if (brickTop >= targetHeight) {
            targetHeight = brickTop + 0.48; // Place on top
          }
        }
      }
      
      const snappedPos = snapToGrid(point, targetHeight);
      
      // Only show preview if placement is valid
      if (canPlaceBrick(snappedPos, selectedSize)) {
        setPreviewPosition(snappedPos);
      } else {
        setPreviewPosition(null);
      }
    } else {
      setPreviewPosition(null);
    }
  });
  
  // Handle click to place brick
  const handleClick = () => {
    if (previewPosition && canPlaceBrick(previewPosition, selectedSize)) {
      const newBrick = {
        id: `brick-${Date.now()}-${Math.random()}`,
        position: previewPosition,
        size: selectedSize,
        color: selectedColor
      };
      
      addBrick(newBrick);
      console.log('Brick placed:', newBrick);
    }
  };
  
  return (
    <>
      {/* Building ground plane */}
      <mesh
        ref={planeRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        onClick={handleClick}
        receiveShadow
      >
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial 
          color="#4a4a4a" 
          opacity={0.3}
          transparent
        />
      </mesh>
      
      {/* Grid helper */}
      <gridHelper args={[50, 62, '#666666', '#444444']} position={[0, 0.01, 0]} />
      
      {/* Placed bricks */}
      {placedBricks.map((brick) => (
        <LegoBrick
          key={brick.id}
          position={brick.position}
          size={brick.size}
          color={brick.color}
        />
      ))}
      
      {/* Preview brick */}
      {previewPosition && (
        <LegoBrick
          position={previewPosition}
          size={selectedSize}
          color={selectedColor}
          isPreview
        />
      )}
    </>
  );
}
