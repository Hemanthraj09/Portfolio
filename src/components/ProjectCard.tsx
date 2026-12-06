"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Github, ExternalLink, ArrowUpRight, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/data/projects";

interface ProjectCardProps {
  project: Project;
  index: number;
  expandOnHover?: boolean;
  expanded?: boolean;
  badge?: string;
  metrics?: string[];
  highlights?: string[];
  className?: string;
}

export default function ProjectCard({
  project,
  index,
  expandOnHover = false,
  expanded = false,
  badge,
  metrics,
  highlights,
  className = "",
}: ProjectCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [hovered, setHovered] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const hasVideo = Boolean(project.video);
  const drawerPoints =
    highlights && highlights.length > 0
      ? highlights
      : (project.features ?? []).slice(0, 3);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const node = cardRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    node.style.setProperty("--mx", `${x}px`);
    node.style.setProperty("--my", `${y}px`);
    node.style.setProperty("--spot-opacity", "1");

    // Subtle lift/tilt only on non-expanding grid cards once built
    const layerState = node.getAttribute("data-swarm-layer");
    if (
      !expandOnHover &&
      layerState !== "pending" &&
      layerState !== "revealing"
    ) {
      const rx = (y / rect.height - 0.5) * -3.5;
      const ry = (x / rect.width - 0.5) * 3.5;
      node.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
    }
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    setHovered(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Ignore autoplay interruption
      });
    }
  };

  const handlePointerLeave = () => {
    setHovered(false);
    const node = cardRef.current;
    if (node) {
      node.style.setProperty("--spot-opacity", "0");
      node.style.transform = "";
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.55,
        delay: index * 0.08,
        ease: [0.25, 0.4, 0.25, 1] as const,
      }}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`spotlight-card group relative flex overflow-hidden rounded-2xl border border-card-border bg-card-bg/65 backdrop-blur-sm transition-[border-color,box-shadow] duration-300 ease-out hover:border-accent/40 hover:shadow-2xl hover:shadow-accent/10 ${
        expandOnHover ? "flex-row" : "flex-col"
      } ${className}`}
    >
      {/* Primary Portrait Card Column (unchanged classic card silhouette) */}
      <div
        className={`relative z-10 flex flex-col ${
          expandOnHover ? "w-full shrink-0 lg:w-[340px] xl:w-[375px]" : "w-full flex-1"
        }`}
      >
        {/* Project Image + lazy hover Video preview */}
        <div className="relative h-52 w-full overflow-hidden bg-gradient-to-br from-zinc-900 to-black">
          <Link
            href={`/projects/${project.id}`}
            aria-label={`Explore ${project.title}`}
            className="absolute inset-0 z-0 block"
          >
            {project.image ? (
              <Image
                src={project.image}
                alt={project.title}
                fill
                className={`object-cover transition-all duration-500 group-hover:scale-105 ${
                  hovered && videoReady ? "opacity-0" : "opacity-100"
                }`}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-6xl font-bold text-zinc-800 transition-all duration-500 group-hover:scale-110 group-hover:text-accent/20">
                  {project.title.charAt(0)}
                </span>
              </div>
            )}

            {/* Lazy-mounted hover video preview (zero bandwidth until hovered) */}
            {hasVideo && (hovered || videoReady) && (
              <video
                ref={videoRef}
                src={project.video}
                muted
                loop
                playsInline
                autoPlay={hovered}
                preload="metadata"
                onCanPlay={() => setVideoReady(true)}
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                  hovered && videoReady ? "opacity-100" : "opacity-0"
                }`}
              />
            )}

            {/* Subtle gradient overlay on hover */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          </Link>

          {/* Minimal hover demo indicator only when project has video */}
          {hasVideo && (
            <span className="absolute left-3.5 top-3.5 z-10 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/65 px-2.5 py-0.5 font-mono text-[10px] font-medium text-zinc-200 opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
              <Play size={9} className="fill-current text-accent" />
              {hovered && videoReady ? "Playing" : "Demo"}
            </span>
          )}

          {/* Quick actions - always visible on mobile, hover-reveal on desktop */}
          <div className="absolute bottom-3.5 right-3.5 z-10 flex gap-2 opacity-100 transition-all duration-300 md:opacity-0 md:group-hover:opacity-100">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub repository`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-all hover:bg-accent hover:text-black"
              >
                <Github size={16} />
              </a>
            )}
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live link`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-all hover:bg-accent hover:text-black"
              >
                <ExternalLink size={16} />
              </a>
            )}
          </div>
        </div>

        {/* Classic Clean Card Body */}
        <div className="flex flex-1 flex-col p-6">
          <h3 className="mb-3 text-lg font-semibold text-foreground transition-colors group-hover:text-accent">
            <Link href={`/projects/${project.id}`} className="focus:outline-none">
              {project.title}
            </Link>
          </h3>

          <p className="mb-5 flex-1 text-sm leading-relaxed text-muted line-clamp-2">
            {project.description}
          </p>

          {/* Tags */}
          <div className={`flex flex-wrap gap-2 ${expandOnHover ? "mb-5 lg:mb-0" : "mb-5"}`}>
            {project.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-divider px-3 py-1 text-xs font-medium text-muted transition-colors group-hover:bg-accent/10 group-hover:text-accent"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Mobile / non-expanding card footer (hidden on desktop hover-expand cards where drawer has Explore) */}
          <div
            className={`items-center justify-end border-t border-divider pt-5 ${
              expandOnHover ? "flex lg:hidden" : "flex"
            }`}
          >
            <Link
              href={`/projects/${project.id}`}
              className="flex items-center gap-1 text-sm font-medium text-accent transition-all hover:gap-2"
            >
              <span>Explore</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* Right-Expanding Details Panel (Desktop hover only, slides smoothly to the right) */}
      {expandOnHover && (
        <div
          aria-hidden={!expanded}
          inert={!expanded}
          className={`relative z-10 hidden overflow-hidden border-l border-zinc-800/80 bg-zinc-950/90 transition-[width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:block ${
            expanded
              ? "w-[270px] opacity-100 xl:w-[310px]"
              : "w-0 border-l-0 opacity-0"
          }`}
        >
          {/* Fixed inner width prevents text wrapping/jitter during expand animation */}
          <div className="flex h-full w-[270px] flex-col justify-between p-6 xl:w-[310px]">
            <div className="space-y-4">
              {/* Header + Highlight Badge */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
                  Overview &amp; Specs
                </span>
                {badge && (
                  <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-accent">
                    {badge}
                  </span>
                )}
              </div>

              {/* Key Engineering Metrics */}
              {metrics && metrics.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {metrics.map((metric) => (
                    <span
                      key={metric}
                      className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 font-mono text-[10.5px] text-zinc-200"
                    >
                      {metric}
                    </span>
                  ))}
                </div>
              )}

              {/* Key Highlights */}
              {drawerPoints.length > 0 && (
                <ul className="space-y-2.5 pt-1">
                  {drawerPoints.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-xs leading-relaxed text-zinc-300"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Bottom Actions inside expanded drawer */}
            <div className="flex items-center justify-between border-t border-zinc-800/80 pt-4">
              {project.github ? (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
                >
                  <Github size={14} />
                  <span>Source</span>
                </a>
              ) : (
                <span />
              )}
              <Link
                href={`/projects/${project.id}`}
                className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent transition-all hover:bg-accent hover:text-black"
              >
                <span>Explore</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
