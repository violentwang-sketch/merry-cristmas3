import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getScatterPosition, getTreePosition, getRandomRotation } from '../utils/math';
import { easing } from 'maath';

interface OrnamentProps {
  isTree: boolean;
  type: 'sphere' | 'box' | 'star';
  count: number;
  color: string;
  scaleBase: number;
}

export const Ornaments: React.FC<OrnamentProps> = ({ isTree, type, count, color, scaleBase }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Pre-calculate positions for both states
  const data = useMemo(() => {
    const treePos = [];
    const scatterPos = [];
    const rotations = [];
    const scatterRotations = [];

    for (let i = 0; i < count; i++) {
      // Tree formation
      let tPos;
      if (type === 'star') {
         tPos = new THREE.Vector3(0, 7.5, 0); // Tip of tree
      } else {
         // slightly larger radius than foliage so they sit on top
         tPos = getTreePosition(i, count, 6.2, 13); 
      }
      treePos.push(tPos);

      // Scatter formation
      scatterPos.push(getScatterPosition(20));

      // Random rotations
      rotations.push(getRandomRotation());
      scatterRotations.push(getRandomRotation());
    }
    return { treePos, scatterPos, rotations, scatterRotations };
  }, [count, type]);

  useLayoutEffect(() => {
    // Initial position set to avoid flicker
    if (meshRef.current) {
        for(let i=0; i<count; i++) {
            dummy.position.copy(data.scatterPos[i]);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [dummy, count, data]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Use a ref to track animation progress outside of React state for performance
    // However, since we need to interpolate PER instance, we iterate.
    // Optimization: We use a dampening factor on a 'progress' variable 
    // but calculating per-frame matrix for 200-500 instances is cheap in JS.
    
    // We can't easily use maath.damp on the whole array, so we damp a single float
    // and use that to lerp vectors.
    const target = isTree ? 1 : 0;
    
    // We create a persistent object on the mesh user data to store current progress
    // if we wanted per-object lag, but global progress is fine for this effect.
    meshRef.current.userData.progress = THREE.MathUtils.damp(
      meshRef.current.userData.progress || 0,
      target,
      1.5, // lambda
      delta
    );

    const progress = meshRef.current.userData.progress;

    for (let i = 0; i < count; i++) {
      const tPos = data.treePos[i];
      const sPos = data.scatterPos[i];
      
      // Interpolate Position
      dummy.position.lerpVectors(sPos, tPos, progress);

      // Float effect when scattered
      if (progress < 0.9) {
          const time = state.clock.elapsedTime;
          dummy.position.y += Math.sin(time + i) * 0.02 * (1 - progress);
          dummy.position.x += Math.cos(time * 0.5 + i) * 0.02 * (1 - progress);
      }
      
      // Scale logic: 'Pop' effect when arriving at tree
      let scale = scaleBase;
      if (type === 'star') {
        scale = scaleBase * (0.5 + 0.5 * progress); // Grow star
      }
      dummy.scale.setScalar(scale);

      // Rotation
      // Simple lerp between two static rotations isn't great, let's just rotate continuously
      dummy.rotation.x = data.rotations[i].x + state.clock.elapsedTime * 0.2;
      dummy.rotation.y = data.rotations[i].y + state.clock.elapsedTime * 0.3;

      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      {type === 'sphere' && <sphereGeometry args={[1, 32, 32]} />}
      {type === 'box' && <boxGeometry args={[1, 1, 1]} />}
      {type === 'star' && <icosahedronGeometry args={[1, 0]} />}
      
      <meshStandardMaterial 
        color={color} 
        roughness={type === 'box' ? 0.3 : 0.1}
        metalness={type === 'box' ? 0.4 : 1.0}
        emissive={type === 'star' ? new THREE.Color('#ffaa00') : new THREE.Color('#000000')}
        emissiveIntensity={type === 'star' ? 2 : 0}
      />
    </instancedMesh>
  );
};
