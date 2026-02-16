import { Point3D } from '../types';
import * as THREE from 'three';

// Generate points on a 3D Heart surface
export const generateHeartPoints = (count: number, scale: number = 1): Point3D[] => {
  const points: Point3D[] = [];
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    // Distribute more points towards the surface
    const r = Math.pow(Math.random(), 0.3); 
    
    // Heart curve in 2D
    const xBase = 16 * Math.pow(Math.sin(theta), 3);
    const yBase = 13 * Math.cos(theta) - 5 * Math.cos(2 * theta) - 2 * Math.cos(3 * theta) - Math.cos(4 * theta);
    
    // Add volume (Z-axis)
    const zThickness = 4 * Math.random() * Math.sin(theta) * r;
    const z = (Math.random() - 0.5) * 6 * (1 - Math.abs(theta - Math.PI) / Math.PI); 

    // Normalize and scale
    points.push([
      xBase * scale * 0.5 * r,
      yBase * scale * 0.5 * r,
      z * scale * 0.5
    ]);
  }
  return points;
};

// Generate points by sampling text from a canvas
export const generateTextPoints = (text: string, count: number, scale: number = 1): Point3D[] => {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return [];

    const width = 800;
    const height = 400;
    canvas.width = width;
    canvas.height = height;

    // Draw text
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height); // Fill white (background)
    ctx.fillStyle = '#000000'; // Draw black text
    // Use a robust font stack
    ctx.font = '900 160px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Microsoft YaHei", "SimHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, height / 2);

    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const validPixels: [number, number][] = [];

    // Scan for black pixels (text)
    // data is rgba. Black is 0,0,0. White is 255,255,255.
    // We look for pixels that are NOT white.
    for (let y = 0; y < height; y += 4) {
      for (let x = 0; x < width; x += 4) {
        const index = (y * width + x) * 4;
        const r = data[index];
        const g = data[index + 1];
        const b = data[index + 2];
        
        // If pixel is dark enough (threshold 128)
        if (r < 128 && g < 128 && b < 128) {
          validPixels.push([x, y]);
        }
      }
    }

    if (validPixels.length === 0) {
      console.warn("No valid pixels found for text generation");
      return [];
    }

    const points: Point3D[] = [];
    for (let i = 0; i < count; i++) {
      const randomPixel = validPixels[Math.floor(Math.random() * validPixels.length)];
      // Map to 3D space centered at 0,0
      const x = (randomPixel[0] - width / 2) * 0.05 * scale;
      const y = -(randomPixel[1] - height / 2) * 0.05 * scale; // Invert Y for 3D
      const z = (Math.random() - 0.5) * 1; 
      points.push([x, y, z]);
    }

    return points;
  } catch (e) {
    console.error("Error generating text points:", e);
    return [];
  }
};
