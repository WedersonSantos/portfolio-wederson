"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const TARGET_SELECTOR = "a, button, .cursor-target";
const IDLE_SIZE = 36;
const TARGET_PADDING = 6;

function subscribeFinePointer(callback: () => void) {
  const mq = window.matchMedia(FINE_POINTER_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getFinePointerSnapshot() {
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

export function TargetCursor() {
  const enabled = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getServerSnapshot,
  );

  const reticleRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const cornersRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove("has-target-cursor");
      return;
    }

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = reducedMotionQuery.matches;

    let visible = false;
    let pressed = false;
    let mouseX = -100;
    let mouseY = -100;

    let curX = -100;
    let curY = -100;
    let curW = IDLE_SIZE;
    let curH = IDLE_SIZE;
    let curScale = 1;
    let curRadius = 0;
    let curAngle = 0;
    let lockedAngle = 0;

    let activeTarget: Element | null = null;
    let targetBorderRadius = 0;
    let rafId = 0;
    let lastTime = 0;

    function setDotPosition(x: number, y: number, isDown: boolean, isVisible: boolean) {
      const dot = dotRef.current;
      if (!dot) return;
      dot.style.opacity = isVisible ? "1" : "0";
      dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${isDown ? 0.65 : 1})`;
    }

    function setVisibility(nextVisible: boolean) {
      if (visible === nextVisible) return;
      visible = nextVisible;
      document.documentElement.classList.toggle("has-target-cursor", visible);
      const reticle = reticleRef.current;
      if (reticle) reticle.style.opacity = visible ? "1" : "0";
      setDotPosition(mouseX, mouseY, pressed, visible);
      if (visible && !rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      } else if (!visible && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function readTargetRadius(el: Element): number {
      const raw = getComputedStyle(el).borderTopLeftRadius;
      const parsed = Number.parseFloat(raw);
      if (!Number.isFinite(parsed) || parsed <= 0) return 0;
      return Math.min(12, parsed + 2);
    }

    function updateTarget(el: Element | null) {
      if (el === activeTarget) return;
      activeTarget = el;
      if (el) {
        lockedAngle = Math.round(curAngle / 180) * 180;
        targetBorderRadius = readTargetRadius(el);
      } else {
        targetBorderRadius = 0;
      }
    }

    function tick(now: number) {
      if (!visible) {
        rafId = 0;
        return;
      }

      const dtSec = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      let goalX = mouseX;
      let goalY = mouseY;
      let goalW = IDLE_SIZE;
      let goalH = IDLE_SIZE;
      let goalRadius = 0;
      const goalScale = pressed ? 0.86 : 1;

      if (activeTarget && activeTarget.isConnected) {
        const rect = activeTarget.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const offsetX = Math.max(-10, Math.min(10, (mouseX - cx) * 0.05));
          const offsetY = Math.max(-8, Math.min(8, (mouseY - cy) * 0.05));
          goalX = cx + offsetX;
          goalY = cy + offsetY;
          goalW = rect.width + TARGET_PADDING * 2;
          goalH = rect.height + TARGET_PADDING * 2;
          goalRadius = targetBorderRadius;
        } else {
          activeTarget = null;
        }
      } else if (activeTarget) {
        activeTarget = null;
      }

      const ease = reducedMotion ? 1 : 1 - Math.exp(-dtSec * 18);
      curX += (goalX - curX) * ease;
      curY += (goalY - curY) * ease;
      curW += (goalW - curW) * ease;
      curH += (goalH - curH) * ease;
      curScale += (goalScale - curScale) * ease;
      curRadius += (goalRadius - curRadius) * ease;

      if (activeTarget) {
        curAngle += (lockedAngle - curAngle) * ease;
      } else if (!reducedMotion) {
        curAngle += 180 * dtSec; // 360deg every 2s
      }

      const reticle = reticleRef.current;
      if (reticle) {
        reticle.style.width = `${curW.toFixed(2)}px`;
        reticle.style.height = `${curH.toFixed(2)}px`;
        reticle.style.transform = `translate3d(${(curX - curW * 0.5).toFixed(2)}px, ${(curY - curH * 0.5).toFixed(2)}px, 0) rotate(${curAngle.toFixed(2)}deg) scale(${curScale.toFixed(3)})`;
      }

      const radiusPx = `${curRadius.toFixed(2)}px`;
      for (const corner of cornersRef.current) {
        if (corner) corner.style.borderTopLeftRadius = radiusPx;
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") {
        setVisibility(false);
        return;
      }
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!visible) {
        curX = mouseX;
        curY = mouseY;
      }
      setVisibility(true);
      setDotPosition(mouseX, mouseY, pressed, true);

      const target =
        event.target instanceof Element ? event.target.closest(TARGET_SELECTOR) : null;
      updateTarget(target);
    }

    function onPointerDown(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pressed = true;
      setDotPosition(mouseX, mouseY, true, visible);
    }

    function onPointerUp(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pressed = false;
      setDotPosition(mouseX, mouseY, false, visible);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Tab") {
        pressed = false;
        activeTarget = null;
        setVisibility(false);
      }
    }

    function onScroll() {
      if (!visible) return;
      const hovered = document.elementFromPoint(mouseX, mouseY);
      updateTarget(hovered ? hovered.closest(TARGET_SELECTOR) : null);
    }

    function onPointerLeave() {
      pressed = false;
      activeTarget = null;
      setVisibility(false);
    }

    function onReducedMotionChange(event: MediaQueryListEvent) {
      reducedMotion = event.matches;
      if (reducedMotion) {
        curAngle = Math.round(curAngle / 180) * 180;
        lockedAngle = curAngle;
      }
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("keydown", onKeyDown, { passive: true });
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    reducedMotionQuery.addEventListener("change", onReducedMotionChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.documentElement.classList.remove("has-target-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
    };
  }, [enabled]);

  if (!enabled || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div className="target-cursor-layer" aria-hidden="true">
      <div ref={reticleRef} className="target-cursor-reticle">
        <span
          ref={(el) => { cornersRef.current[0] = el; }}
          className="target-cursor-corner target-cursor-tl"
        />
        <span
          ref={(el) => { cornersRef.current[1] = el; }}
          className="target-cursor-corner target-cursor-tr"
        />
        <span
          ref={(el) => { cornersRef.current[2] = el; }}
          className="target-cursor-corner target-cursor-br"
        />
        <span
          ref={(el) => { cornersRef.current[3] = el; }}
          className="target-cursor-corner target-cursor-bl"
        />
      </div>
      <span ref={dotRef} className="target-cursor-dot" />
    </div>,
    document.body,
  );
}
