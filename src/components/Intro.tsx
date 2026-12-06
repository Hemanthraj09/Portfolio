"use client";
import { motion } from "framer-motion";
import { Github, Linkedin, Mail, ArrowDown } from "lucide-react";
import HeroJavaCard from "./HeroJavaCard";
import CopyEmailButton from "./CopyEmailButton";
import { projects } from "@/data/projects";
import { certifications } from "@/data/certifications";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.25, 0.4, 0.25, 1] as const,
    },
  },
};

const IMPACT_METRICS = [
  {
    value: "Patent Pending",
    label: "Project HALO · ESP32 + LoRa Wearable",
    accent: "text-accent",
  },
  {
    value: "Rank #677",
    label: "Amazon ML'26 · Top 1,000 · 0.984 F0.5",
    accent: "text-indigo-400",
  },
  {
    value: `${projects.length} Shipped`,
    label: "ML, Local RAG, Embedded & Android",
    accent: "text-white",
  },
  {
    value: `${certifications.length} Certs`,
    label: "Nutanix, Cisco, VISA Hackathon & IBM",
    accent: "text-emerald-400",
  },
];

export default function Intro() {
  return (
    <section className="relative flex min-h-screen flex-col justify-center overflow-hidden pt-28 pb-16 lg:pt-24 lg:pb-12">
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Identity & CTAs */}
          <motion.div
            className="lg:col-span-7"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Greeting */}
            <motion.p
              variants={itemVariants}
              className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent sm:text-sm"
            >
              Hello, I&apos;m
            </motion.p>

            {/* Name */}
            <motion.h1
              variants={itemVariants}
              className="mb-4 text-5xl font-bold leading-[1.06] tracking-tight text-foreground sm:text-6xl xl:text-7xl"
            >
              Hemanth Raj
            </motion.h1>

            {/* Tagline */}
            <motion.h2
              variants={itemVariants}
              className="mb-6 text-xl font-medium text-muted md:text-2xl"
            >
              Aspiring Software Developer
            </motion.h2>

            {/* Bio */}
            <motion.p
              variants={itemVariants}
              className="mb-8 max-w-xl text-base leading-relaxed text-muted md:text-lg"
            >
              I&apos;m a software developer passionate about turning ideas into working solutions. I enjoy solving complex problems, building scalable applications, exploring backend systems, and writing clean, efficient code to create software that makes a difference.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={itemVariants}
              className="mb-8 flex flex-wrap items-center gap-3.5"
            >
              <a
                href="#projects"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-medium text-black transition-all duration-300 hover:bg-accent-hover hover:shadow-lg hover:shadow-accent/25"
              >
                View My Work
                <ArrowDown size={15} className="transition-transform group-hover:translate-y-0.5" />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center rounded-full border border-divider bg-black/40 px-7 py-3.5 text-sm font-medium text-foreground backdrop-blur-sm transition-all duration-300 hover:border-accent hover:text-accent"
              >
                Get in Touch
              </a>
            </motion.div>

            {/* Social Links + One-Click Copy Email */}
            <motion.div
              variants={itemVariants}
              className="flex flex-wrap items-center gap-5"
            >
              <div className="flex items-center gap-5">
                {[
                  { icon: Github, href: "https://github.com/Hemanthraj09", label: "GitHub" },
                  { icon: Linkedin, href: "https://www.linkedin.com/in/hemanthrajmv", label: "LinkedIn" },
                  { icon: Mail, href: "mailto:hemanthrajmv@gmail.com", label: "Email" },
                ].map(({ icon: Icon, href, label }) => {
                  const isExternal = !href.startsWith("mailto:");
                  return (
                    <a
                      key={label}
                      href={href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="text-muted transition-all duration-300 hover:scale-110 hover:text-accent"
                      aria-label={label}
                    >
                      <Icon size={20} strokeWidth={1.6} />
                    </a>
                  );
                })}
              </div>
              <span className="hidden h-4 w-px bg-zinc-800 sm:inline-block" aria-hidden="true" />
              <CopyEmailButton compact />
            </motion.div>
          </motion.div>

          {/* Right Column: Hemanth.java Profile Card */}
          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.35, ease: [0.25, 0.4, 0.25, 1] as const }}
          >
            <HeroJavaCard />
          </motion.div>
        </div>

        {/* Impact Metrics Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55, ease: [0.25, 0.4, 0.25, 1] as const }}
          className="mt-12 grid grid-cols-2 gap-3 lg:mt-16 lg:grid-cols-4 lg:gap-4"
        >
          {IMPACT_METRICS.map((metric) => (
            <div
              key={metric.value}
              data-swarm-target="group"
              className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 px-4 py-3.5 backdrop-blur-sm transition-colors hover:border-zinc-700"
            >
              <p className={`text-base font-bold tracking-tight sm:text-lg ${metric.accent}`}>
                {metric.value}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-zinc-400 sm:text-xs">
                {metric.label}
              </p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Gradient orbs */}
      <div className="pointer-events-none absolute right-0 top-1/4 -z-10 h-[520px] w-[520px] rounded-full bg-accent/5 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-1/4 left-0 -z-10 h-[380px] w-[380px] rounded-full bg-accent-secondary/5 blur-[100px]" />
    </section>
  );
}
