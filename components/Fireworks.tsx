import React, { useEffect, useRef } from 'react';
import { Firework, FireworkParticle } from '../types';

export const Fireworks: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener('resize', resize);
    resize();

    const fireworks: Firework[] = [];
    const colors = ['#ff0044', '#ffcc00', '#00ffcc', '#ff00ff', '#4400ff'];

    const createFirework = () => {
      const x = Math.random() * width;
      const targetY = 100 + Math.random() * (height / 3); // Explode in upper half
      const color = colors[Math.floor(Math.random() * colors.length)];
      
      fireworks.push({
        x,
        y: height,
        targetY,
        color,
        particles: [],
        exploded: false,
        dead: false,
        vy: -10 - Math.random() * 5, // Upward velocity
      });
    };

    const explode = (fw: Firework) => {
      const particleCount = 50 + Math.random() * 50;
      for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount;
        const speed = Math.random() * 5 + 2;
        fw.particles.push({
          x: fw.x,
          y: fw.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: fw.color,
          decay: 0.015 + Math.random() * 0.01,
        });
      }
    };

    const update = () => {
      // Clear with trail effect
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      // Randomly spawn fireworks
      if (Math.random() < 0.03) {
        createFirework();
      }

      for (let i = fireworks.length - 1; i >= 0; i--) {
        const fw = fireworks[i];

        if (!fw.exploded) {
          fw.y += fw.vy;
          fw.vy += 0.15; // Gravity
          
          // Draw rocket
          ctx.beginPath();
          ctx.arc(fw.x, fw.y, 2, 0, Math.PI * 2);
          ctx.fillStyle = fw.color;
          ctx.fill();

          if (fw.vy >= 0 || fw.y <= fw.targetY) {
            fw.exploded = true;
            explode(fw);
          }
        } else {
          for (let j = fw.particles.length - 1; j >= 0; j--) {
            const p = fw.particles[j];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.05; // Gravity
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
              fw.particles.splice(j, 1);
              continue;
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha;
            ctx.fill();
            ctx.globalAlpha = 1;
          }

          if (fw.particles.length === 0) {
            fw.dead = true;
          }
        }

        if (fw.dead) {
          fireworks.splice(i, 1);
        }
      }

      requestAnimationFrame(update);
    };

    const animationId = requestAnimationFrame(update);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-0"
    />
  );
};
