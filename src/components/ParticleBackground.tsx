"use client";

import { useEffect, useRef } from "react";

/**
 * Lightweight architectural Figma-inspired dot-matrix background.
 * Renders crisp blueprint dots + faint major intersections and illuminates
 * smoothly around the pointer. Automatically pauses RAF when pointer settles
 * for near-zero idle CPU/battery usage on both desktop and mobile.
 */
export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let spacing = vw < 768 ? 36 : 32;

    let pointerActive = false;
    let targetX = -999;
    let targetY = -999;
    let curX = -999;
    let curY = -999;
    let glowStrength = 0;
    let targetGlow = 0;

    let rafId: number | null = null;
    let resizeTimer: number | null = null;

    const draw = () => {
      ctx.clearRect(0, 0, vw, vh);

      const cols = Math.ceil(vw / spacing) + 1;
      const rows = Math.ceil(vh / spacing) + 1;
      const offsetX = ((vw % spacing) * 0.5) | 0;
      const offsetY = ((vh % spacing) * 0.5) | 0;

      // Subtle ambient radial glow under pointer
      if (glowStrength > 0.01 && curX > -300) {
        const aura = ctx.createRadialGradient(curX, curY, 0, curX, curY, 260);
        aura.addColorStop(0, `rgba(249, 115, 22, ${0.065 * glowStrength})`);
        aura.addColorStop(0.45, `rgba(99, 102, 241, ${0.045 * glowStrength})`);
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(curX - 260, curY - 260, 520, 520);
      }

      // Base grid dots in one batched path
      ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        const y = offsetY + r * spacing;
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * spacing;
          ctx.moveTo(x + 1, y);
          ctx.arc(x, y, 0.95, 0, Math.PI * 2);
        }
      }
      ctx.fill();

      // Subtle architectural crosshairs at every 4th grid node
      ctx.strokeStyle = "rgba(255, 255, 255, 0.055)";
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (let r = 0; r < rows; r += 4) {
        const y = offsetY + r * spacing;
        for (let c = 0; c < cols; c += 4) {
          const x = offsetX + c * spacing;
          ctx.moveTo(x - 3.5, y);
          ctx.lineTo(x + 3.5, y);
          ctx.moveTo(x, y - 3.5);
          ctx.lineTo(x, y + 3.5);
        }
      }
      ctx.stroke();

      // Local interactive dot illumination around cursor (only loops local bounding box!)
      if (glowStrength > 0.01 && curX > -240) {
        const radius = 210;
        const radiusSq = radius * radius;
        const minC = Math.max(0, Math.floor((curX - radius - offsetX) / spacing));
        const maxC = Math.min(cols - 1, Math.ceil((curX + radius - offsetX) / spacing));
        const minR = Math.max(0, Math.floor((curY - radius - offsetY) / spacing));
        const maxR = Math.min(rows - 1, Math.ceil((curY + radius - offsetY) / spacing));

        for (let r = minR; r <= maxR; r++) {
          const y = offsetY + r * spacing;
          const dy = y - curY;
          for (let c = minC; c <= maxC; c++) {
            const x = offsetX + c * spacing;
            const dx = x - curX;
            const dSq = dx * dx + dy * dy;
            if (dSq > radiusSq) continue;

            const t = 1 - Math.sqrt(dSq) / radius;
            const ease = t * t;
            const dotR = 0.95 + ease * 1.45 * glowStrength;

            // Blend coral near center -> indigo toward outer halo
            const red = Math.round(99 + (249 - 99) * ease);
            const green = Math.round(102 + (115 - 102) * ease);
            const blue = Math.round(241 + (22 - 241) * ease);
            const alpha = (0.14 + ease * 0.62) * glowStrength;

            ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, dotR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const tick = () => {
      rafId = null;

      if (pointerActive) {
        if (curX < -500) {
          curX = targetX;
          curY = targetY;
        } else {
          curX += (targetX - curX) * 0.18;
          curY += (targetY - curY) * 0.18;
        }
      }
      glowStrength += (targetGlow - glowStrength) * 0.14;

      draw();

      const posSettled =
        !pointerActive ||
        (Math.abs(targetX - curX) < 0.35 && Math.abs(targetY - curY) < 0.35);
      const glowSettled = Math.abs(targetGlow - glowStrength) < 0.008;

      if (!posSettled || !glowSettled) {
        rafId = requestAnimationFrame(tick);
      } else {
        glowStrength = targetGlow;
        if (!pointerActive) {
          curX = -999;
          curY = -999;
        }
        draw();
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      vw = canvas.clientWidth || window.innerWidth;
      vh = canvas.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      spacing = vw < 768 ? 36 : 32;

      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      pointerActive = true;
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      targetGlow = 1;
      scheduleTick();
    };

    const handlePointerLeave = () => {
      pointerActive = false;
      targetGlow = 0;
      scheduleTick();
    };

    const handleResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 90);
    };

    resize();
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      style={{ background: "transparent" }}
    />
  );
}
