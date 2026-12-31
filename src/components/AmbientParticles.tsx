import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface DustParticle {
  x: number;
  y: number;
  z: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  hue: 'gold' | 'champagne' | 'white';
}

const COLOR_MAP: Record<DustParticle['hue'], string> = {
  gold: '212, 175, 55',
  champagne: '245, 230, 190',
  white: '255, 255, 255',
};

export function AmbientParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let scrollY = window.scrollY;

    const isMobile = () => window.innerWidth < 768;

    const createParticle = (randomY = true): DustParticle => {
      const z = 0.25 + Math.random() * 0.95;
      const roll = Math.random();
      const hue: DustParticle['hue'] = roll < 0.56 ? 'gold' : roll < 0.88 ? 'champagne' : 'white';
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + Math.random() * 40,
        z,
        radius: (0.45 + Math.random() * 1.45) * z,
        vx: (Math.random() - 0.5) * 0.16 * z,
        vy: -(0.12 + Math.random() * 0.28) * z,
        alpha: 0.18 + Math.random() * 0.58,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.008 + Math.random() * 0.02,
        hue,
      };
    };

    let particles: DustParticle[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = isMobile() ? 95 : 220;
      if (particles.length < targetCount) {
        while (particles.length < targetCount) particles.push(createParticle(true));
      } else if (particles.length > targetCount) {
        particles = particles.slice(0, targetCount);
      }
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${COLOR_MAP[p.hue]}, ${p.alpha * 0.65})`;
        ctx.fill();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      targetPointerX = (e.clientX / width - 0.5) * 28;
      targetPointerY = (e.clientY / height - 0.5) * 20;
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    if (reducedMotion) {
      drawStatic();
      return () => {
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('scroll', onScroll);
      };
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      pointerX += (targetPointerX - pointerX) * 0.04;
      pointerY += (targetPointerY - pointerY) * 0.04;

      const scrollOffset = scrollY * 0.14;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.twinklePhase += p.twinkleSpeed;

        if (p.y < -20) {
          particles[i] = createParticle(false);
          continue;
        }
        if (p.x < -20) p.x = width + 18;
        if (p.x > width + 20) p.x = -18;

        const twinkle = 0.55 + Math.sin(p.twinklePhase) * 0.45;
        const px = p.x + pointerX * p.z;
        const rawY = p.y + pointerY * p.z - scrollOffset * p.z;
        const wrappedY = ((rawY % (height + 40)) + (height + 40)) % (height + 40) - 20;
        const finalAlpha = Math.min(0.95, p.alpha * twinkle);

        ctx.beginPath();
        ctx.arc(px, wrappedY, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${COLOR_MAP[p.hue]}, ${finalAlpha})`;
        ctx.fill();

        if (p.radius > 1.35 && twinkle > 0.72) {
          ctx.beginPath();
          ctx.arc(px, wrappedY, p.radius * 3.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${COLOR_MAP[p.hue]}, ${finalAlpha * 0.12})`;
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full opacity-90"
    />
  );
}
