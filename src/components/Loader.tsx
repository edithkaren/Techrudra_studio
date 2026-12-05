import { useEffect, useRef, useState } from "react";

/* ------------------------------------------------
 * Cinematic page loader — multi-ring sweep + glitch
 * badge + brand mark. Fades out once 100% is hit.
 * ------------------------------------------------ */

export default function Loader() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const lastDigit = useRef("");

  useEffect(() => {
    const duration = 2200;
    const start = performance.now();

    function tick(now: number) {
      const elapsed = now - start;
      const raw = (elapsed / duration) * 100;
      const next = Math.min(raw, 100);

      // Only update state when the integer value changes — keeps the
      // badge from re-rendering on every rAF tick.
      const display = Math.round(next).toString();
      if (display !== lastDigit.current) {
        lastDigit.current = display;
        setProgress(next);
      } else {
        // Keep the component alive for the timing, but skip state write.
        if (next < 100) requestAnimationFrame(tick);
      }

      if (elapsed < duration) {
        requestAnimationFrame(tick);
      } else {
        setProgress(100);
        // Brief full-load hold, then fade the whole overlay out.
        setTimeout(() => setDone(true), 450);
      }
    }
    requestAnimationFrame(tick);
  }, []);

  const circ = 2 * Math.PI * 54; // circumference for r=54
  const offset = circ - (progress / 100) * circ;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0A0A0A] transition-opacity duration-900"
      style={{
        opacity: done ? 0 : 1,
        pointerEvents: done ? "none" : "auto",
      }}
      aria-hidden="true"
    >
      {/* Subtle radial mesh behind the loader */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(at 30% 20%, rgba(167,139,250,0.08) 0%, transparent 50%),
            radial-gradient(at 70% 80%, rgba(96,165,250,0.06) 0%, transparent 50%),
            radial-gradient(at 50% 50%, rgba(251,146,60,0.03) 0%, transparent 55%)
          `,
        }}
      />

      {/* Fine grid overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage:
            `linear-gradient(rgba(167,139,250,0.4) 1px, transparent 1px),
             linear-gradient(90deg, rgba(167,139,250,0.4) 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
        }}
      />

      {/* Floating particles around the loader */}
      <div className="absolute inset-0 pointer-events-none">
        {[-60, -30, 0, 30, 60].map((y) =>
          [-60, -30, 0, 30, 60].map((x) => {
            const dist = Math.sqrt(x * x + y * y);
            if (dist < 70 || dist > 160) return null;
            return (
              <span
                key={`${x}-${y}`}
                className="absolute rounded-full bg-[#A78BFA]/40 animate-[pulse_2.4s_ease-in-out_infinite]"
                style={{
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`,
                  width: "2px",
                  height: "2px",
                  opacity: 0.2 + Math.random() * 0.3,
                  animationDelay: `${Math.random() * 2}s`,
                }}
              />
            );
          })
        ).filter(Boolean)}
      </div>

      {/* Core loader disc */}
      <div className="relative flex items-center justify-center">
        {/* Outer thin track ring */}
        <svg
          className="relative z-10 h-44 w-44"
          viewBox="0 0 120 120"
          aria-hidden="true"
        >
          {/* Second outer track (faint) */}
          <circle
            className="fill-none stroke-[#A78BFA]/5"
            strokeWidth="1"
            cx="60"
            cy="60"
            r="56"
          />
          {/* Primary track */}
          <circle
            className="fill-none stroke-[#A78BFA]/10"
            strokeWidth="4"
            cx="60"
            cy="60"
            r="54"
          />
          {/* Progress sweep — gradient stroke */}
          <circle
            className="fill-none"
            stroke="url(#loader-grad)"
            strokeWidth="4"
            strokeLinecap="round"
            cx="60"
            cy="60"
            r="54"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            transform="rotate(-90 60 60)"
            style={{
              filter: "drop-shadow(0 0 8px rgba(167,139,250,0.5))",
              transition: "stroke-dashoffset 80ms linear",
            }}
          />
          {/* Glow ring — larger, fainter, behind */}
          <circle
            className="fill-none"
            stroke="url(#loader-glow)"
            strokeWidth="12"
            strokeLinecap="round"
            cx="60"
            cy="60"
            r="54"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            transform="rotate(-90 60 60)"
            style={{
              opacity: 0.12,
              filter: "blur(6px)",
              transition: "stroke-dashoffset 80ms linear",
            }}
          />
          {/* Corner ticks — 4 small marks at 0/25/50/75% positions */}
          {["0", "25", "50", "75"].map((pct) => ({
            angle: (Number(pct) / 100) * 360 - 90,
            pct,
          })).map(({ angle, pct }) => {
            const rad = (angle * Math.PI) / 180;
            const x1 = 60 + 58 * Math.cos(rad);
            const y1 = 60 + 58 * Math.sin(rad);
            const x2 = 60 + 64 * Math.cos(rad);
            const y2 = 60 + 64 * Math.sin(rad);
            return (
              <line
                key={pct}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="stroke-[#A78BFA]/30"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            );
          })}
          <defs>
            <linearGradient id="loader-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="50%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#2DD4BF" />
            </linearGradient>
            <linearGradient id="loader-glow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#60A5FA" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>

        {/* Center badge */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          {/* Brand mark — small diamond */}
          <span
            className="absolute -top-4 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-[#A78BFA] shadow-[0_0_12px_4px_rgba(167,139,250,0.6)]"
          />

          {/* Percent number with glitch effect near completion */}
          <div
            className="relative inline-block"
            style={{
              textShadow:
                progress > 85
                  ? "0 0 12px rgba(167,139,250,0.6), 0 0 30px rgba(96,165,250,0.3)"
                  : "none",
            }}
          >
            <span className="text-6xl font-bold tracking-tight text-white">
              {Math.round(progress)}
              {progress > 90 ? (
                <span
                  key={progress}
                  className="absolute inset-0 text-[#2DD4BF] animate-[loader-glitch_0.15s_ease-in-out_2]"
                  style={{
                    transform: "translateX(${Math.random() > 0.5 ? 1 : -1}px)",
                    opacity: 0.6,
                  }}
                />
              ) : null}
            </span>
          </div>

          {/* Label */}
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#A78BFA]/60"
            style={
              progress > 80
                ? { color: "#2DD4BF", opacity: 0.8 }
                : undefined
            }
          >
            {progress < 100 ? "Loading" : "Ready"}
          </span>
        </div>

        {/* Orbiting arc — a shorter arc that sweeps independently */}
        <svg
          className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2"
          viewBox="0 0 120 120"
          aria-hidden="true"
          style={{ animation: "loader-orbit 6s linear infinite" }}
        >
          <circle
            className="fill-none stroke-[#A78BFA]/20"
            strokeWidth="2"
            strokeDasharray="40 320"
            cx="60"
            cy="60"
            r="54"
            transform="rotate(0 60 60)"
          />
        </svg>
      </div>

      {/* Bottom brand line */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span
          className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/20"
        >
          Techrudra Studio
        </span>
        <span className="h-px w-16 bg-gradient-to-r from-transparent via-[#A78BFA]/30 to-transparent" />
      </div>


    </div>
  );
}
