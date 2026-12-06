"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { SwarmEngine, SwarmHudSnapshot } from "./swarmEngine";
import "./SwarmRebuild.css";

const emptySubscribe = () => () => {};

function isBootEligible(): boolean {
  if (typeof window === "undefined") return false;
  if (
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return false;
  }
  return document.documentElement.dataset.swarmBoot === "home";
}

interface SessionProps {
  onDismiss: () => void;
}

function SwarmRebuildSession({ onDismiss }: SessionProps) {
  const [hud, setHud] = useState<SwarmHudSnapshot | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SwarmEngine | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let active = true;
    let engine: SwarmEngine | null = null;

    try {
      engine = new SwarmEngine(canvas, {
        onHudUpdate: (snapshot) => {
          if (active) {
            setHud(snapshot);
          }
        },
        onFinished: () => {
          if (active) {
            onDismiss();
          }
        },
      });

      engineRef.current = engine;
      const started = engine.start();
      if (!started && active) {
        onDismiss();
      }
    } catch {
      document.documentElement.classList.remove("swarm-preboot");
      document.documentElement.classList.remove("swarm-active");
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "auto";
      }
      if (active) {
        onDismiss();
      }
    }

    return () => {
      active = false;
      if (engine) {
        engine.destroy();
        engine = null;
      }
      engineRef.current = null;
      document.documentElement.classList.remove("swarm-preboot");
      document.documentElement.classList.remove("swarm-active");
    };
  }, [onDismiss]);

  const handleSkip = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.skip();
    } else {
      document.documentElement.classList.remove("swarm-preboot");
      document.documentElement.classList.remove("swarm-active");
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "auto";
      }
      onDismiss();
    }
  }, [onDismiss]);

  const isCompleting = hud?.phase === "completing";
  const isDone = hud?.phase === "done";
  const pct =
    hud && hud.totalLayers > 0
      ? Math.min(100, Math.round((hud.builtLayers / hud.totalLayers) * 100))
      : 0;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`swarm-canvas${isCompleting || isDone ? " swarm-canvas--fading" : ""}`}
      />

      {hud && (
        <aside
          aria-label="Swarm build progress"
          className={`swarm-hud${isCompleting ? " swarm-hud--completing" : ""}${
            isDone ? " swarm-hud--exiting" : ""
          }`}
        >
          <span className="swarm-hud__status">
            <span className="swarm-hud__dot" aria-hidden="true" />
            <span>
              {isCompleting
                ? "Build complete"
                : `${hud.activeAgents}/${hud.totalAgents} agents`}
            </span>
          </span>

          <span className="swarm-hud__divider" aria-hidden="true" />

          <span className="swarm-hud__progress">
            <span className="swarm-hud__bar" aria-hidden="true">
              <span
                className="swarm-hud__bar-fill"
                style={{ width: `${pct}%` }}
              />
            </span>
            <span className="swarm-hud__count">
              {hud.builtLayers} / {hud.totalLayers} layers
            </span>
          </span>

          {hud.waitingForScroll && !isCompleting && (
            <span className="swarm-hud__hint">Scroll ↓</span>
          )}

          {!isCompleting && (
            <button
              type="button"
              onClick={handleSkip}
              className="swarm-hud__skip"
              aria-label="Skip swarm rebuild animation"
            >
              Skip
            </button>
          )}
        </aside>
      )}
    </>
  );
}

export default function SwarmRebuild() {
  const pathname = usePathname();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [dismissed, setDismissed] = useState(false);

  const isHome = pathname === "/" || pathname === "/index.html";
  const shouldRun = isClient && isHome && !dismissed && isBootEligible();

  // Consume boot token if user leaves home mid-animation or finishes/skips,
  // so SPA navigation back to "/" never flashes or restarts the swarm
  useEffect(() => {
    if (!isClient) return;
    if (!isHome || dismissed || !shouldRun) {
      delete document.documentElement.dataset.swarmBoot;
      document.documentElement.classList.remove("swarm-preboot");
      document.documentElement.classList.remove("swarm-active");
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "auto";
      }
    }
  }, [isClient, isHome, dismissed, shouldRun]);

  const handleDismiss = useCallback(() => {
    delete document.documentElement.dataset.swarmBoot;
    setDismissed(true);
  }, []);

  if (!shouldRun) {
    return null;
  }

  return <SwarmRebuildSession onDismiss={handleDismiss} />;
}
