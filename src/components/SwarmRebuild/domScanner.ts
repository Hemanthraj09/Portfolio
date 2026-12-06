export type LayerState = "pending" | "claimed" | "revealing" | "built";

export type LayerKind =
  | "heading"
  | "text"
  | "button"
  | "badge"
  | "card"
  | "field"
  | "footer"
  | "group";

export interface ScannedLayer {
  id: number;
  el: HTMLElement;
  kind: LayerKind;
  sectionIndex: number;
  /** Document-space geometry */
  x: number;
  y: number;
  w: number;
  h: number;
  state: LayerState;
  agentId: number | null;
}

export interface ScanResult {
  layers: ScannedLayer[];
  hosts: HTMLElement[];
}

const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "SVG",
  "CANVAS",
  "PATH",
  "BR",
  "HR",
  "IMG",
]);

function isDecorativeOrHidden(el: HTMLElement): boolean {
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.getAttribute("aria-hidden") === "true") return true;
  if (el.classList.contains("pointer-events-none")) return true;
  // Skip centered floating decorative cues (e.g. hero scroll indicator)
  if (
    el.classList.contains("absolute") &&
    el.classList.contains("-translate-x-1/2")
  ) {
    return true;
  }
  const style = window.getComputedStyle(el);
  if (style.display === "none") return true;
  return false;
}

function classifyAtomicTarget(
  el: HTMLElement,
  inFooter: boolean
): LayerKind | null {
  // 0. Explicit semantic target markers (Hero Systems Console, Impact Strip, Timeline cards)
  const explicitTarget = el.getAttribute("data-swarm-target");
  if (
    explicitTarget === "card" ||
    explicitTarget === "group" ||
    explicitTarget === "badge" ||
    explicitTarget === "button" ||
    explicitTarget === "heading" ||
    explicitTarget === "text" ||
    explicitTarget === "field" ||
    explicitTarget === "footer"
  ) {
    return explicitTarget;
  }

  const tag = el.tagName;

  // 1. Project / Certification cards (complete card units)
  if (
    tag === "DIV" &&
    el.classList.contains("group") &&
    (el.classList.contains("rounded-2xl") ||
      el.classList.contains("rounded-xl")) &&
    el.classList.contains("border") &&
    el.querySelector("h3") !== null
  ) {
    return "card";
  }

  // 2. Skill badges (rounded pill divs with icon + skill label)
  if (
    tag === "DIV" &&
    el.classList.contains("rounded-xl") &&
    el.classList.contains("border") &&
    el.classList.contains("items-center") &&
    el.querySelector("h1, h2, h3, h4, p") === null &&
    el.textContent &&
    el.textContent.trim().length > 0
  ) {
    return "badge";
  }

  // 3. Icon-only social link rows (e.g. Intro GitHub / LinkedIn / Email row)
  if (
    tag === "DIV" &&
    el.classList.contains("flex") &&
    el.children.length >= 2 &&
    el.children.length <= 6
  ) {
    const children = Array.from(el.children);
    const allIconLinks = children.every(
      (child) =>
        child.tagName === "A" &&
        (child.textContent?.trim().length ?? 0) === 0 &&
        child.querySelector("svg") !== null
    );
    if (allIconLinks) {
      return "group";
    }
  }

  // 4. Education / info bar with border-t and icon + span (About section)
  if (
    tag === "DIV" &&
    el.classList.contains("border-t") &&
    el.querySelector("svg") !== null &&
    el.querySelector("span") !== null &&
    el.querySelector("h1, h2, h3, p, form") === null
  ) {
    return "group";
  }

  // 5. Contact form field groups (label + input / textarea)
  if (
    tag === "DIV" &&
    el.parentElement?.tagName === "FORM" &&
    el.querySelector("input, textarea") !== null
  ) {
    return "field";
  }

  // 6. Interactive buttons & standalone links
  if (tag === "BUTTON" || tag === "A") {
    return inFooter ? "footer" : "button";
  }

  // 7. Headings
  if (tag === "H1" || tag === "H2" || tag === "H3" || tag === "H4") {
    return "heading";
  }

  // 8. Paragraphs
  if (tag === "P") {
    return inFooter ? "footer" : "text";
  }

  return null;
}

/**
 * Scans `<main>` on the home page for semantic UI layers, neutralizes
 * ancestor Framer Motion hidden/offset styles cleanly during build, and
 * caches document-space geometry in a single batched read pass.
 */
export function scanPortfolioLayers(main: HTMLElement): ScanResult {
  const candidates: Array<{
    el: HTMLElement;
    kind: LayerKind;
    sectionIndex: number;
  }> = [];

  const topChildren = Array.from(main.children).filter(
    (n): n is HTMLElement => n instanceof HTMLElement
  );

  const walk = (node: HTMLElement, sectionIndex: number, inFooter: boolean) => {
    if (isDecorativeOrHidden(node)) return;

    const kind = classifyAtomicTarget(node, inFooter);
    if (kind !== null) {
      candidates.push({ el: node, kind, sectionIndex });
      return; // Do not recurse into atomic targets (prevents nested hiding & protects inner hover overlays)
    }

    const children = node.children;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (child instanceof HTMLElement) {
        walk(child, sectionIndex, inFooter);
      }
    }
  };

  topChildren.forEach((sectionEl, idx) => {
    const isFooter = sectionEl.tagName === "FOOTER";
    walk(sectionEl, idx, isFooter);
  });

  // Collect only Framer Motion ancestor hosts (those with inline style opacity/transform)
  // so plain Tailwind wrappers (e.g. hover-dimming containers) keep their native styles
  const hostSet = new Set<HTMLElement>();
  for (const { el } of candidates) {
    let parent = el.parentElement;
    while (parent && parent !== main) {
      const inlineStyle = parent.getAttribute("style");
      if (
        inlineStyle &&
        (inlineStyle.includes("opacity") || inlineStyle.includes("transform"))
      ) {
        hostSet.add(parent);
      }
      parent = parent.parentElement;
    }
  }
  const hosts = Array.from(hostSet);

  // Batch WRITE: mark hosts and hide targets BEFORE reading rects
  for (const host of hosts) {
    host.setAttribute("data-swarm-host", "true");
  }
  for (const { el } of candidates) {
    el.setAttribute("data-swarm-layer", "pending");
  }

  // Switch root class from preboot -> active so CSS neutralizes Framer Motion transforms
  const root = document.documentElement;
  root.classList.add("swarm-active");
  root.classList.remove("swarm-preboot");

  // Batch READ: single geometry pass with zero transform drift
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;
  const layers: ScannedLayer[] = [];

  for (let i = 0; i < candidates.length; i++) {
    const { el, kind, sectionIndex } = candidates[i];
    const rect = el.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 8) {
      el.removeAttribute("data-swarm-layer");
      continue;
    }
    layers.push({
      id: layers.length,
      el,
      kind,
      sectionIndex,
      x: rect.left + scrollX,
      y: rect.top + scrollY,
      w: rect.width,
      h: rect.height,
      state: "pending",
      agentId: null,
    });
  }

  // Sort strictly top-to-bottom (row-bucketed), then left-to-right
  layers.sort((a, b) => {
    if (a.sectionIndex !== b.sectionIndex) {
      return a.sectionIndex - b.sectionIndex;
    }
    const rowDiff = Math.round(a.y / 18) - Math.round(b.y / 18);
    if (rowDiff !== 0) return rowDiff;
    return a.x - b.x;
  });

  // Re-index ids after sort
  for (let i = 0; i < layers.length; i++) {
    layers[i].id = i;
  }

  return { layers, hosts };
}

/**
 * Re-measures cached document-space bounds in a single batched read pass
 * (called on width resize or font load, never inside RAF).
 */
export function remeasureLayers(layers: ScannedLayer[]): void {
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;
  for (let i = 0; i < layers.length; i++) {
    const layer = layers[i];
    const rect = layer.el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      layer.x = rect.left + scrollX;
      layer.y = rect.top + scrollY;
      layer.w = rect.width;
      layer.h = rect.height;
    }
  }
}

/**
 * Cleanly removes all Swarm DOM attributes and root classes so the portfolio
 * returns to its completely native state.
 */
export function cleanupSwarmDom(
  layers: ScannedLayer[],
  hosts: HTMLElement[]
): void {
  const root = document.documentElement;
  root.classList.remove("swarm-active");
  root.classList.remove("swarm-preboot");

  for (let i = 0; i < layers.length; i++) {
    layers[i].el.removeAttribute("data-swarm-layer");
  }
  for (let i = 0; i < hosts.length; i++) {
    hosts[i].removeAttribute("data-swarm-host");
  }
}
