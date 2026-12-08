"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, ExternalLink, FileText, X } from "lucide-react";

const RESUME_EVENT = "portfolio:open-resume";

export function openResumeModal(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(RESUME_EVENT));
  }
}

export default function ResumeModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    window.addEventListener(RESUME_EVENT, handleOpen);
    return () => window.removeEventListener(RESUME_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="resume-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Resume Preview"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] as const }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl shadow-black/80"
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-900/70 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/35 bg-accent/10 text-accent">
                  <FileText size={16} />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Hemanth Raj — Resume
                  </h3>
                  <p className="font-mono text-[11px] text-zinc-400">
                    HemanthRaj.pdf
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/HemanthRaj.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
                >
                  <ExternalLink size={13} />
                  <span className="hidden sm:inline">New Tab</span>
                </a>
                <a
                  href="/HemanthRaj.pdf"
                  download="HemanthRaj.pdf"
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-black transition-colors hover:bg-accent-hover"
                >
                  <Download size={13} />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close resume preview"
                  className="ml-1 flex h-8 w-8 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors hover:border-zinc-600 hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* PDF Preview Frame */}
            <div className="relative flex-1 bg-zinc-950">
              <iframe
                src="/HemanthRaj.pdf#view=FitH"
                title="Hemanth Raj Resume PDF"
                className="h-full w-full border-0"
              />
              {/* Mobile helper footer in case mobile browser restricts inline PDF iframes */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/90 via-black/40 to-transparent p-3 sm:hidden">
                <a
                  href="/HemanthRaj.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900/95 px-4 py-2 text-xs font-medium text-white shadow-lg"
                >
                  <ExternalLink size={13} className="text-accent" />
                  Tap to open PDF fullscreen
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
