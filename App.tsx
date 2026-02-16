import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { ParticleSystem } from './components/ParticleSystem';
import { Fireworks } from './components/Fireworks';
import { AppMode } from './types';

function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.HEART);

  const toggleMode = () => {
    setMode((prev) => (prev === AppMode.HEART ? AppMode.TEXT : AppMode.HEART));
  };

  return (
    <div className="relative w-full h-full bg-black">
      {/* Background Fireworks Overlay */}
      <Fireworks />

      {/* 3D Scene */}
      <div className="absolute inset-0 z-10">
        <Canvas camera={{ position: [0, 0, 30], fov: 60 }}>
          <color attach="background" args={['#050505']} />
          <Suspense fallback={null}>
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />
            
            <ParticleSystem mode={mode} />
            
            <OrbitControls 
              enableZoom={false} 
              autoRotate 
              autoRotateSpeed={0.5} 
              enablePan={false}
              maxPolarAngle={Math.PI / 1.5}
              minPolarAngle={Math.PI / 3}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* UI Overlay */}
      <div className="absolute bottom-10 left-0 right-0 z-20 flex flex-col items-center pointer-events-none">
        <button
          onClick={toggleMode}
          className="pointer-events-auto px-8 py-3 bg-gradient-to-r from-red-600 to-yellow-500 hover:from-red-500 hover:to-yellow-400 text-white font-bold rounded-full shadow-lg transform transition hover:scale-105 active:scale-95 text-lg tracking-wider"
        >
          {mode === AppMode.HEART ? '发送新年祝福' : '重置爱心'}
        </button>
        <p className="mt-4 text-white/50 text-sm">
          点击按钮变换
        </p>
      </div>
      
      {/* Title/Header - Sticky Top Left */}
      <div className="absolute top-0 left-0 z-20 p-6 pointer-events-none">
        <div>
           <h1 className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-500 to-red-500 font-bold text-3xl md:text-5xl tracking-tight drop-shadow-sm">
            2026
          </h1>
          <p className="text-red-400 text-sm font-medium tracking-widest mt-1 uppercase">新年庆典</p>
        </div>
      </div>

      {/* Top Center Greeting - Responsive positioning */}
      <div className="absolute top-0 left-0 right-0 z-20 pt-24 md:pt-10 pointer-events-none flex justify-center">
        <h2 className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-orange-400 to-yellow-300 font-black text-xl md:text-4xl tracking-widest animate-glow text-center px-4 drop-shadow-lg leading-relaxed">
          祝福锦城EVA集训队全体
        </h2>
      </div>
    </div>
  );
}

export default App;