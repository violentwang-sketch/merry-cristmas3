import React from 'react';
import { Environment as DreiEnvironment, ContactShadows, Stars } from '@react-three/drei';

export const Environment: React.FC = () => {
  return (
    <>
      <DreiEnvironment preset="city" />
      
      {/* Cinematic Lighting */}
      <ambientLight intensity={0.2} color="#001a10" />
      
      {/* Main Key Light (Warm Gold) */}
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.3} 
        penumbra={1} 
        intensity={200} 
        color="#ffecd1" 
        castShadow 
        shadow-bias={-0.0001}
      />

      {/* Rim Light (Cool Blue/Green for contrast) */}
      <pointLight position={[-10, 5, -10]} intensity={50} color="#00ff88" />

      {/* Bottom up fill */}
      <pointLight position={[0, -5, 5]} intensity={20} color="#e6bf00" />

      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      {/* Floor Shadows */}
      <ContactShadows 
        opacity={0.7} 
        scale={40} 
        blur={2} 
        far={10} 
        resolution={256} 
        color="#000000" 
      />
    </>
  );
};
