import { useEffect, useState } from "react";

export default function Loader() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const duration = 1800;
    const start = performance.now();

    function tick(now: number) {
      const elapsed = now - start;
      const raw = (elapsed / duration) * 100;
      setProgress(Math.min(raw, 100));
      if (elapsed < duration) {
        requestAnimationFrame(tick);
      } else {
        // Hold fully loaded for a beat, then fade out.
        setTimeout(() => setDone(true), 350);
      }
    }
    requestAnimationFrame(tick);
  }, []);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0A0A0A] transition-opacity duration-700"
      style={{
        opacity: done ? 0 : 1,
        pointerEvents: done ? "none" : "auto",
      }}
      aria-hidden="true"
    >
      <div className="relative flex items-center justify-center">
        {/* Rings */}
        <svg
          className="relative z-10 h-32 w-32"
          viewBox="0 0 120 120"
          aria-hidden="true"
        >
          {/* Track */}
          <circle
            className="fill-none stroke-[#A78BFA]/10"
            strokeWidth="5"
            cx="60"
            cy="60"
            r="52"
          />
          {/* Progress ring */}
          <circle
            className="fill-none stroke-[url(#loader-grad)] stroke-[length:285.12] stroke-linecap-round"
            strokeWidth="5"
            cx="60"
            cy="60"
            r="52"
            strokeDasharray={285.12}
            strokeDashoffset={285.12 - (progress / 100) * 285.12}
            transform="rotate(-90 60 60)"
          />
          <defs>
            <linearGradient id="loader-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#60A5FA" />
            </linearGradient>
          </defs>
        </svg>

        {/* Center badge */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <span className="text-4xl font-bold tracking-tight text-white">
              {Math.round(progress)}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A78BFA]/70">
              Loading
            </span>
          </div>
        </div>

        {/* Outer pulse ring */}
        <div
          className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#A78BFA] shadow-[0_0_24px_8px_rgba(167,139,250,0.45)]"
          style={{
            boxShadow: `0 0 ${12 + (progress / 100) * 20}px ${6 + (progress / 100) * 8}px rgba(167,139,250,${0.25 + (progress / 100) * 0.3})`,
          }}
        />
      </div>

      {/* Brand line under loader */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/20">
          Techrudra Studio
        </span>
      </div>
    </div>
  );
}
