"use client";

import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import Link from "next/link";
import { useEffect, useState, useRef, useCallback } from "react";
import {
  Globe2, Activity, Radar, Satellite, Telescope,
  GraduationCap, ArrowRight, Sparkles, Zap, Shield,
  Brain, ChevronRight, Rocket, Eye, Star,
  Radio, Cpu, Target,
} from "lucide-react";
import Badge from "@/components/ui/Badge";

/* ── Particle Canvas Background ─────────────────────── */
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let particles: { x: number; y: number; vx: number; vy: number; size: number; opacity: number; color: string }[] = [];

    const colors = ["rgba(56,189,248,", "rgba(167,139,250,", "rgba(52,211,153,", "rgba(255,255,255,"];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const init = () => {
      resize();
      particles = Array.from({ length: 80 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
        color: colors[Math.floor(Math.random() * colors.length)],
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.opacity})`;
        ctx.fill();

        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const dx = p.x - particles[j].x;
          const dy = p.y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(56,189,248,${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });

      animId = requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none" />;
}

/* ── Typewriter Effect ──────────────────────────────── */
function TypewriterText({ texts, className }: { texts: string[]; className?: string }) {
  const [currentText, setCurrentText] = useState("");
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const text = texts[textIndex];
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setCurrentText(text.slice(0, charIndex + 1));
        setCharIndex(charIndex + 1);
        if (charIndex + 1 === text.length) {
          setTimeout(() => setIsDeleting(true), 2000);
        }
      } else {
        setCurrentText(text.slice(0, charIndex - 1));
        setCharIndex(charIndex - 1);
        if (charIndex - 1 === 0) {
          setIsDeleting(false);
          setTextIndex((textIndex + 1) % texts.length);
        }
      }
    }, isDeleting ? 30 : 60);

    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, textIndex, texts]);

  return (
    <span className={className}>
      {currentText}
      <span className="animate-pulse text-[#38bdf8]">|</span>
    </span>
  );
}

/* ── Animated Counter ───────────────────────────────── */
function AnimatedCounter({ target, suffix = "" }: { target: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const isNumber = !isNaN(parseInt(target));

  useEffect(() => {
    if (!isNumber) return;
    const end = parseInt(target);
    const duration = 2000;
    const steps = 60;
    const increment = end / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [target, isNumber]);

  if (!isNumber) return <span>{target}</span>;
  return <span>{count}{suffix}</span>;
}

/* ── 3D Tilt Card ───────────────────────────────────── */
function TiltCard({ children, className = "", color }: { children: React.ReactNode; className?: string; color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { stiffness: 300, damping: 30 });

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  }, [x, y]);

  const onMouseLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className={`relative ${className}`}
    >
      {/* Spotlight effect */}
      <motion.div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(600px circle at ${50}% ${50}%, ${color}08, transparent 40%)`,
        }}
      />
      {children}
    </motion.div>
  );
}

/* ── Orbital Ring Animation ─────────────────────────── */
function OrbitalRings() {
  return (
    <div className="absolute right-8 top-1/2 -translate-y-1/2 w-[300px] h-[300px] hidden xl:block">
      {/* Ring 1 */}
      <div className="absolute inset-0 border border-[#38bdf8]/10 rounded-full" style={{ animation: "spin 20s linear infinite" }} />
      {/* Ring 2 */}
      <div className="absolute inset-4 border border-[#a78bfa]/10 rounded-full" style={{ animation: "spin 15s linear infinite reverse" }} />
      {/* Ring 3 */}
      <div className="absolute inset-8 border border-[#34d399]/8 rounded-full" style={{ animation: "spin 25s linear infinite" }} />
      {/* Center glow */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#38bdf8]/20 to-[#a78bfa]/20 blur-xl" />
        <div className="absolute w-6 h-6 rounded-full bg-gradient-to-br from-[#38bdf8] to-[#a78bfa] shadow-lg shadow-[#38bdf8]/30" />
      </div>
      {/* Orbiting dots */}
      <div className="absolute inset-0" style={{ animation: "spin 8s linear infinite" }}>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#38bdf8] shadow-[0_0_10px_rgba(56,189,248,0.5)]" />
      </div>
      <div className="absolute inset-0" style={{ animation: "spin 12s linear infinite reverse" }}>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#a78bfa] shadow-[0_0_8px_rgba(167,139,250,0.5)]" />
      </div>
      <div className="absolute inset-0" style={{ animation: "spin 6s linear infinite" }}>
        <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#34d399] shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
      </div>
    </div>
  );
}

/* ── Module Data ────────────────────────────────────── */
const MODULES = [
  {
    href: "/dashboard",
    icon: Globe2,
    title: "Mission Intelligence",
    description: "Real-time space weather, NEO tracking, and AI mission briefings powered by IBM Granite.",
    color: "#38bdf8",
    tag: "LIVE DATA",
    tagVariant: "success" as const,
    stats: "4 data feeds • 6 NEOs tracked",
  },
  {
    href: "/telemetry",
    icon: Activity,
    title: "Spacecraft Telemetry",
    description: "Live telemetry monitoring with z-score anomaly detection and automated risk scoring.",
    color: "#34d399",
    tag: "REAL-TIME",
    tagVariant: "success" as const,
    stats: "6 channels • Anomaly detection",
  },
  {
    href: "/asteroids",
    icon: Radar,
    title: "Asteroid Risk Center",
    description: "Orbital visualization, Torino/Palermo risk scoring, and AI-generated threat briefings.",
    color: "#f87171",
    tag: "DEFENSE",
    tagVariant: "danger" as const,
    stats: "8 objects • Orbit viewer",
  },
  {
    href: "/operations",
    icon: Satellite,
    title: "AI Operations Center",
    description: "Mission window advisor, risk scorecards, and conversational AI mission assistant.",
    color: "#a78bfa",
    tag: "AI POWERED",
    tagVariant: "purple" as const,
    stats: "5 risk systems • AI chat",
  },
  {
    href: "/discovery",
    icon: Telescope,
    title: "Discovery Agents",
    description: "Multi-agent autonomous observatory scanning for exoplanets, black holes, and galaxies.",
    color: "#fbbf24",
    tag: "AUTONOMOUS",
    tagVariant: "warning" as const,
    stats: "3 agents • Sky map",
  },
  {
    href: "/classroom",
    icon: GraduationCap,
    title: "Mission Classroom",
    description: "Role-based decision simulation with 5 historical storms and AI evaluation.",
    color: "#f472b6",
    tag: "EDUCATION",
    tagVariant: "info" as const,
    stats: "5 roles • 5 scenarios",
  },
];

const STATS = [
  { value: "6", label: "AI Modules", icon: Brain, color: "#38bdf8" },
  { value: "12", label: "Data Sources", icon: Zap, color: "#fbbf24", suffix: "+" },
  { value: "24", label: "Monitoring", icon: Shield, color: "#34d399", suffix: "/7" },
  { value: "IBM", label: "Granite AI", icon: Sparkles, color: "#a78bfa" },
];

const TYPEWRITER_TEXTS = [
  "Transforming space data into mission intelligence",
  "Predicting anomalies before they become critical",
  "Making space exploration accessible through AI",
  "Powered by IBM Granite on watsonx.ai",
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.3 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.8 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export default function HomePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-8">
      {/* ── Hero Section ─────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="relative overflow-hidden rounded-2xl border border-[#1b2d4a]/30 min-h-[480px] flex items-center"
        style={{
          background: "linear-gradient(135deg, rgba(5,10,20,0.98) 0%, rgba(10,22,40,0.95) 50%, rgba(5,10,20,0.98) 100%)",
        }}
      >
        {/* Particle field */}
        <ParticleField />

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.015] z-[1]" style={{
          backgroundImage: "linear-gradient(rgba(56,189,248,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.5) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }} />

        {/* Gradient orbs */}
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-[#38bdf8]/[0.03] blur-[120px] z-[1]"
        />
        <motion.div
          animate={{ x: [0, -20, 0], y: [0, 15, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-[#a78bfa]/[0.03] blur-[100px] z-[1]"
        />

        {/* Orbital rings */}
        <OrbitalRings />

        {/* Content */}
        <div className="relative z-10 p-8 sm:p-12 lg:p-16 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <Badge variant="info" pulse className="mb-6 backdrop-blur-sm">
              🚀 IBM AI BUILDERS CHALLENGE 2026
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tighter mb-1"
          >
            <span className="gradient-text" style={{ WebkitTextStroke: "0.5px rgba(56,189,248,0.1)" }}>NEXUS</span>
          </motion.h1>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="text-2xl sm:text-3xl font-bold text-[#e0f2fe]/70 mb-6"
          >
            Mission Intelligence Platform
          </motion.h2>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="h-14 mb-8"
          >
            {mounted && (
              <TypewriterText
                texts={TYPEWRITER_TEXTS}
                className="text-base sm:text-lg text-[#7dd3fc]/60 leading-relaxed font-mono"
              />
            )}
          </motion.div>

          {/* Action pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
            className="flex flex-wrap gap-2 mb-8"
          >
            {[
              { icon: Eye, label: "Real-time monitoring" },
              { icon: Shield, label: "Anomaly detection" },
              { icon: Rocket, label: "Go/No-go AI" },
              { icon: Star, label: "Deep-space discovery" },
            ].map((cap) => {
              const Icon = cap.icon;
              return (
                <span key={cap.label} className="inline-flex items-center gap-2 rounded-full bg-[#1b2d4a]/30 border border-[#1b2d4a]/40 px-3 py-1.5 text-xs text-[#7dd3fc]/60 backdrop-blur-sm hover:text-[#7dd3fc] hover:border-[#38bdf8]/20 transition-all cursor-default">
                  <Icon className="w-3 h-3 text-[#38bdf8]/60" />
                  {cap.label}
                </span>
              );
            })}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.5 }}
            className="flex flex-wrap gap-3"
          >
            <Link
              href="/dashboard"
              className="group relative inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold text-white overflow-hidden transition-all hover:scale-[1.03] active:scale-[0.98]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#38bdf8] to-[#0ea5e9] transition-all" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#38bdf8] to-[#a78bfa] opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute inset-0 shadow-lg shadow-[#38bdf8]/25 group-hover:shadow-[#38bdf8]/40 transition-shadow" />
              <span className="relative z-10 flex items-center gap-2 text-black">
                Launch Dashboard
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
            <Link
              href="/operations"
              className="group inline-flex items-center gap-2 rounded-xl border border-[#1b2d4a]/40 bg-[#0d1b2a]/30 backdrop-blur-sm px-7 py-3.5 text-sm font-medium text-[#7dd3fc]/80 hover:bg-[#1b2d4a]/20 hover:text-[#e0f2fe] hover:border-[#38bdf8]/20 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Talk to AI Assistant
            </Link>
          </motion.div>
        </div>
      </motion.section>

      {/* ── Stats Bar ────────────────────────────────────────── */}
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              variants={scaleIn}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="glass-card p-5 flex items-center gap-4 cursor-default group"
            >
              <div className="p-3 rounded-xl transition-colors group-hover:scale-110 duration-300" style={{ backgroundColor: `${stat.color}10`, border: `1px solid ${stat.color}15` }}>
                <Icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
              <div>
                <div className="text-2xl font-black text-[#e0f2fe] tracking-tight tabular-nums">
                  {mounted ? <AnimatedCounter target={stat.value} suffix={stat.suffix} /> : stat.value}
                </div>
                <div className="text-[9px] text-[#475569] uppercase tracking-[0.2em] font-semibold">{stat.label}</div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ── Mission Architecture ─────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="glass-card p-6 sm:p-8"
      >
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold text-[#e0f2fe] mb-2">System Architecture</h2>
          <p className="text-xs text-[#475569]">How NEXUS transforms raw space data into actionable intelligence</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          {[
            { icon: Radio, label: "Data Ingest", sub: "NASA • NOAA • JPL", color: "#38bdf8" },
            { icon: Cpu, label: "AI Processing", sub: "IBM Granite", color: "#a78bfa" },
            { icon: Brain, label: "Intelligence", sub: "Insights & Alerts", color: "#34d399" },
            { icon: Target, label: "Decision", sub: "Go / No-Go", color: "#fbbf24" },
          ].map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={step.label} className="flex items-center gap-3 sm:gap-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15, type: "spring", bounce: 0.4 }}
                  className="flex flex-col items-center gap-2 min-w-[90px]"
                >
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center border transition-all hover:scale-110 duration-300"
                    style={{ backgroundColor: `${step.color}08`, borderColor: `${step.color}20` }}>
                    <Icon className="w-6 h-6" style={{ color: step.color }} />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-semibold text-[#e0f2fe]">{step.label}</div>
                    <div className="text-[9px] text-[#475569]">{step.sub}</div>
                  </div>
                </motion.div>
                {i < 3 && (
                  <motion.div
                    initial={{ opacity: 0, scaleX: 0 }}
                    whileInView={{ opacity: 1, scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 + 0.1 }}
                  >
                    <ChevronRight className="w-4 h-4 text-[#1b2d4a] hidden sm:block" />
                    <div className="w-px h-6 bg-[#1b2d4a] sm:hidden" />
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* ── Module Grid ──────────────────────────────────────── */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-center justify-between mb-6"
        >
          <div>
            <h2 className="text-xl font-bold text-[#e0f2fe]">Mission Modules</h2>
            <p className="text-xs text-[#475569] mt-1">Each module is a standalone AI-powered capability</p>
          </div>
          <Badge variant="default">{MODULES.length} MODULES</Badge>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {MODULES.map((mod, i) => {
            const Icon = mod.icon;
            return (
              <motion.div key={mod.href} variants={fadeUp}>
                <Link href={mod.href} className="group block">
                  <TiltCard color={mod.color} className="glass-card p-6 h-full border border-[#1b2d4a]/40 hover:border-[#1b2d4a]/60 transition-all duration-500">
                    {/* Top accent line */}
                    <div className="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{ background: `linear-gradient(90deg, transparent, ${mod.color}40, transparent)` }}
                    />

                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-5">
                        <motion.div
                          whileHover={{ rotate: [0, -10, 10, 0], transition: { duration: 0.5 } }}
                          className="p-3 rounded-xl"
                          style={{ backgroundColor: `${mod.color}08`, border: `1px solid ${mod.color}15` }}
                        >
                          <Icon className="w-6 h-6" style={{ color: mod.color }} />
                        </motion.div>
                        <Badge variant={mod.tagVariant}>{mod.tag}</Badge>
                      </div>

                      <h3 className="text-base font-bold text-[#e0f2fe] mb-2 group-hover:text-[#38bdf8] transition-colors duration-300">
                        {mod.title}
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed mb-4">
                        {mod.description}
                      </p>

                      <div className="text-[9px] text-[#7dd3fc]/30 font-semibold uppercase tracking-[0.15em] mb-3">
                        {mod.stats}
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-[#38bdf8]/40 group-hover:text-[#38bdf8] transition-colors font-medium">
                        <span>Open Module</span>
                        <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-2 transition-transform duration-300" />
                      </div>
                    </div>
                  </TiltCard>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* ── Tech Stack Footer ────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass-card p-8 text-center relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: "radial-gradient(circle at 50% 50%, rgba(56,189,248,0.3), transparent 70%)",
        }} />
        <p className="text-[9px] text-[#475569] mb-4 uppercase tracking-[0.3em] font-semibold relative z-10">Powered By</p>
        <div className="flex flex-wrap justify-center gap-2 relative z-10">
          {["IBM Granite", "watsonx.ai", "NASA APIs", "NOAA SWPC", "JPL Sentry", "Next.js", "React", "Framer Motion"].map((tech, i) => (
            <motion.span
              key={tech}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -2, transition: { duration: 0.2 } }}
              className="rounded-lg border border-[#1b2d4a]/40 bg-[#0a1628]/40 px-4 py-2 text-xs text-[#7dd3fc]/40 hover:text-[#7dd3fc]/80 hover:border-[#38bdf8]/15 transition-all cursor-default backdrop-blur-sm"
            >
              {tech}
            </motion.span>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
