"use client";

import { useEffect, useRef } from "react";

type DotParticle = {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
};

const WORDMARK_TEXT = "wederson";
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function FooterWordmark() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const finePointerQuery = window.matchMedia(FINE_POINTER_QUERY);
    const reducedMotionQuery = window.matchMedia(REDUCED_MOTION_QUERY);

    let interactive = finePointerQuery.matches && !reducedMotionQuery.matches;
    let width = 0;
    let height = 0;
    let particles: DotParticle[] = [];

    let pointerInside = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let rafId = 0;
    let disposed = false;

    function resolveSansFont(): string {
      const sans = getComputedStyle(document.documentElement)
        .getPropertyValue("--font-geist-sans")
        .trim();
      return sans ? `${sans}, system-ui, sans-serif` : "system-ui, sans-serif";
    }

    function buildParticles() {
      if (!container || !canvas || !ctx) return;
      const rect = container.getBoundingClientRect();
      width = Math.max(240, Math.floor(rect.width));
      height = Math.max(64, Math.floor(rect.height));

      const isMobile = width <= 640;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Rasterize the wordmark onto an offscreen canvas to sample halftone dots
      const offscreen = document.createElement("canvas");
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext("2d");
      if (!offCtx) return;

      const fontFamily = resolveSansFont();
      let fontSize = Math.floor(height * 0.96);
      offCtx.font = `700 ${fontSize}px ${fontFamily}`;
      const measured = offCtx.measureText(WORDMARK_TEXT);
      const targetWidth = width * 0.96;
      if (measured.width > 0) {
        fontSize = Math.min(fontSize, Math.floor(fontSize * (targetWidth / measured.width)));
      }

      offCtx.clearRect(0, 0, width, height);
      offCtx.font = `700 ${fontSize}px ${fontFamily}`;
      offCtx.fillStyle = "#ffffff";
      offCtx.textAlign = "center";
      offCtx.textBaseline = "middle";
      offCtx.fillText(WORDMARK_TEXT, width * 0.5, height * 0.53);

      const imageData = offCtx.getImageData(0, 0, width, height).data;
      const step = isMobile
        ? Math.max(4, Math.round(width / 96))
        : Math.max(5, Math.round(width / 175));
      const baseRadius = step * 0.36;

      const nextParticles: DotParticle[] = [];
      for (let y = Math.floor(step * 0.5); y < height; y += step) {
        for (let x = Math.floor(step * 0.5); x < width; x += step) {
          const alpha = imageData[(y * width + x) * 4 + 3];
          if (alpha > 85) {
            const weight = alpha / 255;
            nextParticles.push({
              ox: x,
              oy: y,
              x,
              y,
              vx: 0,
              vy: 0,
              r: baseRadius * (0.62 + 0.38 * weight),
            });
          }
        }
      }

      particles = nextParticles;
      drawFrame();
    }

    function drawFrame() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const disp = Math.hypot(p.x - p.ox, p.y - p.oy);

        if (disp > 1.5) {
          const blend = Math.min(1, disp / 26);
          const red = Math.round(238 + (223 - 238) * blend);
          const green = Math.round(230 + (134 - 230) * blend);
          const blue = Math.round(221 + (92 - 221) * blend);
          ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
        } else {
          ctx.fillStyle = "#eee6dd";
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function stepPhysics() {
      if (disposed || document.hidden) {
        rafId = 0;
        return;
      }

      const radius = Math.max(68, Math.min(150, width * 0.095));
      const radiusSq = radius * radius;
      const stiffness = 0.095;
      const damping = 0.82;
      const pushStrength = 11.5;

      let moving = false;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (interactive && pointerInside) {
          const dx = p.x - pointerX;
          const dy = p.y - pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / radius;
            const force = falloff * falloff * pushStrength;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        // Spring back to origin
        p.vx = (p.vx + (p.ox - p.x) * stiffness) * damping;
        p.vy = (p.vy + (p.oy - p.y) * stiffness) * damping;
        p.x += p.vx;
        p.y += p.vy;

        if (
          Math.abs(p.x - p.ox) > 0.08 ||
          Math.abs(p.y - p.oy) > 0.08 ||
          Math.abs(p.vx) > 0.08 ||
          Math.abs(p.vy) > 0.08
        ) {
          moving = true;
        } else {
          p.x = p.ox;
          p.y = p.oy;
          p.vx = 0;
          p.vy = 0;
        }
      }

      drawFrame();

      if (moving || pointerInside) {
        rafId = window.requestAnimationFrame(stepPhysics);
      } else {
        rafId = 0;
      }
    }

    function startAnimation() {
      if (!rafId && !document.hidden && interactive) {
        rafId = window.requestAnimationFrame(stepPhysics);
      }
    }

    function stopAnimation(reset = false) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (reset) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x = p.ox;
          p.y = p.oy;
          p.vx = 0;
          p.vy = 0;
        }
        drawFrame();
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (!interactive || event.pointerType === "touch") return;
      const rect = canvas!.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      pointerInside = true;
      startAnimation();
    }

    function onPointerLeave() {
      pointerInside = false;
      pointerX = -9999;
      pointerY = -9999;
    }

    function onModeChange() {
      interactive = finePointerQuery.matches && !reducedMotionQuery.matches;
      if (!interactive) {
        pointerInside = false;
        stopAnimation(true);
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        stopAnimation(false);
      } else if (pointerInside && interactive) {
        startAnimation();
      }
    }

    const resizeObserver = new ResizeObserver(() => {
      stopAnimation(false);
      buildParticles();
    });
    resizeObserver.observe(container);

    if (document.fonts && typeof document.fonts.ready?.then === "function") {
      document.fonts.ready.then(() => {
        if (!disposed) buildParticles();
      });
    } else {
      buildParticles();
    }

    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });
    finePointerQuery.addEventListener("change", onModeChange);
    reducedMotionQuery.addEventListener("change", onModeChange);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      stopAnimation(false);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      finePointerQuery.removeEventListener("change", onModeChange);
      reducedMotionQuery.removeEventListener("change", onModeChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <div ref={containerRef} className="footer-wordmark" aria-hidden="true">
      <canvas ref={canvasRef} className="footer-wordmark-canvas" />
    </div>
  );
}
