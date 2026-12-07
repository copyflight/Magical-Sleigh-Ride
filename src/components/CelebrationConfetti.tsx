import React, { useEffect, useRef } from 'react';

interface CelebrationConfettiProps {
  burstKey: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  alpha: number;
  decay: number;
}

const FESTIVE_COLORS = [
  '#991B1B', // Holiday crimson
  '#166534', // Bavarian pine
  '#D97706', // Candlelight gold
  '#F59E0B', // Warm amber
  '#DC2626', // Ribbon red
  '#FBF9F5', // Snow ivory
];

export const CelebrationConfetti: React.FC<CelebrationConfettiProps> = ({ burstKey }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (burstKey <= 0) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const count = 88;
    const spawned: Particle[] = [];

    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? w * 0.22 : w * 0.78;
      const originY = Math.min(h * 0.34, 280);
      const angle = fromLeft
        ? -Math.PI / 3 + (Math.random() - 0.5) * 0.9
        : (-2 * Math.PI) / 3 + (Math.random() - 0.5) * 0.9;
      const speed = 5 + Math.random() * 8.5;

      spawned.push({
        x: originX + (Math.random() - 0.5) * 80,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 6 + Math.random() * 5,
        aspect: 0.45 + Math.random() * 0.4,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.2,
        color: FESTIVE_COLORS[i % FESTIVE_COLORS.length],
        alpha: 1,
        decay: 0.0055 + Math.random() * 0.0045,
      });
    }

    particlesRef.current = [...particlesRef.current, ...spawned];

    const step = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      ctx.clearRect(0, 0, vw, vh);

      const next: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16; // gentle gravity
        p.vx *= 0.988; // air drag
        p.rotation += p.rotationSpeed;
        p.alpha -= p.decay;

        if (p.alpha > 0.02 && p.y < vh + 40) {
          next.push(p);
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, (-p.size * p.aspect) / 2, p.size, p.size * p.aspect);
          ctx.restore();
        }
      }

      particlesRef.current = next;
      if (next.length > 0) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        rafRef.current = null;
      }
    };

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(step);
    }

    return () => {
      window.removeEventListener('resize', resize);
    };
  }, [burstKey]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-50"
    />
  );
};
