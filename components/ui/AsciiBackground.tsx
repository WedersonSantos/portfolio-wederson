"use client";

import { useEffect, useRef } from "react";

const CHARSET = " .:-=+*#%@";
const CELL_ASPECT = 0.62;
const MOBILE_BREAKPOINT = 640;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function AsciiBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointerQuery = window.matchMedia("(pointer: coarse)");

    let reducedMotion = reducedMotionQuery.matches;
    let isCoarse = coarsePointerQuery.matches;
    let isMobile = window.innerWidth <= MOBILE_BREAKPOINT;

    const lowPower =
      typeof navigator !== "undefined" &&
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 2;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let cellSize = 11;
    let cellW = cellSize * CELL_ASPECT;
    let cellH = cellSize;
    let trail = new Float32Array(0);
    let fontStack = "ui-monospace, SFMono-Regular, Menlo, monospace";

    let rafId = 0;
    let lastTime = 0;
    let lastRender = 0;
    let elapsed = 0;
    let lastPointerX = -9999;
    let lastPointerY = -9999;
    let lastPointerTime = 0;

    function resolveFont() {
      const mono = getComputedStyle(document.documentElement)
        .getPropertyValue("--font-geist-mono")
        .trim();
      fontStack = mono ? `${mono}, ui-monospace, monospace` : "ui-monospace, monospace";
    }

    function resize() {
      if (!canvas || !ctx) return;
      isMobile = window.innerWidth <= MOBILE_BREAKPOINT;
      cellSize = isMobile ? 16 : 11;
      cellW = cellSize * CELL_ASPECT;
      cellH = cellSize;

      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 2);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      resolveFont();

      cols = Math.ceil(width / cellW) + 1;
      rows = Math.ceil(height / cellH) + 1;
      trail = new Float32Array(cols * rows);
    }

    function depositTrail(clientX: number, clientY: number, boost: number) {
      if (isMobile || isCoarse || reducedMotion) return;
      const now = performance.now();
      const dt = Math.max(8, now - lastPointerTime);
      const dx = lastPointerX > -9000 ? clientX - lastPointerX : 0;
      const dy = lastPointerY > -9000 ? clientY - lastPointerY : 0;
      const speed = Math.hypot(dx, dy) / dt; // px per ms

      lastPointerX = clientX;
      lastPointerY = clientY;
      lastPointerTime = now;

      const radiusPx = Math.min(180, Math.max(54, 62 + speed * 42 + boost * 36));
      const radiusCols = Math.ceil(radiusPx / cellW);
      const radiusRows = Math.ceil(radiusPx / cellH);
      const centerCol = Math.floor(clientX / cellW);
      const centerRow = Math.floor(clientY / cellH);

      const minC = Math.max(0, centerCol - radiusCols);
      const maxC = Math.min(cols - 1, centerCol + radiusCols);
      const minR = Math.max(0, centerRow - radiusRows);
      const maxR = Math.min(rows - 1, centerRow + radiusRows);

      const intensity = Math.min(1.25, 0.58 + speed * 0.28 + boost * 0.45);

      for (let r = minR; r <= maxR; r++) {
        const py = (r + 0.5) * cellH - clientY;
        for (let c = minC; c <= maxC; c++) {
          const px = (c + 0.5) * cellW - clientX;
          const dist = Math.hypot(px, py);
          if (dist >= radiusPx) continue;
          const falloff = 1 - dist / radiusPx;
          const energy = falloff * falloff * intensity;
          const idx = r * cols + c;
          if (energy > trail[idx]) {
            trail[idx] = Math.min(1.35, energy);
          } else {
            trail[idx] = Math.min(1.35, trail[idx] + energy * 0.35);
          }
        }
      }
    }

    function renderFrame(timeSec: number, dtSec: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      ctx.font = `${cellSize}px ${fontStack}`;
      ctx.textBaseline = "top";
      ctx.textAlign = "left";

      const decay = reducedMotion ? 0 : Math.exp(-dtSec * 2.4);
      const maxIdx = CHARSET.length - 1;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const rx = Math.max(1, width * (isMobile ? 0.44 : 0.38));
      const ry = Math.max(1, height * (isMobile ? 0.42 : 0.44));

      for (let r = 0; r < rows; r++) {
        const y = r * cellH;
        const ny = (y + cellH * 0.5 - cy) / ry;
        const ny2 = ny * ny;

        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          let tVal = trail[idx];
          if (tVal > 0.004) {
            tVal *= decay;
            trail[idx] = tVal;
          } else if (tVal !== 0) {
            tVal = 0;
            trail[idx] = 0;
          }

          const x = c * cellW;
          const nx = (x + cellW * 0.5 - cx) / rx;
          const ellipseDist = Math.sqrt(nx * nx + ny2);
          // Soft elliptical clean zone behind central content for text legibility
          const cleanMask = 0.18 + 0.82 * smoothstep(0.35, 1.25, ellipseDist);

          const wave1 = Math.sin(c * 0.085 + timeSec * 0.42) * Math.cos(r * 0.11 - timeSec * 0.28);
          const wave2 = Math.sin((c * 0.045 - r * 0.055) + timeSec * 0.24);
          const wave3 = Math.cos((nx * 2.4 + ny * 2.1) - timeSec * 0.18);
          const baseField = (wave1 * 0.45 + wave2 * 0.35 + wave3 * 0.2 + 1) * 0.5;

          const density = Math.min(1, baseField * 0.56 * cleanMask + tVal * 0.85);
          const charIndex = Math.floor(density * maxIdx);
          if (charIndex <= 0) continue;

          const glyph = CHARSET[charIndex];
          const trailBlend = Math.min(1, tVal * 1.15);

          if (trailBlend > 0.08) {
            // Royal Blue highlight (#3b82f6 / #60a5fa) blended with ice-blue (#dbeafe) on pointer trail
            const red = Math.round(219 + (59 - 219) * trailBlend);
            const green = Math.round(234 + (130 - 234) * trailBlend);
            const blue = Math.round(254 + (246 - 254) * trailBlend);
            const alpha = Math.min(0.95, 0.28 + density * 0.42 + trailBlend * 0.4);
            ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(3)})`;
          } else {
            const alpha = Math.min(0.7, (0.14 + density * 0.48) * cleanMask);
            ctx.fillStyle = `rgba(219, 234, 254, ${alpha.toFixed(3)})`;
          }

          ctx.fillText(glyph, x, y);
        }
      }
    }

    function tick(now: number) {
      if (document.hidden || reducedMotion) {
        rafId = 0;
        return;
      }

      const minFrameMs = lowPower ? 45 : isMobile ? 38 : 22;
      if (now - lastRender >= minFrameMs) {
        const dtSec = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 0.016;
        lastTime = now;
        lastRender = now;
        elapsed += dtSec;
        renderFrame(elapsed, dtSec);
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (reducedMotion) {
        renderFrame(1.4, 0);
        return;
      }
      if (!document.hidden) {
        lastTime = performance.now();
        lastRender = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      depositTrail(event.clientX, event.clientY, 0);
    }

    function onPointerDown(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      depositTrail(event.clientX, event.clientY, 1);
    }

    function onResize() {
      resize();
      if (reducedMotion) {
        renderFrame(1.4, 0);
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    }

    function onReducedMotionChange(event: MediaQueryListEvent) {
      reducedMotion = event.matches;
      trail.fill(0);
      startLoop();
    }

    function onCoarsePointerChange(event: MediaQueryListEvent) {
      isCoarse = event.matches;
      if (isCoarse) trail.fill(0);
    }

    resize();
    startLoop();

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionQuery.addEventListener("change", onReducedMotionChange);
    coarsePointerQuery.addEventListener("change", onCoarsePointerChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
      coarsePointerQuery.removeEventListener("change", onCoarsePointerChange);
    };
  }, []);

  return (
    <div className="ascii-bg" aria-hidden="true">
      <canvas ref={canvasRef} className="ascii-bg-canvas" />
    </div>
  );
}
