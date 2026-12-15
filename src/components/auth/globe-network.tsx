"use client";

import { useEffect, useRef } from "react";

interface Node {
  lat: number;
  lon: number;
}

interface Connection {
  from: number;
  to: number;
}

const NODES: Node[] = [
  { lat: 37.77, lon: -122.42 }, // San Francisco
  { lat: 40.71, lon: -74.01 }, // New York
  { lat: 51.51, lon: -0.13 }, // London
  { lat: 52.52, lon: 13.40 }, // Berlin
  { lat: 35.68, lon: 139.77 }, // Tokyo
  { lat: -33.87, lon: 151.21 }, // Sydney
  { lat: 1.35, lon: 103.82 }, // Singapore
  { lat: 55.76, lon: 37.62 }, // Moscow
  { lat: -23.55, lon: -46.63 }, // São Paulo
  { lat: 28.61, lon: 77.21 }, // New Delhi
];

const CONNECTIONS: Connection[] = [
  { from: 0, to: 1 },
  { from: 1, to: 2 },
  { from: 2, to: 4 },
  { from: 4, to: 6 },
  { from: 6, to: 8 },
  { from: 8, to: 0 },
];

function latLonToXYZ(lat: number, lon: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return { x, y, z };
}

export function GlobeNetwork({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let rotation = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || canvas.parentElement?.clientWidth || window.innerWidth;
      height = rect.height || canvas.parentElement?.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawGlobe = (radius: number, cx: number, cy: number) => {
      // Globe gradient
      const gradient = ctx.createRadialGradient(
        cx - radius * 0.3,
        cy - radius * 0.3,
        0,
        cx,
        cy,
        radius
      );
      gradient.addColorStop(0, "rgba(88, 166, 255, 0.12)");
      gradient.addColorStop(0.6, "rgba(88, 166, 255, 0.05)");
      gradient.addColorStop(1, "rgba(88, 166, 255, 0.01)");

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Globe outline
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(88, 166, 255, 0.2)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Single equator line
      ctx.strokeStyle = "rgba(88, 166, 255, 0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius, radius * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Few meridian lines (only 3)
      ctx.strokeStyle = "rgba(88, 166, 255, 0.08)";
      ctx.lineWidth = 0.8;
      for (let i = -1; i <= 1; i++) {
        const offsetX = i * radius * 0.5;
        ctx.beginPath();
        ctx.ellipse(cx + offsetX, cy, radius * 0.4, radius, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const drawConnection = (
      conn: Connection,
      cx: number,
      cy: number,
      radius: number
    ) => {
      const fromNode = NODES[conn.from];
      const toNode = NODES[conn.to];

      const fromRotatedLon = (fromNode.lon + rotation * 30) % 360;
      const toRotatedLon = (toNode.lon + rotation * 30) % 360;

      const fromFront =
        Math.abs(fromRotatedLon - 180) < 90 || Math.abs(fromRotatedLon - 180) > 270;
      const toFront =
        Math.abs(toRotatedLon - 180) < 90 || Math.abs(toRotatedLon - 180) > 270;

      if (!fromFront || !toFront) return;

      const fromPos = latLonToXYZ(fromNode.lat, fromRotatedLon, radius);
      const toPos = latLonToXYZ(toNode.lat, toRotatedLon, radius);

      const fromX = cx + fromPos.x;
      const fromY = cy + fromPos.y;
      const toX = cx + toPos.x;
      const toY = cy + toPos.y;

      // Connection line
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.strokeStyle = "rgba(88, 166, 255, 0.25)";
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.35;

      rotation += 0.001;

      drawGlobe(radius, cx, cy);

      // Draw connections
      for (const conn of CONNECTIONS) {
        drawConnection(conn, cx, cy, radius);
      }

      raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);

    const onResize = () => {
      resize();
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
