import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Foliage } from './components/Foliage';
import { Ornaments } from './components/Ornaments';
import { Environment } from './components/Environment';

const Loading = () => (
  <div className="absolute inset-0 flex items-center justify-center text-gold-400 font-serif">
    <span className="animate-pulse tracking-[0.3em] text-sm text-[#d4af37]">ASSEMBLING LUXURY...</span>
  </div>
);

const App = () => {
  const [isTree, setIsTree] = useState(false);

  return (
    <div className="w-full h-screen bg-[#000502] relative select-none">
      
      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-8 z-10 flex flex-col pointer-events-none mix-blend-difference">
        <h1 className="font-serif text-3xl md:text-5xl text-[#f3e5ab] tracking-widest uppercase">
          Arix <span className="italic font-light opacity-80">Signature</span>
        </h1>
        <p className="text-xs md:text-sm text-[#f3e5ab] tracking-[0.4em] mt-2 opacity-60">
          INTERACTIVE HOLIDAY COLLECTION
        </p>
      </div>

      <div className="absolute bottom-12 w-full flex justify-center z-10 pointer-events-auto">
        <button
          onClick={() => setIsTree(!isTree)}
          className={`
            group relative px-8 py-4 bg-transparent border border-[#d4af37] 
            text-[#d4af37] font-serif tracking-[0.2em] text-sm transition-all duration-700
            hover:bg-[#d4af37] hover:text-[#001a10] overflow-hidden
          `}
        >
          <span className="relative z-10 uppercase transition-transform duration-500">
            {isTree ? 'Release Form' : 'Summon Tree'}
          </span>
          {/* Button Fill Effect */}
          <div className={`absolute inset-0 bg-[#d4af37] transform origin-left transition-transform duration-500 ease-out ${isTree ? 'scale-x-100 opacity-10' : 'scale-x-0'}`} />
        </button>
      </div>

      {/* 3D Scene */}
      <Suspense fallback={<Loading />}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0, 25], fov: 45 }}
          gl={{ antialias: false, toneMappingExposure: 1.5 }}
        >
          {/* Logic Components */}
          <Foliage isTree={isTree} />
          
          {/* Gold Baubles */}
          <Ornaments isTree={isTree} type="sphere" count={150} color="#FFD700" scaleBase={0.3} />
          {/* Red Accents */}
          <Ornaments isTree={isTree} type="sphere" count={80} color="#8a0000" scaleBase={0.25} />
          {/* Gift Boxes */}
          <Ornaments isTree={isTree} type="box" count={60} color="#0b3d28" scaleBase={0.5} />
          {/* Star Topper */}
          <Ornaments isTree={isTree} type="star" count={1} color="#FFD700" scaleBase={1.2} />

          {/* Scene Setup */}
          <Environment />
          <OrbitControls 
            enablePan={false} 
            minPolarAngle={Math.PI / 2.5} 
            maxPolarAngle={Math.PI / 1.8}
            minDistance={10}
            maxDistance={40}
            autoRotate={isTree}
            autoRotateSpeed={0.5}
            dampingFactor={0.05}
          />

          {/* Post Processing for the "Dreamy/Luxury" look */}
          <EffectComposer disableNormalPass>
            <Bloom 
              luminanceThreshold={0.8} // Only very bright things glow
              mipmapBlur 
              intensity={1.2} 
              radius={0.6}
            />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
          </EffectComposer>
        </Canvas>
      </Suspense>

      {/* Decorative Border */}
      <div className="absolute inset-0 border-[1px] border-[#d4af37] opacity-20 pointer-events-none m-4 md:m-8" />
    </div>
  );
};

export default App;
