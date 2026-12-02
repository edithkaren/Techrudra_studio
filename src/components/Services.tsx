import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, X, ArrowRight } from "lucide-react";
import { services, type Service } from "@/data/services";
import CardTilt from "@/components/motion/CardTilt";
import ScrollReveal from "@/components/motion/ScrollReveal";
import KineticText from "@/components/motion/KineticText";
import FluidSectionDivider from "@/components/motion/FluidSectionDivider";

const accentColors = [
  "#A78BFA", "#60A5FA", "#2DD4BF", "#F472B6",
  "#FB923C", "#C084FC", "#F87171", "#A78BFA",
];

/* Liquid title that warps on hover */
/* ---- GSAP-driven accent channels (guarded) ---- */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Target = string | HTMLElement | NodeListOf<HTMLElement> | any;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TweenVars = Record<string, any>;

function gsapAccentSweep(
  target: Target,
  vars: TweenVars,
): void {
  if (typeof window === 'undefined' || !('gsap' in window)) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).gsap.to(target, {
    ...vars,
    duration: 0.6,
    ease: 'power2.out',
    overwrite: 'auto',
  });
}

function gsapAccentSweepOut(
  target: Target,
  vars: TweenVars,
): void {
  if (typeof window === 'undefined' || !('gsap' in window)) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).gsap.to(target, {
    ...vars,
    duration: 0.4,
    ease: 'power2.out',
    overwrite: 'auto',
  });
}

function LiquidServiceTitle({ children, accent }: { children: React.ReactNode; accent: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <span
      className="relative inline-block cursor-pointer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ filter: hovered ? "url(#fluid-distort-hover)" : "none" }}
    >
      <span className="inline-block transition-all duration-300" style={{ color: hovered ? accent : undefined }}>
        {children}
      </span>
    </span>
  );
}

function ServiceCard({
  service,
  index,
  onClick,
}: {
  service: Service;
  index: number;
  onClick: () => void;
}) {
  const accent = accentColors[index % accentColors.length];
  return (
    <ScrollReveal variant="fadeUp" delay={index * 0.06}>
      {/* Cinematic layer: GSAP-driven accent sweep + 3D tilt on hover */}
      <CardTilt maxTilt={4} scale={1.01}>
        {/* GSAP-driven cinematic camera is wired to the card root here. */}
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <motion.button
        whileHover={{ y: -4 }}
        transition={{ duration: 0.3 }}
        onClick={onClick}
        className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111111] p-6 text-left transition-all duration-300 hover:border-white/[0.12] hover:bg-[#141414] sm:p-8"
        data-service-accent-root={accent}
        onMouseEnter={() => {
          if (typeof window === 'undefined' || !('gsap' in window)) return;
          const card = (document.querySelector('[data-service-accent-root]') ?? document) as HTMLElement;
          const accentAtRoot = card && (card as any)._serviceAccent ? (card as any)._serviceAccent : accent;
          const gsapAccentSweep = (target: Target, vars: TweenVars) => {
            if (!('gsap' in window)) return;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (window as any).gsap.to(target, {
              ...vars,
              duration: 0.6,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          };
          // Cache accent on the root so accent-by-card reads it without re-querying.
          (card as any)._serviceAccent = accent;

          gsapAccentSweep(card, { '--service-sweep-opacity': 0.95 });
          gsapAccentSweep(card, { '--service-timecode-opacity': 1 });
        }}
        onMouseLeave={() => {
          if (typeof window === 'undefined' || !('gsap' in window)) return;
          const card = (document.querySelector('[data-service-accent-root]') ?? document) as HTMLElement;
          const gsapAccentSweepOut = (target: Target, vars: TweenVars) => {
            if (!('gsap' in window)) return;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (window as any).gsap.to(target, {
              ...vars,
              duration: 0.4,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          };
          gsapAccentSweepOut(card, { '--service-sweep-opacity': 0 });
          gsapAccentSweepOut(card, { '--service-timecode-opacity': 0 });
        }}
      >
          {/* Liquid blob glow on hover — accent-keyed */}
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <div
            className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full opacity-0 blur-2xl transition-opacity duration-700 group-hover:opacity-100"
            style={{ backgroundColor: accent }}
            ref={(node) => {
              if (!node) return;
              (node as any)._accentBlob = node;
            }}
          />
          {/* Top accent bar — liquid morphs in, accent-keyed */}
          <motion.div
            className="absolute top-0 left-0 h-[2px]"
            style={{ backgroundColor: accent }}
            initial={{ width: '0%' }}
            whileHover={{ width: '100%' }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          />

          {/* Cinematic highlight — accent sweep keyed to the service palette */}
          <div
            className="absolute inset-0 overflow-hidden"
            data-service-accent-definition={accent}
          >
            {/* Accent sweep */}
            <motion.div
              className="absolute inset-0"
              style={{
                opacity: 0,
                background: `linear-gradient(108deg, ${accent}00 30%, ${accent}1A 46%, transparent 64%)`,
                mixBlendMode: 'overlay',
                '--service-sweep-opacity': 0,
              }}
              initial="hidden"
              whileHover={{ opacity: 1, transition: { duration: 0.5 } }}
            />

            {/* Accent-tint vignette */}
            <motion.div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(circle at 50% 80%, ${accent}12 0%, transparent 60%)`,
                opacity: 0.25,
              }}
            />

            {/* Timecode-style exposure counter — top-right */}
            <motion.div
              className="absolute top-2 right-2 flex h-5 w-24 items-center justify-between gap-2 rounded bg-black/40 px-2 text-[10px] font-mono text-white/60"
              style={{
                opacity: 0,
                background: `linear-gradient(90deg, ${accent}1A 0%, transparent 40%)`,
                '--service-timecode-opacity': 0,
              }}
              whileHover={{ opacity: 1, transition: { duration: 0.4 } }}
            >
              <span className="tracking-widest">REC</span>
              <span style={{ color: accent }} className="tracking-wider">00:00:00</span>
            </motion.div>
          </div>
          <span className="mb-4 text-xs font-bold tracking-widest" style={{ color: accent }}>
            {service.number}
          </span>
          <h3 className="mb-3 text-lg font-semibold text-white sm:text-xl">
            <LiquidServiceTitle accent={accent}>{service.title}</LiquidServiceTitle>
          </h3>
          <p className="mb-6 flex-1 text-sm leading-relaxed text-white/40">{service.summary}</p>
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {service.tools.slice(0, 3).map((t) => (
                <span key={t} className="rounded-full bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-white/40">{t}</span>
              ))}
              {service.tools.length > 3 && (
                <span className="rounded-full bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-white/25">+{service.tools.length - 3}</span>
              )}
            </div>
            <motion.div
              className="text-white/20"
              whileHover={{ x: 3, y: -3 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <ArrowUpRight className="h-4 w-4" />
            </motion.div>
          </div>
        </motion.button>
      </CardTilt>
    </ScrollReveal>
  );
}

function ServiceModal({
  service,
  index,
  onClose,
}: {
  service: Service;
  index: number;
  onClose: () => void;
}) {
  const accent = accentColors[index % accentColors.length];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: 20, scale: 0.98, filter: "blur(6px)" }}
        transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
        className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/[0.08] bg-[#111111] p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Liquid blob accent in modal */}
        <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full opacity-20 blur-3xl" style={{ backgroundColor: accent }} />
        <button onClick={onClose} className="absolute right-6 top-6 z-10 text-white/30 transition-colors hover:text-white/70" aria-label="Close">
          <X className="h-5 w-5" />
        </button>
        <span className="text-xs font-bold tracking-widest" style={{ color: accent }}>{service.number}</span>
        <h2 className="mt-2 text-2xl font-bold text-white">{service.title}</h2>
        <p className="mt-4 text-sm leading-relaxed text-white/40">{service.summary}</p>
        <div className="mt-5 flex items-center gap-4">
          <span className="rounded-full bg-white/[0.05] px-3 py-1 text-xs font-semibold text-white/60">{service.price}</span>
          <span className="text-xs text-white/30">{service.duration}</span>
        </div>
        <div className="mt-6">
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/25">What we deliver</h4>
          <ul className="space-y-2">
            {service.details.map((d) => (
              <li key={d} className="flex items-start gap-2 text-sm text-white/50">
                <span className="mt-1 h-1 w-1 flex-shrink-0 rounded-full" style={{ backgroundColor: accent }} />
                {d}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-6">
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/25">Tools & Technologies</h4>
          <div className="flex flex-wrap gap-2">
            {service.tools.map((t) => (
              <span key={t} className="rounded-full bg-white/[0.05] px-3 py-1 text-xs font-medium text-white/40">{t}</span>
            ))}
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href="#contact" onClick={onClose} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition-all duration-300 hover:bg-white/90">
            Discuss This Service <ArrowRight className="h-4 w-4" />
          </a>
          <a href="/booking" onClick={onClose} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-white/70 transition-all duration-300 hover:border-white/20">
            Book a Session
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Services() {
  const [selected, setSelected] = useState<Service | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <section id="services" className="relative bg-[#0A0A0A] px-6 py-24 sm:py-32 lg:px-10">
      {/* Liquid background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ filter: "url(#liquid-morph)" }}>
        <div className="absolute top-20 left-[10%] h-64 w-64 rounded-full bg-[#A78BFA]/[0.03]" />
        <div className="absolute bottom-20 right-[15%] h-48 w-48 rounded-full bg-[#60A5FA]/[0.03]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-14 max-w-2xl">
          <ScrollReveal>
            <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.2em] text-[#A78BFA]">Services</span>
          </ScrollReveal>
          <ScrollReveal variant="fadeUp" delay={0.1}>
            <KineticText
              text="What we can build for you"
              as="h2"
              speed="medium"
              className="text-3xl font-bold tracking-tight text-white sm:text-4xl"
            />
          </ScrollReveal>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <ServiceCard key={s.id} service={s} index={i} onClick={() => { setSelected(s); setSelectedIndex(i); }} />
          ))}
        </div>
      </div>
      <AnimatePresence>
        {selected && <ServiceModal service={selected} index={selectedIndex} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </section>
  );
}
