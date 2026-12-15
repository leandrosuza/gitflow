"use client";

import { useEffect, useRef } from "react";

interface TrailPoint {
  x: number;
  y: number;
}

interface Star {
  angle: number; // direction from center
  z: number; // depth: 1 = at center, →0 = far edge
  speed: number;
  tint: number; // 0 = white, 1 = blue
  trail: TrailPoint[];
}

const STAR_COUNT = 220;
const TRAIL_LENGTH = 14;

// GitHub palette endpoints: fg.default → ansi.blue
const WHITE = { r: 240, g: 246, b: 252 };
const BLUE = { r: 88, g: 166, b: 255 };

function starColor(tint: number, alpha: number) {
  const r = Math.round(WHITE.r + (BLUE.r - WHITE.r) * tint);
  const g = Math.round(WHITE.g + (BLUE.g - WHITE.g) * tint);
  const b = Math.round(WHITE.b + (BLUE.b - WHITE.b) * tint);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function Starfield({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let lastTime = 0;
    const stars: Star[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || canvas.parentElement?.clientWidth || window.innerWidth;
      height = rect.height || canvas.parentElement?.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const randomStar = (z = Math.random()): Star => ({
      angle: Math.random() * Math.PI * 2,
      z,
      speed: Math.random() * 0.9 + 0.35,
      tint: Math.pow(Math.random(), 1.6), // bias toward white
      trail: [],
    });

    const initStars = () => {
      stars.length = 0;
      for (let i = 0; i < STAR_COUNT; i++) stars.push(randomStar());
    };

    const project = (star: Star) => {
      const cx = width / 2;
      const cy = height / 2;
      // Perspective: z=1 → center, z→0 → beyond edges. Streaks accelerate outward.
      const t = 1 / Math.max(star.z, 0.02) - 1;
      const scale = Math.min(width, height) * 0.55;
      return {
        x: cx + Math.cos(star.angle) * t * scale,
        y: cy + Math.sin(star.angle) * t * scale,
      };
    };

    const draw = (time: number) => {
      const dt = lastTime ? Math.min(time - lastTime, 50) / 16.7 : 1;
      lastTime = time;

      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        star.z -= 0.0016 * star.speed * dt;
        if (star.z <= 0.06) {
          Object.assign(star, randomStar(0.9 + Math.random() * 0.1));
          continue;
        }

        const pos = project(star);
        star.trail.unshift(pos);
        if (star.trail.length > TRAIL_LENGTH) star.trail.pop();

        const margin = 60;
        const offscreen =
          pos.x < -margin ||
          pos.x > width + margin ||
          pos.y < -margin ||
          pos.y > height + margin;
        if (offscreen) continue;

        const depth = 1 - star.z; // 0 far → ~1 near
        const trail = star.trail;

        // Draw trail as tapered streak: oldest → newest, fading out
        for (let i = trail.length - 1; i > 0; i--) {
          const head = trail[i - 1];
          const tail = trail[i];
          const t = 1 - i / trail.length; // 0 at tail → 1 at head
          const alpha = (0.05 + depth * 0.6) * t;
          if (alpha < 0.01) continue;

          ctx.beginPath();
          ctx.moveTo(tail.x, tail.y);
          ctx.lineTo(head.x, head.y);
          ctx.strokeStyle = starColor(star.tint, alpha);
          ctx.lineWidth = (0.3 + depth * 0.8) * t;
          ctx.stroke();
        }

        // Bright head dot
        ctx.beginPath();
        ctx.fillStyle = starColor(star.tint, Math.min(0.15 + depth * 0.85, 1));
        ctx.arc(pos.x, pos.y, 0.6 + depth * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    resize();
    initStars();
    raf = requestAnimationFrame(draw);

    const onResize = () => {
      resize();
      initStars();
    };
    window.addEventListener("resize", onResize);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            const rect = canvas.getBoundingClientRect();
            if (
              rect.width > 0 &&
              rect.height > 0 &&
              (Math.abs(rect.width - width) > 2 || Math.abs(rect.height - height) > 2)
            ) {
              resize();
              initStars();
            }
          })
        : null;
    observer?.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden
    />
  );
}
