import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getScatterPosition, getTreePosition } from '../utils/math';
import { easing } from 'maath';

// Custom Shader for the needles
// It interpolates between two position attributes based on uProgress
const FoliageMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uColorHigh: { value: new THREE.Color('#4fd988') }, // Light Emerald
    uColorLow: { value: new THREE.Color('#002b15') }, // Deep Forest
    uColorGold: { value: new THREE.Color('#ffd700') }, // Gold tips
  },
  vertexShader: `
    uniform float uTime;
    uniform float uProgress;
    attribute vec3 aPositionScatter;
    attribute vec3 aPositionTree;
    attribute float aRandom;
    
    varying vec2 vUv;
    varying float vRandom;
    varying float vDepth;

    // Cubic bezier for smooth scatter->tree transition with a bit of "pop"
    float ease(float t) {
      return t * t * (3.0 - 2.0 * t);
    }

    void main() {
      vUv = uv;
      vRandom = aRandom;

      // Add some noise to the movement
      float noise = sin(uTime * 2.0 + aRandom * 10.0) * 0.1;
      
      // Interpolate positions
      vec3 pos = mix(aPositionScatter, aPositionTree, ease(uProgress));
      
      // Add a "breathing" effect when in tree mode
      if (uProgress > 0.8) {
        pos.x += sin(uTime + pos.y) * 0.05;
        pos.z += cos(uTime + pos.y) * 0.05;
      }

      // Add a floating effect when scattered
      if (uProgress < 0.2) {
         pos.y += sin(uTime + aRandom * 100.0) * 0.5;
         pos.x += cos(uTime * 0.5 + aRandom * 50.0) * 0.2;
      }

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      
      // Size attenuation
      gl_PointSize = (60.0 * aRandom + 20.0) * (1.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
      
      vDepth = -mvPosition.z;
    }
  `,
  fragmentShader: `
    uniform vec3 uColorHigh;
    uniform vec3 uColorLow;
    uniform vec3 uColorGold;
    
    varying float vRandom;
    
    void main() {
      // Circular particle
      vec2 center = gl_PointCoord - 0.5;
      float dist = length(center);
      if (dist > 0.5) discard;

      // Gradient from center to edge
      vec3 baseColor = mix(uColorLow, uColorHigh, vRandom);
      
      // Add a gold rim
      float rim = smoothstep(0.4, 0.5, dist);
      vec3 finalColor = mix(baseColor, uColorGold, rim * 0.5);
      
      // Sparkle
      float sparkle = step(0.98, vRandom);
      finalColor += uColorGold * sparkle;

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};

interface FoliageProps {
  isTree: boolean;
}

export const Foliage: React.FC<FoliageProps> = ({ isTree }) => {
  const count = 15000;
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  // Generate data once
  const { positionsScatter, positionsTree, randoms } = useMemo(() => {
    const pScatter = new Float32Array(count * 3);
    const pTree = new Float32Array(count * 3);
    const rnd = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Scatter
      const sPos = getScatterPosition(25);
      pScatter[i * 3] = sPos.x;
      pScatter[i * 3 + 1] = sPos.y;
      pScatter[i * 3 + 2] = sPos.z;

      // Tree
      const tPos = getTreePosition(i, count, 6, 14);
      pTree[i * 3] = tPos.x;
      pTree[i * 3 + 1] = tPos.y;
      pTree[i * 3 + 2] = tPos.z;

      rnd[i] = Math.random();
    }

    return {
      positionsScatter: new THREE.BufferAttribute(pScatter, 3),
      positionsTree: new THREE.BufferAttribute(pTree, 3),
      randoms: new THREE.BufferAttribute(rnd, 1)
    };
  }, []);

  useFrame((state, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      // Smoothly interpolate uProgress uniform
      easing.damp(
        shaderRef.current.uniforms.uProgress,
        'value',
        isTree ? 1 : 0,
        1.5, // Smooth time
        delta
      );
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positionsTree.array} itemSize={3} />
        <bufferAttribute attach="attributes-aPositionScatter" {...positionsScatter} />
        <bufferAttribute attach="attributes-aPositionTree" {...positionsTree} />
        <bufferAttribute attach="attributes-aRandom" {...randoms} />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        args={[FoliageMaterial]}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
