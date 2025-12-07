import * as THREE from 'three';

// Generate a point inside a cone (Tree Shape)
export const getTreePosition = (
  idx: number, 
  total: number, 
  radiusBase: number, 
  height: number
) => {
  const y = Math.random() * height; // Random height
  const progress = y / height;
  
  // Radius decreases as we go up
  const currentRadius = (1 - progress) * radiusBase;
  
  // Distribute points effectively, slightly denser at bottom
  const theta = Math.random() * Math.PI * 2;
  // Use sqrt for uniform circle distribution, or simple random for core-density
  const r = Math.sqrt(Math.random()) * currentRadius; 

  const x = r * Math.cos(theta);
  const z = r * Math.sin(theta);
  
  return new THREE.Vector3(x, y - height / 2, z);
};

// Generate a point inside a sphere (Scattered Shape)
export const getScatterPosition = (radius: number) => {
  const x = (Math.random() - 0.5) * 2 * radius;
  const y = (Math.random() - 0.5) * 2 * radius;
  const z = (Math.random() - 0.5) * 2 * radius;
  return new THREE.Vector3(x, y, z);
};

// Generate random rotation
export const getRandomRotation = () => {
  const euler = new THREE.Euler(
    Math.random() * Math.PI * 2,
    Math.random() * Math.PI * 2,
    Math.random() * Math.PI * 2
  );
  return euler;
};
