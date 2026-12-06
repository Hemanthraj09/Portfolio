"use client";

import { FileText } from "lucide-react";
import { openResumeModal } from "./ResumeModal";

export default function HeroJavaCard() {
  return (
    <div
      data-swarm-target="card"
      className="relative overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-950/90 shadow-2xl shadow-black/70 backdrop-blur-md"
    >
      {/* Subtle top coral-indigo hairline */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent" />

      {/* IDE Window Chrome */}
      <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-900/65 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
          <span className="ml-2 font-mono text-xs font-medium text-zinc-200">
            Hemanth.java
          </span>
        </div>

        <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-accent">
          Java 21
        </span>
      </div>

      {/* Syntax-Highlighted Java Code */}
      <div className="overflow-x-auto px-4 py-4 font-mono text-[12px] leading-[1.7] sm:px-5 sm:py-5 sm:text-[12.5px]">
        <pre className="m-0 text-zinc-300">
          <code>
            <Line num={1}>
              <span className="text-indigo-400">public class</span>{" "}
              <span className="text-amber-300">Hemanth</span>{" "}
              <span className="text-zinc-500">{"{"}</span>
            </Line>
            <Line num={2}>
              {"  "}
              <span className="text-sky-300">String</span> status{" "}
              <span className="text-zinc-500">=</span>{" "}
              <span className="text-emerald-400">&quot;CS Undergrad · Aspiring SDE&quot;</span>
              <span className="text-zinc-500">;</span>
            </Line>
            <Line num={3}>
              {"  "}
              <span className="text-sky-300">String</span> college{" "}
              <span className="text-zinc-500">=</span>{" "}
              <span className="text-emerald-400">&quot;BMSCE &apos;27 (CS - DS)&quot;</span>
              <span className="text-zinc-500">;</span>
            </Line>
            <Line num={4}>
              {"  "}
              <span className="text-sky-300">String</span>
              <span className="text-zinc-500">[]</span> focus{" "}
              <span className="text-zinc-500">=</span>{" "}
              <span className="text-zinc-500">{"{"}</span>{" "}
              <span className="text-emerald-400">&quot;SDE&quot;</span>
              <span className="text-zinc-500">,</span>{" "}
              <span className="text-emerald-400">&quot;Backend&quot;</span>
              <span className="text-zinc-500">,</span>{" "}
              <span className="text-emerald-400">&quot;ML &amp; Data&quot;</span>{" "}
              <span className="text-zinc-500">{"};"}</span>
            </Line>
            <Line num={5}>
              {"  "}
              <span className="text-sky-300">String</span>
              <span className="text-zinc-500">[]</span> stack{" "}
              <span className="text-zinc-500">=</span>{" "}
              <span className="text-zinc-500">{"{"}</span>{" "}
              <span className="text-accent">&quot;Java&quot;</span>
              <span className="text-zinc-500">,</span>{" "}
              <span className="text-emerald-400">&quot;Python&quot;</span>
              <span className="text-zinc-500">,</span>{" "}
              <span className="text-emerald-400">&quot;FastAPI&quot;</span>
              <span className="text-zinc-500">,</span>{" "}
              <span className="text-emerald-400">&quot;SQL&quot;</span>{" "}
              <span className="text-zinc-500">{"};"}</span>
            </Line>
            <Line num={6}>{" "}</Line>
            <Line num={7}>
              {"  "}
              <span className="text-sky-300">List</span>
              <span className="text-zinc-500">&lt;</span>
              <span className="text-sky-300">String</span>
              <span className="text-zinc-500">&gt;</span> highlights{" "}
              <span className="text-zinc-500">=</span>{" "}
              <span className="text-sky-300">List</span>
              <span className="text-zinc-500">.</span>
              <span className="text-amber-200">of</span>
              <span className="text-zinc-500">(</span>
            </Line>
            <Line num={8}>
              {"    "}
              <span className="text-emerald-400">&quot;Project HALO (Patent Pending)&quot;</span>
              <span className="text-zinc-500">,</span>
            </Line>
            <Line num={9}>
              {"    "}
              <span className="text-emerald-400">&quot;Amazon ML&apos;26 — Rank #677&quot;</span>
              <span className="text-zinc-500">,</span>
            </Line>
            <Line num={10}>
              {"    "}
              <span className="text-emerald-400">&quot;Razorpay Buildathon — RiskGuard&quot;</span>
            </Line>
            <Line num={11}>
              {"  "}
              <span className="text-zinc-500">);</span>
            </Line>
            <Line num={12}>{" "}</Line>
            <Line num={13}>
              {"  "}
              <span className="text-indigo-400">boolean</span>{" "}
              <span className="text-amber-200">openToOpportunities</span>
              <span className="text-zinc-500">()</span>{" "}
              <span className="text-zinc-500">{"{"}</span>
            </Line>
            <Line num={14}>
              {"    "}
              <span className="text-indigo-400">return</span>{" "}
              <span className="text-accent">true</span>
              <span className="text-zinc-500">;</span>
            </Line>
            <Line num={15}>
              {"  "}
              <span className="text-zinc-500">{"}"}</span>
            </Line>
            <Line num={16}>
              <span className="text-zinc-500">{"}"}</span>
            </Line>
          </code>
        </pre>
      </div>

      {/* IDE Status Bar */}
      <div className="flex items-center justify-between border-t border-zinc-800/80 bg-zinc-900/45 px-4 py-2.5 text-[11px] text-zinc-400">
        <span className="flex items-center gap-2 font-mono">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          UTF-8 · Java · Bengaluru
        </span>
        <button
          type="button"
          onClick={openResumeModal}
          className="inline-flex items-center gap-1.5 font-medium text-accent transition-colors hover:text-accent-hover cursor-pointer"
        >
          <FileText size={12} />
          Preview Resume
        </button>
      </div>
    </div>
  );
}

function Line({ num, children }: { num: number; children: React.ReactNode }) {
  return (
    <div className="flex">
      <span
        aria-hidden="true"
        className="mr-4 inline-block w-5 shrink-0 select-none text-right text-zinc-600"
      >
        {num}
      </span>
      <span className="whitespace-pre">{children}</span>
    </div>
  );
}
