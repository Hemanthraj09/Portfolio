"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Github, ExternalLink, Play, Maximize2, X } from "lucide-react";
import type { Project } from "@/data/projects";

const emptySubscribe = () => () => {};

function getProjectsOrigin(): string {
  try {
    return window.sessionStorage.getItem("portfolio_projects_origin") || "/#projects";
  } catch {
    return "/#projects";
  }
}

interface ProjectClientProps {
  project: Project;
}

export default function ProjectClient({ project }: ProjectClientProps) {
  const backHref = useSyncExternalStore(
    emptySubscribe,
    getProjectsOrigin,
    () => "/#projects"
  );

  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    alt: string;
    caption?: string;
  } | null>(null);

  useEffect(() => {
    if (!lightboxImage) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImage(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxImage]);
  return (
    <main className="relative min-h-screen pt-24 pb-32">
      {/* Gradient decorations behind content */}
      <div className="pointer-events-none fixed right-0 top-1/4 z-0 h-[600px] w-[600px] rounded-full bg-accent/5 blur-[120px]" />
      <div className="pointer-events-none fixed bottom-1/4 left-0 z-0 h-[400px] w-[400px] rounded-full bg-accent-secondary/5 blur-[100px]" />

      <div className="relative z-10 mx-auto max-w-4xl px-6">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft size={18} />
            <span>Back to Projects</span>
          </Link>
        </motion.div>

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-12"
        >
          {/* Project Image */}
          {project.image && (
            <div className="relative mb-8 h-64 w-full overflow-hidden rounded-2xl border border-card-border bg-black md:h-80">
              <Image
                src={project.image}
                alt={project.title}
                fill
                className="object-contain"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
          )}

          {/* Title & Tags */}
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-accent">
            Project
          </p>
          <h1 className={`${project.subtitle ? "mb-2" : "mb-4"} text-3xl font-bold text-foreground md:text-4xl lg:text-5xl`}>
            {project.title}
          </h1>
          {project.subtitle && (
            <p className="mb-4 text-lg font-medium text-muted md:text-xl">
              {project.subtitle}
            </p>
          )}
          
          {/* Tags */}
          <div className="mb-6 flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-accent/10 px-4 py-1.5 text-sm font-medium text-accent"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-divider bg-transparent px-6 py-3 font-medium text-foreground transition-all hover:border-accent hover:text-accent"
              >
                <Github size={18} />
                View Source
              </a>
            )}
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-black transition-all hover:bg-accent-hover"
              >
                <ExternalLink size={18} />
                {project.liveLabel ?? "Live Demo"}
              </a>
            )}
          </div>
        </motion.div>

        {/* Description Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="mb-4 text-xl font-semibold text-foreground">About This Project</h2>
          
          {/* Highlighted Callout */}
          {project.highlight && (
            <div className="mb-6 rounded-xl border border-accent/30 bg-accent/10 p-4">
              <p className="font-medium text-accent">
                {project.highlight}
              </p>
            </div>
          )}
          
          <div className="space-y-4 text-lg leading-relaxed text-muted">
            {(project.fullDescription || project.description).split('\n').filter(Boolean).map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </motion.section>

        {/* Features Section */}
        {project.features && project.features.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mb-12"
          >
            <h2 className="mb-4 text-xl font-semibold text-foreground">Key Features</h2>
            <ul className="space-y-3">
              {project.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-accent" />
                  <span className="text-muted">{feature}</span>
                </li>
              ))}
            </ul>
          </motion.section>
        )}

        {/* Tech Stack Section */}
        {project.techDetails && project.techDetails.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mb-12"
          >
            <h2 className="mb-4 text-xl font-semibold text-foreground">Technology Stack</h2>
            <ul className="space-y-3">
              {project.techDetails.map((tech, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-accent-secondary" />
                  <span className="text-muted">{tech}</span>
                </li>
              ))}
            </ul>
          </motion.section>
        )}

        {/* System Architecture Section */}
        {project.architectureImage && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="mb-12"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">System Architecture</h2>
              <button
                type="button"
                onClick={() =>
                  setLightboxImage({
                    src: project.architectureImage!,
                    alt: `${project.title} system architecture diagram`,
                  })
                }
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-accent"
              >
                <Maximize2 size={15} />
                <span>Expand</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                setLightboxImage({
                  src: project.architectureImage!,
                  alt: `${project.title} system architecture diagram`,
                })
              }
              className="group relative block w-full overflow-hidden rounded-2xl border border-card-border bg-black text-left transition-colors hover:border-accent/40"
            >
              <img
                src={project.architectureImage}
                alt={`${project.title} system architecture diagram`}
                className="h-auto w-full object-contain transition-transform duration-300 group-hover:scale-[1.01]"
              />
            </button>
          </motion.section>
        )}

        {/* Project Gallery Section */}
        {project.gallery && project.gallery.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="mb-12"
          >
            <h2 className="mb-4 text-xl font-semibold text-foreground">
              {project.galleryTitle ?? "Project Gallery"}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {project.gallery.map((item, index) => {
                const isLead = index === 0 && project.gallery!.length % 2 === 1;
                return (
                  <button
                    key={item.src}
                    type="button"
                    onClick={() =>
                      setLightboxImage({
                        src: item.src,
                        alt: item.caption,
                        caption: item.caption,
                      })
                    }
                    className={`group flex flex-col overflow-hidden rounded-2xl border border-card-border bg-card-bg/50 text-left transition-colors hover:border-accent/40 ${
                      isLead ? "sm:col-span-2" : ""
                    }`}
                  >
                    <div
                      className={`relative w-full overflow-hidden bg-zinc-950 ${
                        isLead ? "max-h-[440px]" : "h-72"
                      }`}
                    >
                      <img
                        src={item.src}
                        alt={item.caption}
                        className={`w-full transition-transform duration-300 group-hover:scale-[1.02] ${
                          isLead ? "h-auto max-h-[440px] object-contain" : "h-full object-contain"
                        }`}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-divider px-4 py-3">
                      <p className="text-sm text-muted">{item.caption}</p>
                      <Maximize2 size={14} className="flex-shrink-0 text-muted transition-colors group-hover:text-accent" />
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* Video Demo Section */}
        {project.video && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mb-12"
          >
            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-foreground">
              <Play size={20} className="text-accent" />
              Video Demo
            </h2>
            <div
              className={`mx-auto overflow-hidden rounded-2xl border border-card-border bg-card-bg ${
                project.videoOrientation === "portrait" ? "max-w-sm" : "w-full"
              }`}
            >
              <video
                src={project.video}
                controls
                className="w-full"
                poster={project.image}
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </motion.section>
        )}
      </div>

      {/* Image Lightbox Modal (portaled above Navbar) */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {lightboxImage && (
              <motion.div
                key="image-modal"
                role="dialog"
                aria-modal="true"
                aria-label={lightboxImage.alt}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
                onClick={() => setLightboxImage(null)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="relative max-h-[92vh] max-w-6xl overflow-auto rounded-2xl border border-card-border bg-zinc-950 p-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxImage(null)}
                    className="absolute right-4 top-4 z-10 rounded-full bg-zinc-900/90 p-2 text-white transition-colors hover:bg-zinc-800 cursor-pointer"
                    aria-label="Close image preview"
                  >
                    <X size={18} />
                  </button>
                  <img
                    src={lightboxImage.src}
                    alt={lightboxImage.alt}
                    className="max-h-[84vh] w-auto rounded-xl"
                  />
                  {lightboxImage.caption && (
                    <p className="px-3 py-2 text-center text-sm text-muted">
                      {lightboxImage.caption}
                    </p>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </main>
  );
}
