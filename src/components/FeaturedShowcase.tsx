import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ArrowRight } from "lucide-react";
import { portfolioProjects } from "@/data/portfolio";
import ProjectMockup from "@/components/ProjectMockup";
import ScrollReveal from "@/components/motion/ScrollReveal";

const accentColors: Record<string, string> = {
  Websites: "#A78BFA",
  AI: "#60A5FA",
  Branding: "#FB923C",
  Video: "#F87171",
  Marketing: "#2DD4BF",
};

function FeaturedProject({
  project,
  index,
}: {
  project: (typeof portfolioProjects)[0];
  index: number;
}) {
  const accent = accentColors[project.category] || "#A78BFA";
  const isReversed = index % 2 === 1;

  const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const mockupY = useTransform(scrollYProgress, [0, 1], [120, -200]);
  const mockupScale = useTransform(
    scrollYProgress,
    [0, 0.2, 0.5, 0.8, 1],
    [0.9, 1, 1.04, 1, 0.94]
  );
  const mockupRotate = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [isReversed ? 3 : -3, 0, isReversed ? -2 : 2]
  );
  const mockupZ = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [0.94, 1, 1.02]
  );
  const mockupOpacity = useTransform(
    scrollYProgress,
    [0, 0.12, 0.85, 1],
    [0, 1, 1, 0.2]
  );

  const textY = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const textOpacity = useTransform(
    scrollYProgress,
    [0, 0.14, 0.78, 1],
    [0, 1, 1, 0.3]
  );

  const glowY = useTransform(scrollYProgress, [0, 1], [80, -140]);
  const glowScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.5, 1.3, 0.7]);
  const glowOpacity = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [0.25, 0.55, 0.15]
  );

  // Cinematic camera-pack: accent sweep, grain, and timecode, keyed to the
  // project palette. Falls back to pure CSS motion when reduced motion is set.
  const reduce = useReducedMotion() ?? false;
  const [accentSweep, setAccentSweep] = useState(0);
  const [grainOp, setGrainOp] = useState(0);
  const [timecode, setTimecode] = useState(0);

  useEffect(() => {
    if (reduce) return;

    const animate = () => {
      setAccentSweep(1);
      setGrainOp(0.45);
      setTimecode(1);
    };
    const revert = () => {
      setAccentSweep(0);
      setGrainOp(0);
      setTimecode(0);
    };

    // Scroll-driven entry: when the mockup crosses the viewport top, replay.
    const onView = () => {
      setAccentSweep(1);
      setGrainOp(0.45);
      setTimecode(1);
    };
    const onLeave = () => {
      setAccentSweep(0);
      setGrainOp(0);
      setTimecode(0);
    };

    const el = ref.current;
    if (!el) return;

    // Use the card's mockup frame as the trigger anchor.
    const frame = el.querySelector('[data-featured-frame]');
    if (!frame) return;

    // Scroll-driven: start when mockup crosses the viewport top 75% threshold
    const onScroll = () => {
      const rect = frame.getBoundingClientRect();
      const vh = window.innerHeight;
      const ratio = (rect.top + rect.height / 2) / vh;
      if (ratio < 0.75 && ratio > 0.05) {
        setAccentSweep(1);
        setGrainOp(0.45);
        setTimecode(1);
      } else {
        setAccentSweep(0);
        setGrainOp(0);
        setTimecode(0);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, [reduce]);

  // Cinematic camera-pack: accent sweep, grain, and timecode, keyed to the
  // project palette. Falls back to pure CSS motion when reduced motion is set.
  const reduce = useReducedMotion() ?? false;
  const [accentSweep, setAccentSweep] = useState(0);
  const [grainOp, setGrainOp] = useState(0);
  const [timecode, setTimecode] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const t1 = gsap.to(ref.current ?? {}, {
      '--featured-sweep-opacity': 1,
      duration: 0.6,
      ease: 'power2.out',
      paused: true,
    });
    const t2 = gsap.to(ref.current ?? {}, {
      '--featured-grain-opacity': 0.45,
      duration: 0.7,
      ease: 'power2.inOut',
      paused: true,
    });
    const t3 = gsap.fromTo(
      ref.current ?? {},
      { '--featured-timecode-opacity': 0 },
      {
        '--featured-timecode-opacity': 1,
        duration: 0.5,
        ease: 'power2.out',
        paused: true,
      },
    );

    // Start when the mockup enters view (scroll-driven); fall back to hover.
    const onView = () => {
      t1.play();
      t2.play();
      t3.play();
    };
    const onLeave = () => {
      t1.reverse();
      t2.reverse();
      t3.reverse();
    };

    const el = ref.current;
    if (!el) return;

    // Scroll-driven: start when mockup crosses the viewport top 20% threshold
    const section = el.closest('[data-featured]');
    if (section) {
      const onScroll = () => {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const ratio = (rect.top + rect.height / 2) / vh;
        if (ratio < 0.75 && ratio > 0.05) {
          onView();
        } else {
          onLeave();
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        window.removeEventListener('scroll', onScroll);
        t1.kill();
        t2.kill();
        t3.kill();
      };
    }

    // Fallback: hover-driven on the mockup frame
    const frame = el.querySelector('[data-featured-frame]');
    if (frame instanceof HTMLElement) {
      frame.addEventListener('mouseenter', onView);
      frame.addEventListener('mouseleave', onLeave);
      return () => {
        frame.removeEventListener('mouseenter', onView);
        frame.removeEventListener('mouseleave', onLeave);
        t1.kill();
        t2.kill();
        t3.kill();
      };
    }
    return () => {
      t1.kill();
      t2.kill();
      t3.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  return (
    <div
      ref={ref}
      data-featured
      className={`grid items-center gap-12 lg:grid-cols-2 ${
        isReversed ? "lg:[direction:rtl]" : ""
      }`}
    >
      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className={isReversed ? "lg:[direction:ltr]" : ""}
      >
        <span
          className="mb-3 block text-xs font-bold uppercase tracking-widest"
          style={{ color: accent }}
        >
          {project.category}
        </span>
        <h3 className="mb-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {project.title}
        </h3>
        <p className="mb-4 max-w-md text-sm leading-relaxed text-white/40">
          {project.description}
        </p>
        <p className="mb-6 max-w-md text-sm leading-relaxed text-white/25">
          {project.longDescription}
        </p>
        <div className="mb-6 flex flex-wrap gap-1.5">
          {project.technologies.map((t) => (
            <span
              key={t}
              className="rounded-full bg-white/[0.05] px-3 py-1 text-xs font-medium text-white/40"
            >
              {t}
            </span>
          ))}
        </div>
        <a
          href={`/portfolio/${project.slug}`}
          className="group inline-flex items-center gap-2 text-sm font-medium transition-colors"
          style={{ color: accent }}
        >
          View case study
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </a>
      </motion.div>

      <div className={`relative ${isReversed ? "lg:[direction:ltr]" : ""}`} data-featured>
        <motion.div
          className="pointer-events-none absolute inset-0 -m-20"
          style={{
            y: glowY,
            scale: glowScale,
            opacity: glowOpacity,
          }}
        >
          <div
            className="h-full w-full rounded-full blur-3xl"
            style={{
              background: `radial-gradient(circle, ${accent}20 0%, transparent 70%)`,
            }}
          />
        </motion.div>

                  <motion.div
          ref={frameRef}
          data-featured-frame
          style={{
            y: mockupY,
            scale: mockupScale,
            rotate: mockupRotate,
            opacity: mockupOpacity,
            transform: (v: { y: number; scale: number; rotate: number }) =>
              `translateY(${v.y}px) scale(${v.scale}) rotate(${v.rotate}deg)`,
            perspective: 1200,
            transformStyle: 'preserve-3d',
            // Cinematic accent channels targeted by GSAP when available
            '--featured-sweep-opacity': accentSweep,
            '--featured-grain-opacity': grainOp,
            '--featured-timecode-opacity': timecode,
          }}
          transition={{
            type: 'spring',
            stiffness: 220,
            damping: 28,
            mass: 0.9,
          }}
          className="relative z-10"
        >
          <ProjectMockup
            projectSlug={project.slug}
            category={project.category}
          />

          {/* Accent sweep — filmic light pass keyed to the project palette */}
          <motion.div
            className="absolute inset-0"
            style={{
              opacity: accentSweep === 0 ? 0 : undefined,
              background: `linear-gradient(108deg, ${accent}00 30%, ${accent}1A 46%, transparent 64%)`,
              mixBlendMode: 'overlay',
            }}
          />

          {/* Filmic grain leak */}
          <motion.div
            className="block h-full w-full"
            style={{
              opacity: grainOp,
              background:
                'url("data:image/svg+xml,%3Csvg viewBox=\"0 0 256 256\" xmlns=\"http://www.w3.org/2000/svg\"\u003E%3Cfilter id=\"n\"\u003E%3CfeTurbulence type=\"fractalNoise\" baseFrequency=\"0.9\" numOctaves=\"2\" stitchTiles=\"stitch\"\u003E%3C/filter\u003E%3Crect width=\"100%%\" height=\"100%%\" filter=\"url(%23n)\" opacity=\"0.5\"\u003E%3C/rect\u003E%3C/svg\u003E")',
              mixBlendMode: 'overlay',
            }}
          />

          {/* Accent-tint vignette — subtle overlay keyed to the project palette */}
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
              opacity: timecode === 0 ? 0 : undefined,
              background: `linear-gradient(90deg, ${accent}1A 0%, transparent 40%)`,
            }}
          >
            <span className="tracking-widest">REC</span>
            <span style={{ color: accent }} className="tracking-wider">00:00:00</span>
          </motion.div>
        </motion.div>
          <motion.div
          className="absolute -right-6 -bottom-6 z-20 h-24 w-24 rounded-2xl opacity-30 blur-sm"
          style={{
            backgroundColor: accent,
            y: useTransform(scrollYProgress, [0, 1], [24, -60]),
            rotate: useTransform(scrollYProgress, [0, 1], [14, -10]),
          }}
        />
        <motion.div
          className="absolute -left-4 top-10 z-20 h-14 w-14 rounded-full opacity-15 blur-sm"
          style={{
            backgroundColor: accent,
            y: useTransform(scrollYProgress, [0, 1], [-20, 30]),
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 h-[80%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(167,139,250,0.12) 0%, transparent 60%)",
            y: useTransform(scrollYProgress, [0, 0.5, 1], [40, -20, 60]),
            scale: useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1.1, 0.9]),
            opacity: useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0, 0.6, 0.4, 0]),
          }}
        />
      </div>
    </div>
  );
}

export default function FeaturedShowcase() {
  const featured = portfolioProjects.filter((p) => p.featured).slice(0, 2);

  return (
    <section className="relative overflow-hidden bg-[#0A0A0A] px-6 py-24 sm:py-32 lg:px-10">
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-16 max-w-2xl">
          <ScrollReveal>
            <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.2em] text-[#A78BFA]">
              Featured Work
            </span>
          </ScrollReveal>
          <ScrollReveal variant="fadeUp" delay={0.1}>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Our best projects, up close
            </h2>
          </ScrollReveal>
        </div>

        <div className="space-y-36">
          {featured.map((project, idx) => (
            <ScrollReveal key={project.id} variant="fadeUp" delay={0.05}>
              <FeaturedProject project={project} index={idx} />
            </ScrollReveal>
          ))}
        </div>
      </div>

      {/* Cinematic settling — soft camera settle after the section enters */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.6, ease: 'power2.out' }}
      >
        <div className="absolute inset-0 h-px bg-gradient-to-r from-transparent via-[#A78BFA]/20 to-transparent" />
      </motion.div>
    </section>
  );
}
