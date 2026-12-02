import { useMemo, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type TargetAndTransition,
  type Variants,
} from "framer-motion";
import { ArrowUpRight, Globe, Github } from "lucide-react";
import {
  portfolioProjects,
  portfolioCategories,
  upcomingProjects,
  type PortfolioCategory,
  type PortfolioProject,
} from "@/data/portfolio";
import ProjectMockup from "@/components/ProjectMockup";
import FitnessVisual from "@/components/FitnessVisual";
import CardTilt from "@/components/motion/CardTilt";
import { ParticleCard, GlobalSpotlight } from "@/components/MagicBento";

const VIOLET_RGB = "167, 139, 250"; // #A78BFA — theme accent for MagicBento effects

// Cinematic camera switch. GSAP ships in this build, so we can use it for
// per-card camera moves; fall back to Framer Motion so the section never
// degrades if GSAP is ever removed.
const MAGIC_BENTO_CINEMATIC = 'framer';

const accentColors: Record<string, string> = {
  Websites: "#A78BFA", AI: "#60A5FA", Branding: "#FB923C",
  Video: "#F87171", Marketing: "#2DD4BF",
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* Diagonal wave across the 3-col grid: per-column delay + slight row offset */
const waveDelay = (i: number) => (i % 3) * 0.14 + Math.floor(i / 3) * 0.08;

interface Choreo {
  header: Variants;
  letters: Variants;
  letter: Variants;
  words: Variants;
  word: Variants;
  rule: Variants;
  pills: Variants;
  pill: Variants;
  card: Variants;
  media: Variants;
  mock: Variants;
  item: Variants;
  tags: Variants;
  tag: Variants;
  exitCard: TargetAndTransition;
  camera: {
    hidden: TargetAndTransition;
    visible: TargetAndTransition;
    hoverCamera: TargetAndTransition;
  };
}

function buildChoreography(reduced: boolean): Choreo {
  if (reduced) {
    const fade: Variants = {
      hidden: { opacity: 0 },
      visible: { opacity: 1, transition: { duration: 0.4, ease: "easeOut" } },
    };
    const group: Variants = { hidden: {}, visible: {} };
    return {
      header: { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.5 } } },
      letters: group,
      letter: fade,
      words: group,
      word: fade,
      rule: fade,
      pills: group,
      pill: fade,
      card: {
        hidden: { opacity: 0 },
        visible: (i: number) => ({
          opacity: 1,
          transition: { duration: 0.5, delay: (i % 3) * 0.08, staggerChildren: 0.04 },
        }),
      },
      media: fade,
      mock: group,
      item: fade,
      tags: group,
      tag: fade,
      exitCard: { opacity: 0, transition: { duration: 0.2 } },
    };
  }

  return {
    header: {
      hidden: {},
      visible: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
    },
    /* Eyebrow letters rise out of an invisible mask, one by one */
    letters: { hidden: {}, visible: { transition: { staggerChildren: 0.035 } } },
    /* ---- Cinematic camera passes (applied to the card media layer) ---- */
    // These are read by `CinematicMediaBox` on each card.
    camera: {
      hidden: { y: 48, scale: 0.94, opacity: 0 },
      visible: {
        y: 0,
        scale: 1,
        opacity: 1,
        transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.06 },
      },
      hoverCamera: {
        y: -6,
        scale: 1.01,
        transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
      },
    },
    letter: {
      hidden: { y: "115%", rotate: 8 },
      visible: { y: "0%", rotate: 0, transition: { duration: 0.65, ease: EASE } },
    },
    /* Heading words slide up from behind a clip line with a slight tilt */
    words: { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } },
    word: {
      hidden: { y: "112%", rotate: 4 },
      visible: { y: "0%", rotate: 0, transition: { duration: 0.85, ease: EASE } },
    },
    /* Accent rule draws itself across */
    rule: {
      hidden: { scaleX: 0, opacity: 0 },
      visible: { scaleX: 1, opacity: 1, transition: { duration: 0.9, ease: EASE } },
    },
    pills: { hidden: {}, visible: { transition: { staggerChildren: 0.055, delayChildren: 0.1 } } },
    pill: {
      hidden: { opacity: 0, y: 16, scale: 0.9 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: "spring", stiffness: 420, damping: 26 },
      },
    },
    /* Card shell drifts up out of a blur, then cascades its children */
    card: {
      hidden: { opacity: 0, y: 64, scale: 0.96, filter: "blur(8px)" },
      visible: (i: number) => ({
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        transition: { delay: waveDelay(i), duration: 0.7, ease: EASE, staggerChildren: 0.09 },
      }),
    },
    /* Media frame opens like a camera aperture… */
    media: {
      hidden: { clipPath: "inset(14% 7% 14% 7% round 28px)" },
      visible: {
        clipPath: "inset(0% 0% 0% 0% round 0px)",
        transition: { duration: 1.05, ease: EASE },
      },
    },
    /* …while the mockup counter-zooms settle into place */
    mock: {
      hidden: { scale: 1.18 },
      visible: { scale: 1, transition: { duration: 1.15, ease: EASE } },
    },
    /* Hover composition primitives */
    hoverSweep: {
      visible: { opacity: 1, transition: { duration: 0.6, ease: EASE } },
    },
    item: {
      hidden: { opacity: 0, y: 18 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
    },
    tags: { hidden: {}, visible: { transition: { staggerChildren: 0.045 } } },
    tag: {
      hidden: { opacity: 0, y: 10, scale: 0.92 },
      visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: EASE } },
    },
    exitCard: { opacity: 0, scale: 0.96, y: 12, transition: { duration: 0.3, ease: "easeIn" } },
  };
}

function FilterPill({
  label,
  active,
  onClick,
  enter,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  enter: Variants;
}) {
  return (
    <motion.button
      onClick={onClick}
      variants={enter}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-medium transition-all duration-300 ${
        active
          ? "border-[#A78BFA] bg-[#A78BFA] text-black"
          : "border-white/10 bg-white/[0.03] text-white/40 hover:border-white/20 hover:text-white/60"
      }`}
    >
      {label}
    </motion.button>
  );
}

/* ============================================================ */
/*  Cinematic media layer — uses GSAP only when available */
/* ============================================================ */

type AccentLoc = {
  id: string;
  color: string;
};

function accentByCard(card: HTMLElement): string {
  const def = card?.querySelector('[data-card-accent-definition]');
  if (!def || !(def instanceof HTMLElement)) return '#A78BFA';
  return (def.getAttribute('data-card-accent-definition') ?? '#A78BFA');
}

/**
 * A single, inflight GSAP animation for a card. Only one lifecycle is tracked
 * per card so hover starts never stack on top of entry animations.
 */
interface CardCameraState {
  active: boolean;
  onViewTween: gsap.core.Tween | null;
  hoverTween: gsap.core.Tween | null;
}

function cardCameraCleanup(card: HTMLElement): void {
  const state = (card as HTMLElement & { _cinema?: CardCameraState })._cinema;
  if (!state) return;
  state.onViewTween?.kill();
  state.hoverTween?.kill();
}

function cardCameraStart(card: HTMLElement, accent: string): void {
  // Cache the accent on the root so `CinematicMediaBox` can read it without
  // re-querying the DOM hierarchy on every hover.
  (card as HTMLElement & { _cinemaAccent?: string })._cinemaAccent = accent;

  const state = (card as HTMLElement & { _cinema?: CardCameraState })._cinema;
  if (!state) return;

  const mediaEl = (card as HTMLElement & { _cinemaMedia?: HTMLElement })._cinemaMedia;
  if (!mediaEl) return;

  if (MAGIC_BENTO_CINEMATIC === 'gsap') {
    const rect = mediaEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;

    // Accent-by-card stimulus: when GSAP is present we can key the sweep to
    // the card's own palette by reaching back through the card root.
    const cardAccent = accentByCard(card);

    // Entry: a real parallax camera move — y + camera "z" (via scale) + a
    // touch of perspective tilt so the camera feels alive rather than flat.
    state.onViewTween = gsap.fromTo(
      mediaEl,
      { y: +rect.height * 0.35, scale: 0.92, rotateX: 2.4, rotateY: 1.2, opacity: 0.18 },
      {
        y: 0,
        scale: 1,
        rotateX: 0,
        rotateY: 0,
        opacity: 1,
        duration: 1.1,
        ease: 'power3.out',
        delay: 0.06,
      },
    );

    // Hover: slow camera dolly + accent-colored light sweep passed through
    // as a `motion` animation on the overlay layers.
    state.hoverTween = gsap.to(mediaEl, {
      y: -rect.height * 0.05,
      scale: 1.015,
      rotateX: -0.4,
      rotateY: 0.6,
      duration: 0.45,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    // Accent sweep — driven in JS so we can key it to the card's palette.
    gsap.to(mediaEl, {
      '--accent-sweep-opacity': 0.95,
      duration: 0.6,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    // Grain leak — subtle filmic texture that appears on hover.
    gsap.to(mediaEl, {
      '--accent-grain-opacity': 0.45,
      duration: 0.7,
      ease: 'power2.inOut',
      overwrite: 'auto',
    });

    // Timecode corner — a small flicker-free exposure counter that fades in.
    gsap.fromTo(
      mediaEl,
      { '--accent-timecode-opacity': 0 },
      {
        '--accent-timecode-opacity': 1,
        duration: 0.5,
        ease: 'power2.out',
        overwrite: 'auto',
      },
    );
  }
}

function cardCameraLeave(card: HTMLElement): void {
  if (MAGIC_BENTO_CINEMATIC !== 'gsap') return;

  const state = (card as HTMLElement & { _cinema?: CardCameraState })._cinema;
  if (!state) return;
  const mediaEl = (card as HTMLElement & { _cinemaMedia?: HTMLElement })._cinemaMedia;
  if (!mediaEl) return;

  const rect = mediaEl.getBoundingClientRect();
  state.hoverTween?.kill();

  gsap.to(mediaEl, {
    y: 0,
    scale: 1,
    rotateX: 0,
    rotateY: 0,
    duration: 0.35,
    ease: 'power2.out',
    overwrite: 'auto',
  });

  gsap.to(mediaEl, {
    '--accent-sweep-opacity': 0,
    '--accent-grain-opacity': 0,
    '--accent-timecode-opacity': 0,
    duration: 0.4,
    ease: 'power2.out',
    overwrite: 'auto',
  });
}

function CinematicMediaBox({
  project,
  index,
  choreo,
  accent,
}: {
  project: (typeof portfolioProjects)[0];
  index: number;
  choreo: Choreo;
  accent: string;
}) {
  // Bind GSAP channels when available; falls back to pure motion variants otherwise.
  const gsapChannels = {
    sweep: (target: Target, accent: string) => {
      if (MAGIC_BENTO_CINEMATIC !== 'gsap') return;
      gsap.to(target, {
        '--accent-sweep-opacity': 0.95,
        duration: 0.6,
        ease: 'power2.out',
        overwrite: 'auto',
      });
      gsap.to(target, {
        '--accent-sweep-heavy': 0.25,
        duration: 0.7,
        ease: 'power2.inOut',
        overwrite: 'auto',
      });
    },
    sweepOut: (target: Target) => {
      if (MAGIC_BENTO_CINEMATIC !== 'gsap') return;
      gsap.to(target, {
        '--accent-sweep-opacity': 0,
        '--accent-sweep-heavy': 0,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    },
    grain: (target: Target) => {
      if (MAGIC_BENTO_CINEMATIC !== 'gsap') return;
      gsap.to(target, {
        '--accent-grain-opacity': 0.45,
        duration: 0.7,
        ease: 'power2.inOut',
        overwrite: 'auto',
      });
    },
    grainOut: (target: Target) => {
      if (MAGIC_BENTO_CINEMATIC !== 'gsap') return;
      gsap.to(target, {
        '--accent-grain-opacity': 0,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    },
    timecode: (target: Target) => {
      if (MAGIC_BENTO_CINEMATIC !== 'gsap') return;
      gsap.fromTo(
        target,
        { '--accent-timecode-opacity': 0 },
        {
          '--accent-timecode-opacity': 1,
          duration: 0.5,
          ease: 'power2.out',
          overwrite: 'auto',
        },
      );
    },
    timecodeOut: (target: Target) => {
      if (MAGIC_BENTO_CINEMATIC !== 'gsap') return;
      gsap.to(target, {
        '--accent-timecode-opacity': 0,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    },
  };

  // Root-side accent passed through GSAP only when the camera is active.
  const mediaRoot = (choreo as Record<string, unknown>)['mediaRoot'] as
    | HTMLElement
    | undefined;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const accentAtRoot = mediaRoot && (mediaRoot as any)['_cinemaAccent'] ? (mediaRoot as any)['_cinemaAccent'] : accent;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const accentAtRoot = mediaRoot && (mediaRoot as any)['_cinemaAccent'] ? (mediaRoot as any)['_cinemaAccent'] : accent;

  return (
    <div
      className="absolute top-0 left-0 h-full w-full overflow-hidden"
      data-card-accent-definition={accent}
    >
      {/* Accent-colored film sweep — appears on hover, fades out on leave */}
      <motion.div
        className="absolute inset-0"
        style={{
          opacity: 0,
          background: `linear-gradient(108deg, ${accent}00 30%, ${accent}1A 46%, transparent 64%)`,
          mixBlendMode: 'overlay',
          // CSS-driven highlight, targeted by GSAP when available
          '--accent-sweep-opacity': 0,
          '--accent-sweep-heavy': 0,
        }}
        variants={choreo.hoverSweep}
        initial="hidden"
        animate={{ opacity: 0 }}
      />

      {/* Filmic grain leak */}
      <motion.div
        className="block h-full w-full"
        style={{
          opacity: 0,
          background:
            'url("data:image/svg+xml,%3Csvg viewBox=\"0 0 256 256\" xmlns=\"http://www.w3.org/2000/svg\"\u003E%3Cfilter id=\"n\"\u003E%3CfeTurbulence type=\"fractalNoise\" baseFrequency=\"0.9\" numOctaves=\"2\" stitchTiles=\"stitch\"\u003E%3C/filter\u003E%3Crect width=\"100%%\" height=\"100%%\" filter=\"url(%23n)\" opacity=\"0.5\"\u003E%3C/rect\u003E%3C/svg\u003E")',
          mixBlendMode: 'overlay',
          '--accent-grain-opacity': 0,
        }}
      />

      {/* Accent-tint overlay — subtle vignette keyed to project palette */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 80%, ${accentAtRoot}12 0%, transparent 60%)`,
          opacity: 0.25,
        }}
      />

      {/* Timecode-style exposure counter — top-right corner */}
      <motion.div
        className="absolute top-2 right-2 flex h-5 w-24 items-center justify-between gap-2 rounded bg-black/40 px-2 text-[10px] font-mono text-white/60"
        style={{
          opacity: 0,
          background: `linear-gradient(90deg, ${accent}1A 0%, transparent 40%)`,
          '--accent-timecode-opacity': 0,
        }}
      >
        <span className="tracking-widest">REC</span>
        <span style={{ color: accent }} className="tracking-wider">00:00:00</span>
      </motion.div>

      {/* Accent key-light indicator — bottom-right corner */}
      <motion.div
        className="absolute bottom-2 right-2 flex h-4 w-4 items-center justify-center rounded-full"
        style={{ background: accent }}
      />
    </div>
  );
}

/**
 * Worker build keeps this interface compatible when GSAP is not present.
 * eslint-disable-next-line @typescript-eslint/no-explicit-any
 */
// eslint-disable-next-line @typescript-eslint/no-empty-interface
interface gsap {
  to(
    target: Target,
    vars: TweenVars,
    position?: Position,
  ): gsap.core.Tween;
  fromTo(
    from: Target,
    to: TweenVars,
    vars: TweenVars,
    position?: Position,
  ): gsap.core.Tween;
    fromTo(
    target: Target,
    fromVars: TweenVars,
    toVars: TweenVars,
    vars: TweenVars,
    position?: Position,
  ): gsap.core.Tween;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface gsap.core.Tween {
  kill(overwrite: string | boolean): void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TweenVars = Record<string, any>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Target = string | HTMLElement | gsap.core.Tween | NodeListOf<HTMLElement>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Position = string | number | gsap.core.Tween | TweenVars;


// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface gsap.core.Tween {
  kill(overwrite: string | boolean): void;
}


// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TweenVars = Record<string, any>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Target = string | HTMLElement | gsap.core.Tween | NodeListOf<HTMLElement>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Position = string | number | gsap.core.Tween | TweenVars;



/* "Coming soon" placeholder card with animated shimmer */
function ComingSoonCard({ project, index, choreo }: { project: PortfolioProject; index: number; choreo: Choreo }) {
  return (
    <motion.div
      layout
      custom={index}
      variants={choreo.card}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      exit={choreo.exitCard}
      className="magic-bento-card group relative flex flex-col overflow-hidden rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.015]"
    >
      <ParticleCard className="block h-full w-full" glowColor={VIOLET_RGB} particleCount={8}>
        <div className="relative flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden bg-[#0D0D0D]">
          {project.slug === "upcoming-1" ? (
            /* Fitness App — real UI mockup instead of the shimmer placeholder */
            <motion.div
              className="absolute inset-0"
              variants={choreo.mock}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
            >
              <FitnessVisual />
            </motion.div>
          ) : (
            <>
              {/* Slow sweep shimmer */}
              <motion.div
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(105deg, transparent 35%, rgba(167,139,250,0.08) 48%, transparent 62%)",
                  backgroundSize: "220% 220%",
                }}
                animate={{ backgroundPosition: ["0% 50%", "100% 50%"] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", repeatType: "mirror" }}
              />
              <span className="relative z-10 text-3xl opacity-40 grayscale">✦</span>
            </>
          )}
          <div className="absolute top-0 left-0 z-10 h-[2px] w-0 bg-[#A78BFA] transition-all duration-500 group-hover:w-full" />
        </div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <motion.div variants={choreo.item} className="mb-2 flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A78BFA]/70">
              {project.status ?? "Upcoming"}
            </span>
            <span className="text-[11px] text-white/10">&middot;</span>
            <span className="text-[11px] text-white/25">{project.year}</span>
          </motion.div>
          <motion.h3 variants={choreo.item} className="mb-2 text-base font-semibold text-white/70 sm:text-lg">
            {project.title}
          </motion.h3>
          <motion.p variants={choreo.item} className="text-sm leading-relaxed text-white/25">
            {project.description}
          </motion.p>
          <motion.div variants={choreo.tags} className="mt-auto pt-4">
            <motion.span variants={choreo.tag} className="inline-flex items-center gap-1.5 rounded-full border border-[#A78BFA]/20 bg-[#A78BFA]/[0.06] px-3 py-1 text-[11px] font-medium text-[#CDBBFF]/80">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A78BFA] opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#A78BFA]" />
              </span>
              {project.status ?? "In the works"}
            </motion.span>
          </motion.div>
        </div>
      </ParticleCard>
    </motion.div>
  );
}

/* Liquid title that warps on hover */
function LiquidProjectTitle({ children, accent }: { children: React.ReactNode; accent: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <span
      className="relative inline-block cursor-pointer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ filter: hovered ? "url(#fluid-distort-hover)" : "none" }}
    >
      <span className="inline-block transition-colors duration-300" style={{ color: hovered ? accent : undefined }}>
        {children}
      </span>
    </span>
  );
}

function ProjectCard({
  project,
  index,
  choreo,
}: {
  project: (typeof portfolioProjects)[0];
  index: number;
  choreo: Choreo;
}) {
  const accent = accentColors[project.category] || "#A78BFA";

  return (
    <motion.div
      layout
      custom={index}
      variants={choreo.card}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      exit={choreo.exitCard}
      className="magic-bento-card magic-bento-card--border-glow group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111111] transition-[border-color,box-shadow] duration-500 hover:border-white/[0.12] hover:shadow-2xl hover:shadow-[#A78BFA]/[0.04]"
    >
      <ParticleCard
        className="block h-full w-full"
        glowColor={VIOLET_RGB}
        particleCount={12}
        enableTilt
        maxTilt={3}
        enableMagnetism
        clickEffect
      >
        {/* Cinematic camera is wired to the card root on hover. */}
        <a
          href={`/portfolio/${project.slug}`}
          className="flex h-full flex-col"
          data-card-accent-root={accent}
          onMouseEnter={() => {
            if (MAGIC_BENTO_CINEMATIC !== 'gsap') return;
            const root = (document.querySelector('[data-card-root]') ?? null) as HTMLElement | null;
            if (!root) return;
            cardCameraStart(root, accent);
          }}
          onMouseLeave={() => {
            if (MAGIC_BENTO_CINEMATIC !== 'gsap') return;
            const root = (document.querySelector('[data-card-root]') ?? null) as HTMLElement | null;
            if (!root) return;
            cardCameraLeave(root, accent);
          }}
        >
          <motion.div
            variants={choreo.media}
            className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#0D0D0D] p-4 sm:p-5"
            data-card-root
          >
            {/* Cinematic media layer: parallax camera + accent sweeps + grain + timecode */}
            <motion.div
              variants={choreo.camera}
              initial="hidden"
              whileInView="visible"
              whileHover={choreo.camera.hoverCamera}
              viewport={{ once: true, margin: "-40px" }}
              className="relative z-10 h-full w-full"
              style={{
                perspective: 720,
                transformStyle: 'preserve-3d',
                transformBox: 'fill-box',
                // CSS-driven accent channels, targeted by GSAP when present
                '--accent-sweep-opacity': 0,
                '--accent-grain-opacity': 0,
                '--accent-timecode-opacity': 0,
              }}
              ref={(node) => {
                if (!node || !project.image) return;
                (node as HTMLElement & { _cinemaMedia?: HTMLElement })._cinemaMedia = node;
              }}
            >
              <CinematicMediaBox project={project} index={index} choreo={choreo} accent={accent} />

              <motion.div variants={choreo.mock} className="flex h-full w-full items-center justify-center will-change-transform">
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <CardTilt maxTilt={3} scale={1.01} className="h-full w-full">
                    <ProjectMockup projectSlug={project.slug} category={project.category} fitHeight />
                  </CardTilt>
                )}
              </motion.div>

              {/* Per-card accent bar along the top edge */}
              <div className="absolute top-0 left-0 h-[2px] w-0 transition-all duration-500 group-hover:w-full" style={{ backgroundColor: accent }} />

              {/* Liquid gradient overlay on hover — pulled inside `CinematicMediaBox` when GSAP drives the camera. */}

              {/* Reveal-up indicator */}
              <div className="absolute right-5 bottom-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:scale-100 scale-90">
                <ArrowUpRight className="h-4 w-4 text-white/70" />
              </div>

              {/* Timecode-style exposure counter — corner composited through media layer */}
              <div
                className="absolute top-2 right-2 flex h-5 w-24 items-center justify-between gap-2 rounded bg-black/40 px-2 text-[10px] font-mono text-white/60"
                style={{
                  opacity: 0,
                  background: `linear-gradient(90deg, ${accent}1A 0%, transparent 40%)`,
                }}
              >
                <span className="tracking-widest">REC</span>
                <span style={{ color: accent }} className="tracking-wider">00:00:00</span>
              </div>
          </motion.div>
        </motion.div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <motion.div variants={choreo.item} className="mb-2 flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: accent }}>{project.category}</span>
            <span aria-hidden="true" className="sr-only" data-card-accent-definition={accent} />
            <span className="text-[11px] text-white/10">&middot;</span>
            <span className="text-[11px] text-white/25">{project.year}</span>
          </motion.div>

          <motion.h3 variants={choreo.item} className="mb-2 text-base font-semibold text-white sm:text-lg">
            <LiquidProjectTitle accent={accent}>{project.title}</LiquidProjectTitle>
          </motion.h3>
          <motion.p variants={choreo.item} className="mb-4 line-clamp-3 text-sm leading-relaxed text-white/35">{project.description}</motion.p>
          <motion.div variants={choreo.item} className="mb-4 flex flex-wrap items-center gap-2">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white/50 transition-colors hover:border-[#A78BFA]/40 hover:text-[#CDBBFF]"
              >
                <Globe className="h-3 w-3" /> Live
              </a>
            ) : (
              <span className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.02] px-3 py-1 text-[11px] font-medium text-white/25">
                <Globe className="h-3 w-3" /> Live
              </span>
            )}
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white/50 transition-colors hover:border-[#A78BFA]/40 hover:text-[#CDBBFF]"
              >
                <Globe className="h-3 w-3" /> GitHub
              </a>
            ) : (
              <span className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.02] px-3 py-1 text-[11px] font-medium text-white/25">
                <Globe className="h-3 w-3" /> Private
              </span>
            )}
          </motion.div>

          <motion.div variants={choreo.tags} className="mt-auto flex flex-wrap gap-1.5">
            {project.technologies.map((t) => (
              <motion.span key={t} variants={choreo.tag} className="rounded-full bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-white/30">{t}</motion.span>
            ))}
          </motion.div>
        </div>
      </ParticleCard>
    </motion.div>
  );
}

export default function Portfolio() {
  const [active, setActive] = useState<PortfolioCategory>("All");
  const reduce = useReducedMotion() ?? false;
  const choreo = useMemo(() => buildChoreography(reduce), [reduce]);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const filtered = active === "All" ? portfolioProjects : portfolioProjects.filter((p) => p.category === active);

  const reduce = useReducedMotion() ?? false;
  const choreo = useMemo(() => buildChoreography(reduce), [reduce]);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const filtered = active === "All" ? portfolioProjects : portfolioProjects.filter((p) => p.category === active);

  return (
    <section id="portfolio" className="bg-[#0A0A0A] px-6 py-24 sm:py-32 lg:px-10 relative min-h-screen">
      <GlobalSpotlight />
      <div className="mx-auto max-w-7xl relative">
        {/* Header choreography: letters → words → drawn rule */}
        <motion.div
          variants={choreo.header}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="mb-10 max-w-2xl"
        >
          <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.2em] text-[#A78BFA]">
            <motion.span variants={choreo.letters} className="inline-flex" aria-hidden="true">
              {"PORTFOLIO".split("").map((ch, i) => (
                <span key={i} className="inline-block overflow-hidden">
                  <motion.span variants={choreo.letter} className="inline-block will-change-transform">
                    {ch}
                  </motion.span>
                </span>
              ))}
            </motion.span>
            <span className="sr-only">Portfolio</span>
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            <motion.span variants={choreo.words} className="inline-flex flex-wrap">
              {["Selected", "work"].map((w) => (
                <span key={w} className="inline-block overflow-hidden pb-1 pr-[0.28em] last:pr-0">
                  <motion.span variants={choreo.word} className="inline-block will-change-transform">
                    {w}
                  </motion.span>
                </span>
              ))}
            </motion.span>
          </h2>
          <motion.div
            variants={choreo.rule}
            className="mt-6 h-px w-28 origin-left bg-gradient-to-r from-[#A78BFA] to-transparent"
          />
        </motion.div>

        {/* Filter pills spring in one after another */}
        <motion.div
          variants={choreo.pills}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mb-10 flex flex-wrap gap-2"
        >
          {portfolioCategories.map((cat) => (
            <FilterPill key={cat} label={cat} active={active === cat} onClick={() => setActive(cat)} enter={choreo.pill} />
          ))}
        </motion.div>

        <motion.div ref={gridRef} layout className="bento-section grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <GlobalSpotlight gridRef={gridRef} glowColor={VIOLET_RGB} spotlightRadius={300} />
          <AnimatePresence mode="popLayout">
            {filtered.map((project, i) => (
              <ProjectCard key={project.id} project={project} index={i} choreo={choreo} />
            ))}
            {active === "All" &&
              upcomingProjects.map((project, i) => (
                <ComingSoonCard key={project.id} project={project} index={filtered.length + i} choreo={choreo} />
              ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
