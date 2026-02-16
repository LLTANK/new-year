import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generateHeartPoints, generateTextPoints } from '../utils/pointGenerators';
import { AppMode } from '../types';

interface ParticleSystemProps {
  mode: AppMode;
}

const COUNT = 3000;

export const ParticleSystem: React.FC<ParticleSystemProps> = ({ mode }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Compute target positions for both states
  const heartPositions = useMemo(() => generateHeartPoints(COUNT, 1.3), []);
  const textPositions = useMemo(() => {
    const points = generateTextPoints("新年快乐", COUNT, 1.5);
    // Fallback if text generation fails (e.g. font loading issues)
    if (points.length === 0) {
      return generateHeartPoints(COUNT, 1.3); // Fallback to heart shape
    }
    return points;
  }, []);
  
  // Current particle state (position, velocity, color)
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < COUNT; i++) {
      temp.push({
        x: (Math.random() - 0.5) * 50,
        y: (Math.random() - 0.5) * 50,
        z: (Math.random() - 0.5) * 50,
        color: new THREE.Color(),
      });
    }
    return temp;
  }, []);

  // Buffer attributes
  const positions = useMemo(() => new Float32Array(COUNT * 3), []);
  const colors = useMemo(() => new Float32Array(COUNT * 3), []);

  // Initialize buffers
  useEffect(() => {
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = particles[i].x;
      positions[i * 3 + 1] = particles[i].y;
      positions[i * 3 + 2] = particles[i].z;
      
      // Initial color (Reddish for heart)
      const c = new THREE.Color(0xff0055);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
  }, [particles, positions, colors]);

  useFrame((state) => {
    if (!pointsRef.current) return;

    const time = state.clock.getElapsedTime();
    const positionsAttr = pointsRef.current.geometry.attributes.position;
    const colorsAttr = pointsRef.current.geometry.attributes.color;

    // Determine target based on mode
    const targetSource = mode === AppMode.HEART ? heartPositions : textPositions;
    const targetColorHex = mode === AppMode.HEART ? 0xff0055 : 0xffaa00; // Red vs Gold
    const targetColor = new THREE.Color(targetColorHex);

    // Safety check
    if (targetSource.length === 0) return;

    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      const iz = i * 3 + 2;

      // Current pos
      let cx = positions[ix];
      let cy = positions[iy];
      let cz = positions[iz];

      // Target pos (handle case where text might have fewer points, loop around)
      const targetIndex = i % targetSource.length;
      const targetPoint = targetSource[targetIndex];
      
      // Fallback if point is undefined
      const [tx, ty, tz] = targetPoint || [0, 0, 0];

      // Add some noise/movement
      const noise = Math.sin(time * 2 + i) * 0.02;
      
      // Lerp Position
      // Speed varies slightly per particle for organic feel
      const speed = 0.08 + (i % 50) * 0.001; 
      
      cx += (tx - cx) * speed + noise;
      cy += (ty - cy) * speed + noise;
      cz += (tz - cz) * speed + noise;

      positions[ix] = cx;
      positions[iy] = cy;
      positions[iz] = cz;

      // Lerp Color
      let r = colors[ix];
      let g = colors[iy];
      let b = colors[iz];
      
      r += (targetColor.r - r) * 0.05;
      g += (targetColor.g - g) * 0.05;
      b += (targetColor.b - b) * 0.05;

      colors[ix] = r;
      colors[iy] = g;
      colors[iz] = b;
    }

    positionsAttr.needsUpdate = true;
    colorsAttr.needsUpdate = true;
    
    // Slight rotation of the whole system for 3D effect
    pointsRef.current.rotation.y = Math.sin(time * 0.1) * 0.2;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};