"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import {
  ArrowUpRight,
  Bot,
  Cpu,
  GraduationCap,
  ShieldCheck,
  TrendingUp,
  Trophy,
} from "lucide-react";

const HACKATHONS = [
  {
    organizer: "HackerRank · Dec 2026 AI Agent Challenge",
    badge: "Rank #289 / 4,459",
    title: "HackerRank Orchestrate",
    description:
      "Built a hybrid tool-loop AI agent and independent evaluator allocating ad budgets across 30 client campaigns (500 scored requests) — combining cutoff-safe SQLite ledgers, A/B test analysis, multimodal VLM creative inspection, exact constraint optimization, and in-loop verifier self-repair (0/500 failures).",
    icon: Bot,
    accent: "text-amber-300 border-amber-500/40 bg-amber-500/10",
  },
  {
    organizer: "Amazon · 72h National Hackathon",
    badge: "Rank #677 · Top 1,000",
    title: "Amazon ML Challenge",
    description:
      "Multi-country business entity resolution across 10M+ records with Team Genovate — combining IDF blocking, 2-stage LightGBM, a fine-tuned multilingual-e5 cross-encoder, and Poisson-binomial DP to reach 0.9841 macro F0.5.",
    projectHref: "/projects/8",
    icon: Trophy,
    accent: "text-indigo-300 border-indigo-500/40 bg-indigo-500/10",
  },
  {
    organizer: "Razorpay · Track 02 Loss Detection",
    badge: "0.812 ROC-AUC",
    title: "Razorpay AI Buildathon — RiskGuard",
    description:
      "Built a real-time e-commerce return-risk scoring & decisioning engine with isotonic-calibrated LightGBM, TreeSHAP explanations, and a cost-optimal threshold saving ₹43,521 per 1,000 orders.",
    projectHref: "/projects/6",
    icon: ShieldCheck,
    accent: "text-accent border-accent/40 bg-accent/10",
  },
  {
    organizer: "VISA × Shaastra, IIT Madras",
    badge: "24h AI Sprint",
    title: "VISA 24Hrs AI Hackathon",
    description:
      "Competed as Team Genovate in the 24-hour AI hackathon hosted by Shaastra at IIT Madras, designing and shipping a working AI solution under an intensive 24-hour sprint.",
    icon: Cpu,
    accent: "text-sky-300 border-sky-400/40 bg-sky-400/10",
  },
  {
    organizer: "Cisco Global Supply Chain Champions League",
    badge: "Rank #21 in College",
    title: "Cisco Forecast League (CFL)",
    description:
      "Competed in Cisco's Central Forecasting & Transformation league on real-world demand forecasting and analytical modeling, finishing Rank #21 in college.",
    icon: TrendingUp,
    accent: "text-emerald-300 border-emerald-500/40 bg-emerald-500/10",
  },
];

export default function About() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 82%", "end 60%"],
  });
  const railScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="about" className="relative overflow-hidden bg-zinc-950/50 py-28 lg:py-32">
      {/* Top divider */}
      <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-divider to-transparent" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Narrative + Education */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, ease: [0.25, 0.4, 0.25, 1] as const }}
            className="lg:col-span-5"
          >
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-accent">
              About Me
            </p>
            <h2 className="mb-8 text-3xl font-bold text-foreground md:text-4xl lg:text-5xl">
              Background
            </h2>

            <div className="space-y-5 text-sm leading-relaxed text-muted sm:text-base">
              <p>
                I&apos;m a Computer Science (Data Science) undergraduate at BMS College of Engineering,
                graduating in 2027, with a strong interest in{" "}
                <span className="font-medium text-foreground">
                  working with data and building intelligent systems
                </span>
                . What truly drives me is the desire to understand how things work at a fundamental
                level.
              </p>

              <p>
                Rather than jumping straight to conclusions, I focus on the concepts, assumptions, and
                logic behind models, algorithms, and data-driven decisions. This approach helps me
                build solutions that are not only effective but also{" "}
                <span className="text-accent">interpretable and reliable</span>.
              </p>

              <p>
                I enjoy exploring datasets, performing exploratory data analysis, and experimenting
                with machine learning models to uncover patterns and insights—and testing those
                skills in competitive hackathons.
              </p>
            </div>

            {/* Education Callout */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: 0.15 }}
              data-swarm-target="group"
              className="mt-9 rounded-xl border border-zinc-800/90 bg-zinc-900/50 p-4 backdrop-blur-sm"
            >
              <div className="flex items-start gap-3 text-sm text-zinc-300">
                <GraduationCap size={20} className="mt-0.5 shrink-0 text-accent" />
                <div>
                  <p className="font-medium text-white">
                    B.E. Computer Science (Data Science)
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    BMS College of Engineering · Graduating 2027
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: Scroll-Illuminated Hackathons & Competitions Timeline */}
          <div className="lg:col-span-7">
            <div className="mb-6 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                Hackathons &amp; Competitions
              </p>
              <span className="font-mono text-[11px] text-zinc-500">
                Latest → Earlier
              </span>
            </div>

            <div ref={timelineRef} className="relative">
              {/* Static track line */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-4 left-[15px] top-3 w-px bg-zinc-800/90"
              />
              {/* Scroll-drawn luminous progress line */}
              <motion.div
                aria-hidden="true"
                style={{ scaleY: railScaleY, transformOrigin: "top" }}
                className="pointer-events-none absolute bottom-4 left-[15px] top-3 w-px bg-gradient-to-b from-accent via-accent-secondary to-emerald-400"
              />

              <div className="space-y-5">
                {HACKATHONS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-30px" }}
                      transition={{
                        duration: 0.5,
                        delay: idx * 0.06,
                        ease: [0.25, 0.4, 0.25, 1] as const,
                      }}
                      className="relative pl-11"
                    >
                      {/* Timeline Node */}
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 bg-black text-zinc-200 shadow-md shadow-black/60"
                      >
                        <Icon size={14} className="text-accent" />
                      </span>

                      {/* Hackathon Card */}
                      <div
                        data-swarm-target="group"
                        className="rounded-xl border border-zinc-800/80 bg-zinc-900/45 p-4 backdrop-blur-sm transition-colors duration-200 hover:border-zinc-700 hover:bg-zinc-900/70 sm:p-5"
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-medium text-zinc-400">
                            {item.organizer}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${item.accent}`}
                          >
                            {item.badge}
                          </span>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-sm font-semibold text-white sm:text-base">
                            {item.title}
                          </h3>
                          {item.projectHref && (
                            <Link
                              href={item.projectHref}
                              className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-medium text-accent transition-colors hover:text-accent-hover"
                            >
                              Explore
                              <ArrowUpRight size={12} />
                            </Link>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">
                          {item.description}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle gradient glow */}
      <div className="pointer-events-none absolute left-0 top-1/2 h-[400px] w-[400px] -translate-y-1/2 rounded-full bg-accent/5 blur-[150px]" />
    </section>
  );
}
