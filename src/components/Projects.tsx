"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import ProjectCard from "./ProjectCard";
import { projects } from "@/data/projects";

interface FeaturedItemConfig {
  id: number;
  badge: string;
  metrics: string[];
  highlights: string[];
}

const FEATURED_ROWS: [FeaturedItemConfig[], FeaturedItemConfig[]] = [
  [
    {
      id: 6, // RiskGuard
      badge: "0.812 ROC-AUC",
      metrics: ["₹43.5k saved/1k", "p95 ~30ms", "LightGBM + SHAP"],
      highlights: [
        "Real-time calibrated return-risk scoring with isotonic LightGBM.",
        "Per-order Top-5 TreeSHAP explanations & analyst audit workflow.",
        "Cost-optimal verification threshold built for Razorpay AI Buildathon.",
      ],
    },
    {
      id: 9, // Project HALO
      badge: "Patent Pending",
      metrics: ["433 MHz LoRa", "62B Binary", "50 Hz PPG"],
      highlights: [
        "Dual-strap ESP32 arm + chest wearables linked over ESP-NOW & LoRa.",
        "Custom 50 Hz PPG beat detector, fall confirmation & CO TWA alerts.",
        "Live React command dashboard with Leaflet maps & P0/P1/P2 alerts.",
      ],
    },
  ],
  [
    {
      id: 2, // YouTube Data Analytics
      badge: "4.26M+ Records",
      metrics: ["5.5 GB Parquet", "1.6% 1d Error", "0.81 ROC-AUC"],
      highlights: [
        "PySpark ETL turns 5.5 GB (113 countries) into exact Parquet metrics.",
        "4-tab Streamlit dashboard with deduplicated views & click filters.",
        "Spark MLlib forecasts 1–3d view growth & persistence with 90% bands.",
      ],
    },
    {
      id: 3, // Visual Document Q&A
      badge: "Local RAG + Graph",
      metrics: ["Ollama phi3", "D3 Force Graph", "ChromaDB SSE"],
      highlights: [
        "100% local RAG pipeline with heading-aware PDF chunking & SSE chat.",
        "Interactive D3.js force-directed topic graph scored via PageRank.",
        "Async local LLM entity normalization without blocking retrieval.",
      ],
    },
  ],
];

export default function Projects() {
  const [hoveredRowIds, setHoveredRowIds] = useState<[number | null, number | null]>([
    null,
    null,
  ]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem("portfolio_projects_origin", "/#projects");
    } catch {
      // Ignore restricted storage
    }
  }, []);

  const setRowHover = (
    rowIdx: 0 | 1,
    projectId: number | null,
    targetEl?: HTMLElement | null
  ) => {
    // Allow expanding as soon as this card itself is built (only block while actively being drawn)
    if (projectId !== null && targetEl) {
      const layerState = targetEl
        .querySelector("[data-swarm-layer]")
        ?.getAttribute("data-swarm-layer");
      if (layerState === "pending" || layerState === "revealing") {
        return;
      }
    }
    setHoveredRowIds((prev) => {
      if (prev[rowIdx] === projectId) return prev;
      return rowIdx === 0 ? [projectId, prev[1]] : [prev[0], projectId];
    });
  };

  return (
    <section id="projects" className="relative overflow-hidden py-28 lg:py-32">
      {/* Top divider line */}
      <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-divider to-transparent" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.25, 0.4, 0.25, 1] as const }}
          className="mb-14 flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-accent">
              Portfolio
            </p>
            <h2 className="text-4xl font-bold text-foreground md:text-5xl lg:text-6xl">
              Projects
            </h2>
          </div>
          <p className="hidden max-w-md text-sm text-muted lg:block">
            Hover any project card to expand specs and key highlights to the right.
          </p>
        </motion.div>

        {/* 2 on top, 2 on bottom — classic portrait cards that unfold to the right on hover */}
        <div className="space-y-8">
          {FEATURED_ROWS.map((row, rowIndex) => {
            const rIdx = rowIndex as 0 | 1;
            const activeId = hoveredRowIds[rIdx];

            return (
              <div
                key={rowIndex}
                onPointerLeave={() => setRowHover(rIdx, null)}
                className="grid gap-8 md:grid-cols-2 lg:flex lg:items-stretch lg:justify-center lg:gap-7"
              >
                {row.map((cfg, colIndex) => {
                  const project = projects.find((p) => p.id === cfg.id);
                  if (!project) return null;

                  const isExpanded = activeId === project.id;
                  const isSiblingHovered = activeId !== null && !isExpanded;

                  return (
                    <div
                      key={project.id}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "touch") {
                          setRowHover(rIdx, project.id, e.currentTarget);
                        }
                      }}
                      onPointerMove={(e) => {
                        if (e.pointerType !== "touch" && activeId !== project.id) {
                          setRowHover(rIdx, project.id, e.currentTarget);
                        }
                      }}
                      className={`transition-opacity duration-300 ${
                        isSiblingHovered ? "lg:opacity-70" : "opacity-100"
                      }`}
                    >
                      <ProjectCard
                        project={project}
                        index={rowIndex * 2 + colIndex}
                        expandOnHover
                        expanded={isExpanded}
                        badge={cfg.badge}
                        metrics={cfg.metrics}
                        highlights={cfg.highlights}
                        className="h-full"
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* View All Projects Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-16 flex justify-center"
        >
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2 rounded-full border border-divider bg-black/40 px-8 py-4 font-medium text-foreground backdrop-blur-sm transition-all duration-300 hover:border-accent hover:text-accent"
          >
            View all {projects.length} projects
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </div>

      {/* Bottom gradient glow */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-[300px] w-[800px] -translate-x-1/2 rounded-full bg-accent-secondary/5 blur-[150px]" />
    </section>
  );
}
