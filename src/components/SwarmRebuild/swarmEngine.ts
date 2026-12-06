import {
  ScannedLayer,
  cleanupSwarmDom,
  remeasureLayers,
  scanPortfolioLayers,
} from "./domScanner";

export type SwarmPhase = "building" | "completing" | "done";

export interface SwarmHudSnapshot {
  totalAgents: number;
  activeAgents: number;
  builtLayers: number;
  totalLayers: number;
  waitingForScroll: boolean;
  phase: SwarmPhase;
}

interface AgentPreset {
  name: string;
  color: string;
  textColor: string;
}

const AGENT_PRESETS: readonly AgentPreset[] = [
  { name: "Layout-01", color: "#F97316", textColor: "#09090B" },
  { name: "Grid-Bot", color: "#6366F1", textColor: "#FFFFFF" },
  { name: "Type-02", color: "#06B6D4", textColor: "#09090B" },
  { name: "Card-AI", color: "#10B981", textColor: "#09090B" },
  { name: "Align-X", color: "#F43F5E", textColor: "#FFFFFF" },
  { name: "Flex-04", color: "#F59E0B", textColor: "#09090B" },
  { name: "Token-UI", color: "#A855F7", textColor: "#FFFFFF" },
  { name: "Motion-7", color: "#38BDF8", textColor: "#09090B" },
  { name: "Style-09", color: "#EC4899", textColor: "#FFFFFF" },
  { name: "DOM-Ops", color: "#84CC16", textColor: "#09090B" },
  { name: "Snap-11", color: "#14B8A6", textColor: "#09090B" },
  { name: "Mesh-12", color: "#FB7185", textColor: "#09090B" },
  { name: "Vector", color: "#818CF8", textColor: "#09090B" },
  { name: "Frame-14", color: "#2DD4BF", textColor: "#09090B" },
  { name: "AutoLay", color: "#E879F9", textColor: "#09090B" },
  { name: "Spec-16", color: "#FACC15", textColor: "#09090B" },
  { name: "Pixel-17", color: "#60A5FA", textColor: "#09090B" },
  { name: "Node-18", color: "#34D399", textColor: "#09090B" },
  { name: "Guide-19", color: "#FB923C", textColor: "#09090B" },
  { name: "Layer-20", color: "#C084FC", textColor: "#09090B" },
  { name: "Build-21", color: "#22D3EE", textColor: "#09090B" },
  { name: "Render", color: "#4ADE80", textColor: "#09090B" },
  { name: "Craft-23", color: "#F472B6", textColor: "#09090B" },
  { name: "Paint-24", color: "#A3E635", textColor: "#09090B" },
];

type AgentStatus = "idle" | "approaching" | "drawing" | "settling" | "dispersing";

interface SwarmAgent {
  id: number;
  name: string;
  color: string;
  textColor: string;
  labelWidth: number;
  status: AgentStatus;
  /** Current document-space cursor tip */
  x: number;
  y: number;
  /** Bezier/interpolation endpoints */
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  targetX: number;
  targetY: number;
  elapsed: number;
  duration: number;
  layer: ScannedLayer | null;
  revealedSent: boolean;
  /** Gentle idle patrol parameters */
  patrolSlot: number;
  patrolPhase: number;
  patrolSpeed: number;
  opacity: number;
}

const GUIDE_RED = "#FF3B5C";

function easeOutCubic(t: number): number {
  const u = 1 - t;
  return 1 - u * u * u;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tl: number,
  tr: number,
  br: number,
  bl: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

export interface SwarmEngineCallbacks {
  onHudUpdate: (snapshot: SwarmHudSnapshot) => void;
  onFinished: () => void;
}

export class SwarmEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: SwarmEngineCallbacks;

  private layers: ScannedLayer[] = [];
  private hosts: HTMLElement[] = [];
  private agents: SwarmAgent[] = [];

  private vw = 0;
  private vh = 0;
  private lastMeasuredWidth = 0;
  private dpr = 1;
  private isMobile = false;
  private cursorScale = 0.78;
  private labelFontSize = 9.5;
  private labelPillHeight = 15;

  private scrollX = 0;
  private scrollY = 0;
  private lastScrollTime = 0;
  private hasReachedBottom = false;

  private builtCount = 0;
  private phase: SwarmPhase = "building";
  private destroyed = false;

  private rafId: number | null = null;
  private finishTimer: number | null = null;
  private resizeTimer: number | null = null;
  private lastFrameTime = 0;
  private lastIdleDrawTime = 0;
  private dispatchCooldown = 0;

  private lastHudKey = "";

  constructor(canvas: HTMLCanvasElement, callbacks: SwarmEngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) {
      throw new Error("2D canvas context unavailable");
    }
    this.ctx = context;
    this.callbacks = callbacks;
  }

  public start(): boolean {
    const main = document.querySelector("main");
    if (!main || !(main instanceof HTMLElement)) {
      document.documentElement.classList.remove("swarm-preboot");
      return false;
    }

    // Ensure home page reloads start cleanly at the top (bypassing CSS smooth scroll)
    if (!window.location.hash) {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.scrollTop = 0;
    }

    const result = scanPortfolioLayers(main);
    this.layers = result.layers;
    this.hosts = result.hosts;

    if (this.layers.length === 0) {
      cleanupSwarmDom(this.layers, this.hosts);
      return false;
    }

    this.scrollX = window.scrollX;
    this.scrollY = window.scrollY;
    this.lastScrollTime = performance.now();
    this.syncViewportSize();
    this.lastMeasuredWidth = this.vw;

    this.initAgents();
    this.checkBottomReached();

    // Attach lightweight listeners
    window.addEventListener("scroll", this.handleScroll, { passive: true });
    window.addEventListener("resize", this.handleResize, { passive: true });
    window.addEventListener("keydown", this.handleKeyDown);

    // Re-measure once web fonts finish loading so text-wrap heights stay exact
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!this.destroyed) {
          remeasureLayers(this.layers);
        }
      });
    }

    // Initial HUD snapshot will be emitted on the first animation frame
    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
    return true;
  }

  public skip(): void {
    if (this.destroyed) return;
    this.destroy();
    this.callbacks.onFinished();
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.finishTimer !== null) {
      window.clearTimeout(this.finishTimer);
      this.finishTimer = null;
    }
    if (this.resizeTimer !== null) {
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = null;
    }

    window.removeEventListener("scroll", this.handleScroll);
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("keydown", this.handleKeyDown);

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "auto";
    }

    this.ctx.clearRect(0, 0, this.vw, this.vh);
    cleanupSwarmDom(this.layers, this.hosts);
  }

  private syncViewportSize(): void {
    this.vw = window.innerWidth;
    this.vh = window.innerHeight;
    this.isMobile = this.vw < 768;
    const rawDpr = window.devicePixelRatio || 1;
    // Compensate slightly for 125%–150% Windows DPI scaling so cursors stay crisp & delicate
    const scaledDesktop = !this.isMobile && rawDpr > 1.15 && this.vw <= 1600;
    this.cursorScale = this.isMobile ? 0.68 : scaledDesktop ? 0.74 : 0.8;
    this.labelFontSize = this.isMobile ? 8.5 : scaledDesktop ? 9 : 9.5;
    this.labelPillHeight = this.isMobile ? 13.5 : scaledDesktop ? 14.5 : 15;

    const maxDpr = this.isMobile ? 1.5 : 2;
    this.dpr = Math.min(rawDpr, maxDpr);

    this.canvas.width = Math.round(this.vw * this.dpr);
    this.canvas.height = Math.round(this.vh * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Keep cached cursor tag widths synced when scale changes on resize
    if (this.agents.length > 0) {
      this.ctx.font = `600 ${this.labelFontSize}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
      const padX = this.isMobile ? 8 : 10;
      for (let i = 0; i < this.agents.length; i++) {
        this.agents[i].labelWidth = Math.ceil(
          this.ctx.measureText(this.agents[i].name).width + padX
        );
      }
    }
  }

  private initAgents(): void {
    const count = this.vw < 768 ? 12 : this.vw < 1024 ? 18 : 24;
    this.ctx.font = `600 ${this.labelFontSize}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
    const padX = this.isMobile ? 8 : 10;

    this.agents = [];
    for (let i = 0; i < count; i++) {
      const preset = AGENT_PRESETS[i % AGENT_PRESETS.length];
      const textWidth = this.ctx.measureText(preset.name).width;

      // Spawn agents gracefully along viewport perimeter so they swoop in
      const side = i % 4;
      const ratio = ((i / count) + 0.08) % 1;
      let startX = this.scrollX + this.vw * ratio;
      let startY = this.scrollY + this.vh * 0.25;
      if (side === 0) {
        startX = this.scrollX - 24;
        startY = this.scrollY + 80 + ratio * (this.vh * 0.72);
      } else if (side === 1) {
        startX = this.scrollX + this.vw + 24;
        startY = this.scrollY + 80 + ratio * (this.vh * 0.72);
      } else if (side === 2) {
        startX = this.scrollX + 40 + ratio * (this.vw - 80);
        startY = this.scrollY + this.vh + 20;
      } else {
        startX = this.scrollX + 40 + ratio * (this.vw - 80);
        startY = this.scrollY + 64;
      }

      this.agents.push({
        id: i,
        name: preset.name,
        color: preset.color,
        textColor: preset.textColor,
        labelWidth: Math.ceil(textWidth + padX),
        status: "idle",
        x: startX,
        y: startY,
        startX,
        startY,
        ctrlX: startX,
        ctrlY: startY,
        targetX: startX,
        targetY: startY,
        elapsed: 0,
        duration: 0,
        layer: null,
        revealedSent: false,
        patrolSlot: (i + 0.5) / count,
        patrolPhase: i * 1.37,
        patrolSpeed: 0.7 + (i % 5) * 0.16,
        opacity: 1,
      });
    }
  }

  private handleScroll = (): void => {
    this.scrollX = window.scrollX;
    this.scrollY = window.scrollY;
    this.lastScrollTime = performance.now();
    this.checkBottomReached();
  };

  private handleResize = (): void => {
    const newWidth = window.innerWidth;
    this.syncViewportSize();
    this.checkBottomReached();

    // Only re-measure cached DOM boxes if width changed (avoids mobile URL-bar height thrashing)
    if (Math.abs(newWidth - this.lastMeasuredWidth) >= 2) {
      this.lastMeasuredWidth = newWidth;
      if (this.resizeTimer !== null) {
        window.clearTimeout(this.resizeTimer);
      }
      this.resizeTimer = window.setTimeout(() => {
        if (!this.destroyed) {
          remeasureLayers(this.layers);
          this.checkBottomReached();
        }
      }, 120);
    }
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === "Escape") {
      // Do not skip the swarm if a modal dialog (Resume / Certificate) is currently open
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
        return;
      }
      this.skip();
    }
  };

  private checkBottomReached(): void {
    const docHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight
    );
    const viewportBottom = Math.ceil(window.scrollY + window.innerHeight);
    if (viewportBottom >= docHeight - 56) {
      this.hasReachedBottom = true;
    }
  }

  private commitLayerInstant(layer: ScannedLayer): void {
    if (layer.state === "built") return;
    layer.state = "built";
    layer.agentId = null;
    layer.el.setAttribute("data-swarm-layer", "built");

    // Release single-child motion wrapper (e.g. Skill badge whileHover) so hover works right away
    const parent = layer.el.parentElement;
    if (
      parent &&
      parent.getAttribute("data-swarm-host") === "true" &&
      parent.children.length === 1
    ) {
      parent.removeAttribute("data-swarm-host");
    }

    this.builtCount++;
  }

  private dispatchEligibleLayers(dt: number): void {
    if (this.phase !== "building") return;

    this.dispatchCooldown -= dt;
    if (this.dispatchCooldown > 0) return;

    const frontierY = this.hasReachedBottom
      ? Number.POSITIVE_INFINITY
      : this.scrollY + this.vh * 0.94;
    const aboveViewportCutoff = this.scrollY - 90;

    let dispatchedThisTick = 0;
    const maxDispatchesPerTick = this.isMobile ? 3 : 5;

    for (let i = 0; i < this.layers.length; i++) {
      const layer = this.layers[i];
      if (layer.state !== "pending") continue;
      if (layer.y > frontierY) continue;

      // Fast-commit elements already scrolled well above the viewport so nothing is ever left blank
      if (layer.y + layer.h < aboveViewportCutoff) {
        this.commitLayerInstant(layer);
        continue;
      }

      if (dispatchedThisTick >= maxDispatchesPerTick) break;

      const agent = this.findBestIdleAgent(layer.x, layer.y);
      if (!agent) break;

      this.assignAgentToLayer(agent, layer);
      dispatchedThisTick++;
    }

    if (dispatchedThisTick > 0) {
      // Micro-stagger makes waves of cursors feel organic instead of robotic lockstep
      this.dispatchCooldown = this.isMobile ? 32 : 24;
    }
  }

  private findBestIdleAgent(tx: number, ty: number): SwarmAgent | null {
    let best: SwarmAgent | null = null;
    let bestDistSq = Number.POSITIVE_INFINITY;

    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      if (a.status !== "idle") continue;
      const dx = a.x - tx;
      const dy = a.y - ty;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = a;
      }
    }
    return best;
  }

  private assignAgentToLayer(agent: SwarmAgent, layer: ScannedLayer): void {
    layer.state = "claimed";
    layer.agentId = agent.id;

    // If agent was far away vertically (after a fast scroll), bring its entry near viewport edge
    const minEntryY = this.scrollY - 40;
    const maxEntryY = this.scrollY + this.vh + 40;
    if (agent.y < minEntryY - 240 || agent.y > maxEntryY + 240) {
      agent.y = clamp(agent.y, minEntryY, maxEntryY);
    }

    const dx = layer.x - agent.x;
    const dy = layer.y - agent.y;
    const dist = Math.hypot(dx, dy);

    // Organic perpendicular arc for quadratic Bezier swoop
    const arcSign = (agent.id % 2 === 0 ? 1 : -1) * (layer.id % 3 === 0 ? -1 : 1);
    const arcOffset = Math.min(dist * 0.22, 85) * arcSign;
    const nx = dist > 1 ? -dy / dist : 0;
    const ny = dist > 1 ? dx / dist : 0;

    agent.status = "approaching";
    agent.layer = layer;
    agent.revealedSent = false;
    agent.startX = agent.x;
    agent.startY = agent.y;
    agent.targetX = layer.x;
    agent.targetY = layer.y;
    agent.ctrlX = (agent.x + layer.x) * 0.5 + nx * arcOffset;
    agent.ctrlY = (agent.y + layer.y) * 0.5 + ny * arcOffset;
    agent.elapsed = 0;
    const speedFactor = this.hasReachedBottom ? 0.78 : 1;
    agent.duration = clamp(150 + dist * 0.28, 160, 310) * speedFactor;
    agent.opacity = 1;
  }

  private updateAgents(dt: number, now: number): number {
    let activeCount = 0;
    const timeSinceScroll = now - this.lastScrollTime;
    const idleCalm = timeSinceScroll > 2200;

    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];

      if (a.status === "approaching" && a.layer) {
        activeCount++;
        // If user rapidly scrolled far past this layer, commit it & move on
        if (a.layer.y + a.layer.h < this.scrollY - 220) {
          this.commitLayerInstant(a.layer);
          a.layer = null;
          a.status = "idle";
          continue;
        }

        a.elapsed += dt;
        const t = Math.min(a.elapsed / a.duration, 1);
        const e = easeOutCubic(t);
        const inv = 1 - e;

        // Track live target corner in case fonts/resize shifted it
        a.targetX = a.layer.x;
        a.targetY = a.layer.y;

        a.x = inv * inv * a.startX + 2 * inv * e * a.ctrlX + e * e * a.targetX;
        a.y = inv * inv * a.startY + 2 * inv * e * a.ctrlY + e * e * a.targetY;
        a.opacity = Math.min(1, a.opacity + dt * 0.008);

        if (t >= 1) {
          a.status = "drawing";
          a.elapsed = 0;
          a.startX = a.layer.x;
          a.startY = a.layer.y;
          a.targetX = a.layer.x + a.layer.w;
          a.targetY = a.layer.y + a.layer.h;

          // Duration subtly proportional to element size (snappy badges, expressive cards/hero)
          const areaFactor = Math.sqrt(a.layer.w * a.layer.h);
          const speedBoost = this.hasReachedBottom ? 0.75 : 1;
          a.duration = clamp(185 + areaFactor * 0.72, 200, 410) * speedBoost;
        }
      } else if (a.status === "drawing" && a.layer) {
        activeCount++;
        a.elapsed += dt;
        const t = Math.min(a.elapsed / a.duration, 1);
        const e = easeInOutCubic(t);

        a.startX = a.layer.x;
        a.startY = a.layer.y;
        a.targetX = a.layer.x + a.layer.w;
        a.targetY = a.layer.y + a.layer.h;
        a.x = a.startX + a.layer.w * e;
        a.y = a.startY + a.layer.h * e;

        // Trigger GPU-composited reveal mid-draw so content appears inside the frame
        if (!a.revealedSent && t >= 0.44) {
          a.revealedSent = true;
          a.layer.state = "revealing";
          a.layer.el.setAttribute("data-swarm-layer", "revealing");
        }

        if (t >= 1) {
          a.status = "settling";
          a.elapsed = 0;
          a.duration = this.hasReachedBottom ? 90 : 140;
          if (!a.revealedSent) {
            a.revealedSent = true;
            a.layer.state = "revealing";
            a.layer.el.setAttribute("data-swarm-layer", "revealing");
          }
        }
      } else if (a.status === "settling" && a.layer) {
        activeCount++;
        a.elapsed += dt;
        const t = Math.min(a.elapsed / a.duration, 1);
        a.x = a.layer.x + a.layer.w;
        a.y = a.layer.y + a.layer.h;

        if (t >= 1) {
          this.commitLayerInstant(a.layer);
          a.layer = null;
          a.status = "idle";
          a.elapsed = 0;
        }
      } else if (a.status === "dispersing") {
        a.elapsed += dt;
        const t = Math.min(a.elapsed / a.duration, 1);
        const e = easeOutCubic(t);
        a.x = a.startX + (a.targetX - a.startX) * e;
        a.y = a.startY + (a.targetY - a.startY) * e;
        a.opacity = Math.max(0, 1 - t * 1.15);
      } else {
        // Idle standby patrol gently near lower viewport edge waiting for scroll
        const padX = this.isMobile ? 24 : 48;
        const baseX = this.scrollX + padX + a.patrolSlot * Math.max(80, this.vw - padX * 2);
        const waveX = Math.sin(now * 0.0009 * a.patrolSpeed + a.patrolPhase) * (this.isMobile ? 14 : 22);
        const bandY = this.scrollY + this.vh * (0.81 + (a.id % 3) * 0.04);
        const waveY = Math.cos(now * 0.0011 * a.patrolSpeed + a.patrolPhase) * 10;

        const lerpFactor = Math.min(1, dt * 0.0042);
        a.x += (baseX + waveX - a.x) * lerpFactor;
        a.y += (bandY + waveY - a.y) * lerpFactor;

        const targetAlpha = idleCalm ? 0.28 : 0.72;
        a.opacity += (targetAlpha - a.opacity) * Math.min(1, dt * 0.004);
      }
    }

    return activeCount;
  }

  private beginCompletion(): void {
    if (this.phase !== "building") return;
    this.phase = "completing";

    // Disperse agents smoothly toward nearest viewport edges
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      a.status = "dispersing";
      a.layer = null;
      a.startX = a.x;
      a.startY = a.y;
      a.elapsed = 0;
      a.duration = 680 + (i % 4) * 70;

      const localX = a.x - this.scrollX;
      const goLeft = localX < this.vw * 0.5;
      a.targetX = goLeft ? this.scrollX - 110 : this.scrollX + this.vw + 110;
      a.targetY = a.y + ((i % 2 === 0 ? -1 : 1) * 90);
    }

    this.emitHud(true);

    this.finishTimer = window.setTimeout(() => {
      this.phase = "done";
      this.emitHud(true);
      this.destroy();
      this.callbacks.onFinished();
    }, 1050);
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.vw, this.vh);

    const sx = this.scrollX;
    const sy = this.scrollY;
    const maxGuides = this.isMobile ? 3 : 6;
    let guidesDrawn = 0;

    // Pass 1: Red Figma alignment guides & active bounding boxes
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      if ((a.status !== "drawing" && a.status !== "settling") || !a.layer) {
        continue;
      }

      const layer = a.layer;
      const bx = layer.x - sx;
      const by = layer.y - sy;

      // Viewport culling
      if (by + layer.h < -90 || by > this.vh + 90) continue;

      let bw: number;
      let bh: number;
      let boxAlpha = 1;

      if (a.status === "drawing") {
        const e = easeInOutCubic(Math.min(a.elapsed / a.duration, 1));
        bw = Math.max(2, layer.w * e);
        bh = Math.max(2, layer.h * e);
      } else {
        bw = layer.w;
        bh = layer.h;
        boxAlpha = Math.max(0, 1 - a.elapsed / a.duration);
      }

      // Draw crisp Figma smart alignment redlines (capped for visual clarity & perf)
      if (guidesDrawn < maxGuides && boxAlpha > 0.15) {
        this.drawSmartGuides(ctx, layer, bx, by, bw, bh, boxAlpha);
        guidesDrawn++;
      }

      // Draw Figma selection bounding box + corner handles + W x H pill
      this.drawBoundingBox(ctx, a.color, a.textColor, bx, by, bw, bh, boxAlpha);
    }

    // Pass 2: Multiplayer agent cursors + name pills on top
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      if (a.opacity <= 0.02) continue;

      const cx = a.x - sx;
      const cy = a.y - sy;

      // Viewport culling with margin for name pill
      if (cx < -120 || cx > this.vw + 120 || cy < -60 || cy > this.vh + 60) {
        continue;
      }

      this.drawCursor(ctx, a, cx, cy);
    }
  }

  private drawSmartGuides(
    ctx: CanvasRenderingContext2D,
    layer: ScannedLayer,
    bx: number,
    by: number,
    bw: number,
    bh: number,
    alpha: number
  ): void {
    const sx = this.scrollX;
    const sy = this.scrollY;
    const ext = this.isMobile ? 22 : 34;

    ctx.save();
    ctx.strokeStyle = GUIDE_RED;
    ctx.lineWidth = 0.9;

    // Dashed active crosshair extensions from top-left and dragged corner
    ctx.globalAlpha = 0.5 * alpha;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    // Horizontal top guide left/right
    ctx.moveTo(Math.max(0, bx - ext), by);
    ctx.lineTo(Math.min(this.vw, bx + bw + ext), by);
    // Vertical left guide up/down
    ctx.moveTo(bx, Math.max(0, by - ext * 0.7));
    ctx.lineTo(bx, Math.min(this.vh, by + bh + ext * 0.7));
    ctx.stroke();

    // Solid smart-snap connections to aligned sibling layers in same section
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.78 * alpha;

    let snapHorizontalDone = false;
    let snapVerticalDone = false;

    for (let i = 0; i < this.layers.length; i++) {
      const other = this.layers[i];
      if (other.id === layer.id || other.sectionIndex !== layer.sectionIndex) {
        continue;
      }
      if (other.state === "pending") continue;

      const ox = other.x - sx;
      const oy = other.y - sy;
      if (oy + other.h < -80 || oy > this.vh + 80) continue;

      // Left-edge vertical alignment snap
      if (!snapVerticalDone && Math.abs(other.x - layer.x) <= 3) {
        const y1 = Math.min(by, oy);
        const y2 = Math.max(by + bh, oy + other.h);
        if (y2 - y1 < 520) {
          ctx.beginPath();
          ctx.moveTo(bx + 0.5, y1);
          ctx.lineTo(bx + 0.5, y2);
          ctx.stroke();

          // Distance measurement badge if cleanly separated vertically
          const gap = layer.y - (other.y + other.h);
          if (gap >= 10 && gap <= 120) {
            this.drawRedGapPill(
              ctx,
              bx + 4,
              oy + other.h + gap * 0.5,
              Math.round(gap),
              alpha
            );
          }
          snapVerticalDone = true;
        }
      }

      // Top-edge horizontal alignment snap (same row siblings like skills or 3-col cards)
      if (!snapHorizontalDone && Math.abs(other.y - layer.y) <= 3) {
        const x1 = Math.min(bx, ox);
        const x2 = Math.max(bx + bw, ox + other.w);
        if (x2 - x1 < this.vw) {
          ctx.beginPath();
          ctx.moveTo(x1, by + 0.5);
          ctx.lineTo(x2, by + 0.5);
          ctx.stroke();

          const gapRight = layer.x - (other.x + other.w);
          if (gapRight >= 8 && gapRight <= 96) {
            const midX = ox + other.w + gapRight * 0.5;
            const midY = by + Math.min(bh, other.h) * 0.5;
            ctx.beginPath();
            ctx.moveTo(ox + other.w, midY);
            ctx.lineTo(bx, midY);
            ctx.stroke();
            this.drawRedGapPill(ctx, midX, midY, Math.round(gapRight), alpha);
          }
          snapHorizontalDone = true;
        }
      }

      if (snapHorizontalDone && snapVerticalDone) break;
    }

    ctx.restore();
  }

  private drawRedGapPill(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    pxValue: number,
    alpha: number
  ): void {
    const label = String(pxValue);
    ctx.save();
    ctx.globalAlpha = 0.9 * alpha;
    ctx.font = "600 8.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    const tw = ctx.measureText(label).width;
    const pw = tw + 6;
    const ph = 12;
    const px = clamp(cx - pw * 0.5, 4, this.vw - pw - 4);
    const py = clamp(cy - ph * 0.5, 4, this.vh - ph - 4);

    ctx.fillStyle = GUIDE_RED;
    drawRoundedRectPath(ctx, px, py, pw, ph, 2.5, 2.5, 2.5, 2.5);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.textBaseline = "middle";
    ctx.fillText(label, px + 3, py + ph * 0.5 + 0.5);
    ctx.restore();
  }

  private drawBoundingBox(
    ctx: CanvasRenderingContext2D,
    color: string,
    textColor: string,
    x: number,
    y: number,
    w: number,
    h: number,
    alpha: number
  ): void {
    ctx.save();

    // Subtle tinted selection fill
    ctx.globalAlpha = 0.065 * alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);

    // Crisp Figma selection hairline
    ctx.globalAlpha = 0.9 * alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, Math.max(0, w - 1), Math.max(0, h - 1));

    // 4 delicate white-filled corner resize handles
    const hs = this.isMobile ? 3 : 3.75;
    const half = hs * 0.5;
    const corners: [number, number][] = [
      [x, y],
      [x + w, y],
      [x, y + h],
      [x + w, y + h],
    ];
    ctx.fillStyle = "#FFFFFF";
    for (let c = 0; c < 4; c++) {
      const [hx, hy] = corners[c];
      ctx.fillRect(hx - half, hy - half, hs, hs);
      ctx.strokeRect(hx - half, hy - half, hs, hs);
    }

    // Compact live dimension pill (W x H)
    if (w >= 18 && h >= 12) {
      const dimText = `${Math.round(w)} × ${Math.round(h)}`;
      const fontSize = this.isMobile ? 8.5 : 9;
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      const tw = ctx.measureText(dimText).width;
      const pillW = tw + 8;
      const pillH = this.isMobile ? 13 : 14.5;

      const pillX = clamp(x + (w - pillW) * 0.5, 8, this.vw - pillW - 8);
      // Place below box unless it would collide with the bottom HUD zone
      let pillY = y + h + 4.5;
      if (pillY + pillH > this.vh - 56) {
        pillY = Math.max(8, y - pillH - 4.5);
      }

      ctx.globalAlpha = 0.92 * alpha;
      ctx.fillStyle = color;
      drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 3, 3, 3, 3);
      ctx.fill();

      ctx.fillStyle = textColor;
      ctx.textBaseline = "middle";
      ctx.fillText(dimText, pillX + 4, pillY + pillH * 0.5 + 0.5);
    }

    ctx.restore();
  }

  private drawCursor(
    ctx: CanvasRenderingContext2D,
    agent: SwarmAgent,
    cx: number,
    cy: number
  ): void {
    // Compact pointer silhouette while keeping tag pills & bounding boxes crisp
    const ps = this.cursorScale * 0.65;

    ctx.save();
    ctx.globalAlpha = agent.opacity;

    // Authentic multiplayer Figma cursor pointer (scaled down for crisp swarm density)
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy + 16.5 * ps);
    ctx.lineTo(cx + 4.4 * ps, cy + 12.6 * ps);
    ctx.lineTo(cx + 8.1 * ps, cy + 19.2 * ps);
    ctx.lineTo(cx + 10.7 * ps, cy + 17.8 * ps);
    ctx.lineTo(cx + 7.2 * ps, cy + 11.4 * ps);
    ctx.lineTo(cx + 12.8 * ps, cy + 11.2 * ps);
    ctx.closePath();

    ctx.fillStyle = agent.color;
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 0.95;
    ctx.lineJoin = "round";
    ctx.stroke();

    // Compact name tag pill tucked cleanly beside the smaller pointer tip
    const pillH = this.labelPillHeight;
    const pillW = agent.labelWidth;
    const pillX = clamp(cx + 11.5 * ps + 1.5, 6, this.vw - pillW - 6);
    const pillY = clamp(cy + 13 * ps + 1, 6, this.vh - pillH - 6);

    ctx.fillStyle = agent.color;
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 2, 5.5, 5.5, 5.5);
    ctx.fill();

    ctx.font = `600 ${this.labelFontSize}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.fillStyle = agent.textColor;
    ctx.textBaseline = "middle";
    ctx.fillText(
      agent.name,
      pillX + (this.isMobile ? 4 : 5),
      pillY + pillH * 0.5 + 0.5
    );

    ctx.restore();
  }

  private emitHud(force = false): void {
    let activeAgents = 0;
    for (let i = 0; i < this.agents.length; i++) {
      const s = this.agents[i].status;
      if (s === "approaching" || s === "drawing" || s === "settling") {
        activeAgents++;
      }
    }

    const waitingForScroll =
      this.phase === "building" &&
      activeAgents === 0 &&
      this.builtCount < this.layers.length &&
      !this.hasReachedBottom;

    const key = `${this.agents.length}:${activeAgents}:${this.builtCount}:${this.layers.length}:${waitingForScroll}:${this.phase}`;
    if (!force && key === this.lastHudKey) return;
    this.lastHudKey = key;

    this.callbacks.onHudUpdate({
      totalAgents: this.agents.length,
      activeAgents,
      builtLayers: this.builtCount,
      totalLayers: this.layers.length,
      waitingForScroll,
      phase: this.phase,
    });
  }

  private tick = (now: number): void => {
    if (this.destroyed) return;

    const rawDt = now - this.lastFrameTime;
    this.lastFrameTime = now;
    // Clamp delta to prevent huge jumps after tab backgrounding
    const dt = Math.min(Math.max(rawDt, 1), 50);

    this.dispatchEligibleLayers(dt);
    const activeAgents = this.updateAgents(dt, now);

    // Check scroll-to-bottom + all layers built gate
    if (
      this.phase === "building" &&
      this.hasReachedBottom &&
      this.builtCount >= this.layers.length &&
      activeAgents === 0
    ) {
      this.beginCompletion();
    }

    // Power-saving idle frame throttle (~20fps when paused waiting for user to scroll)
    const isQuietIdle =
      this.phase === "building" &&
      activeAgents === 0 &&
      now - this.lastScrollTime > 1800;

    if (!isQuietIdle || now - this.lastIdleDrawTime >= 48) {
      this.lastIdleDrawTime = now;
      this.render();
    }

    this.emitHud();

    if (!this.destroyed) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };
}
