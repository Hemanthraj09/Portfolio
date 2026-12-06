"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Award, ExternalLink, X } from "lucide-react";
import { Certification } from "@/data/certifications";

interface CertificationCardProps {
  certification: Certification;
  index: number;
}

export default function CertificationCard({ certification, index }: CertificationCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Encode image paths for URLs with spaces/special characters
  const encodedFullPath = encodeURI(certification.image);
  const encodedThumbPath = encodeURI(certification.thumbnail ?? certification.image);

  useEffect(() => {
    if (!showModal) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showModal]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    node.style.setProperty("--my", `${e.clientY - rect.top}px`);
    node.style.setProperty("--spot-opacity", "1");
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    setIsHovered(true);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    const node = cardRef.current;
    if (node) {
      node.style.setProperty("--spot-opacity", "0");
    }
  };

  const categoryColors: Record<string, string> = {
    course: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    hackathon: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    leadership: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  };

  const categoryLabels: Record<string, string> = {
    course: "Course",
    hackathon: "Hackathon",
    leadership: "Leadership & Participation",
  };

  return (
    <>
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        className="spotlight-card group relative overflow-hidden rounded-xl border border-divider bg-zinc-900/55 backdrop-blur-sm transition-all duration-300 hover:border-accent/50 hover:shadow-lg hover:shadow-accent/10"
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        {/* Certificate Thumbnail */}
        <button
          type="button"
          className="relative block aspect-[4/3] w-full overflow-hidden bg-zinc-800 cursor-pointer text-left"
          onClick={() => setShowModal(true)}
          aria-label={`View ${certification.title} certificate`}
        >
          <img
            src={encodedThumbPath}
            alt={certification.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Hover overlay (desktop pointer only) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <span className="flex items-center gap-2 text-sm font-medium text-white">
              <ExternalLink size={16} />
              View Certificate
            </span>
          </motion.div>
        </button>

        {/* Content */}
        <div className="p-5">
          <span className={`mb-3 inline-block rounded-full border px-3 py-1 text-xs font-medium ${categoryColors[certification.category]}`}>
            {categoryLabels[certification.category]}
          </span>

          <h3 className="mb-2 line-clamp-1 text-lg font-semibold text-foreground transition-colors group-hover:text-accent">
            {certification.title}
          </h3>

          <div className="flex items-center justify-between text-sm text-muted">
            <span className="flex items-center gap-1.5">
              <Award size={14} className="text-accent" />
              {certification.issuer}
            </span>
            <span>{certification.date}</span>
          </div>
        </div>
      </motion.div>

      {/* Portal modal to document.body so it sits cleanly above the fixed z-50 Navbar */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {showModal && (
              <motion.div
                key="certificate-modal"
                role="dialog"
                aria-modal="true"
                aria-label={`${certification.title} certificate`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
                onClick={() => setShowModal(false)}
              >
                <motion.div
                  initial={{ scale: 0.94, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.94, opacity: 0 }}
                  className="relative max-h-[92vh] max-w-5xl overflow-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-2 shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900/90 text-white transition-colors hover:bg-zinc-800 cursor-pointer"
                    aria-label="Close certificate preview"
                  >
                    <X size={18} />
                  </button>
                  <img
                    src={encodedFullPath}
                    alt={certification.title}
                    className="max-h-[86vh] w-auto rounded-xl"
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
