"use client";

import { useEffect, useRef } from "react";

// Dala's signature gesture: an animated field of tiny colored triangles —
// knowledge as a drifting constellation. Near particles link with hairline
// edges, echoing the context graph itself.
const COLORS = ["#8052ff", "#ffb829", "#15846e", "#ec4899", "#0ea5e9", "#9d79ff"];
const COUNT = 130;
const LINK_DIST = 110;

interface P {
  x: number; y: number; vx: number; vy: number;
  size: number; color: string; spin: number; angle: number;
}

export function Constellation({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let particles: P[] = [];

    function resize() {
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      if (!canvas) return;
      const w = canvas.offsetWidth, h = canvas.offsetHeight;
      particles = Array.from({ length: COUNT }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        size: 2 + Math.random() * 3.5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        spin: (Math.random() - 0.5) * 0.01,
        angle: Math.random() * Math.PI * 2,
      }));
    }

    function triangle(p: P) {
      ctx!.save();
      ctx!.translate(p.x, p.y);
      ctx!.rotate(p.angle);
      ctx!.beginPath();
      ctx!.moveTo(0, -p.size);
      ctx!.lineTo(p.size * 0.87, p.size * 0.5);
      ctx!.lineTo(-p.size * 0.87, p.size * 0.5);
      ctx!.closePath();
      ctx!.strokeStyle = p.color;
      ctx!.lineWidth = 1.2;
      ctx!.stroke();
      ctx!.restore();
    }

    function frame() {
      if (!canvas) return;
      const w = canvas.offsetWidth, h = canvas.offsetHeight;
      ctx!.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < LINK_DIST) {
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.strokeStyle = `rgba(128, 82, 255, ${0.14 * (1 - d / LINK_DIST)})`;
            ctx!.lineWidth = 1;
            ctx!.stroke();
          }
        }
      }

      for (const p of particles) {
        triangle(p);
        if (!reduced) {
          p.x += p.vx; p.y += p.vy; p.angle += p.spin;
          if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10;
        }
      }
      if (!reduced) raf = requestAnimationFrame(frame);
    }

    resize();
    seed();
    frame();
    const onResize = () => { resize(); seed(); if (reduced) frame(); };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} style={{ width: "100%", height: "100%" }} />;
}
