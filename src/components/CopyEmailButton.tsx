"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

const EMAIL = "hemanthrajmv@gmail.com";

interface CopyEmailButtonProps {
  compact?: boolean;
  className?: string;
}

export default function CopyEmailButton({
  compact = false,
  className = "",
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-2 rounded-full border transition-all duration-200 cursor-pointer ${
        copied
          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400"
          : "border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-accent/50 hover:text-white"
      } ${compact ? "px-3 py-1.5 text-xs" : "px-3.5 py-2 text-xs"} ${className}`}
      aria-label={copied ? "Email copied to clipboard" : `Copy ${EMAIL}`}
    >
      {copied ? <Check size={13} /> : <Copy size={13} className="text-accent" />}
      <span className="font-mono">
        {copied ? "Copied email!" : EMAIL}
      </span>
    </button>
  );
}
