"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";

/* -------------------------------------------------------------------------- */
/*  STYLE: keyframes & util class khusus halaman Tentang Kami                  */
/* -------------------------------------------------------------------------- */

const css = `
.reveal{opacity:0;transform:var(--reveal-t,translate3d(0,28px,0));transition:opacity .9s cubic-bezier(.22,1,.36,1),transform .9s cubic-bezier(.22,1,.36,1);will-change:opacity,transform}
.reveal[data-visible="true"]{opacity:1;transform:none}

.grow-line{transform:scaleY(0);transform-origin:top;transition:transform 1.8s cubic-bezier(.22,1,.36,1) .2s}
.reveal[data-visible="true"] .grow-line{transform:scaleY(1)}

@keyframes float-y{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
@keyframes drift{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(36px,-28px,0) scale(1.14)}}
@keyframes spin-slow{to{transform:rotate(360deg)}}
@keyframes shimmer{to{background-position:200% center}}
@keyframes marquee{to{transform:translateX(-50%)}}
@keyframes steam{0%{opacity:0;transform:translateY(0) scaleX(1)}30%{opacity:.75}100%{opacity:0;transform:translateY(-84px) scaleX(2)}}
@keyframes bubble{0%{opacity:0;transform:translateY(24px) scale(.6)}20%{opacity:.85}100%{opacity:0;transform:translateY(-170px) scale(1.1)}}
@keyframes word-in{from{opacity:0;transform:translateY(.55em);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes pulse-ring{0%{transform:scale(.7);opacity:.55}100%{transform:scale(2.4);opacity:0}}
@keyframes fade-down{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}
@keyframes pop-in{0%{opacity:0;transform:scale(.6) rotate(-8deg)}70%{transform:scale(1.06) rotate(2deg)}100%{opacity:1;transform:none}}

.animate-float{animation:float-y 6s ease-in-out infinite}
.animate-drift{animation:drift 14s ease-in-out infinite}
.animate-spin-slow{animation:spin-slow 40s linear infinite}
.animate-spin-reverse{animation:spin-slow 60s linear infinite reverse}
.animate-shimmer{animation:shimmer 5s linear infinite}
.animate-marquee{animation:marquee 32s linear infinite}
.animate-steam{animation:steam 3.2s ease-out infinite}
.animate-bubble{animation:bubble 4.6s ease-in infinite}
.animate-pulse-ring{animation:pulse-ring 3s ease-out infinite}
.animate-fade-down{animation:fade-down .8s cubic-bezier(.22,1,.36,1) both}
.animate-pop-in{animation:pop-in .9s cubic-bezier(.22,1,.36,1) both}
.word-in{display:inline-block;animation:word-in .7s cubic-bezier(.22,1,.36,1) both}
.marquee-wrap:hover .animate-marquee{animation-play-state:paused}

.tilt{position:relative;transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .25s ease-out}
.tilt-glow{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(320px circle at var(--mx,50%) var(--my,50%),rgba(245,158,11,.16),transparent 65%)}
.tilt:hover .tilt-glow{opacity:1}
@media (hover:none){.tilt{transform:none!important}.tilt-glow{display:none}}

@media (prefers-reduced-motion:reduce){
  .reveal{opacity:1;transform:none;transition:none}
  .grow-line{transform:none;transition:none}
  .animate-float,.animate-drift,.animate-spin-slow,.animate-spin-reverse,.animate-shimmer,
  .animate-marquee,.animate-steam,.animate-bubble,.animate-pulse-ring,.animate-fade-down,
  .animate-pop-in,.word-in{animation:none!important}
  .tilt{transform:none!important}
}
`;

export function AboutStyles() {
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}

/* -------------------------------------------------------------------------- */
/*  REVEAL: muncul saat masuk viewport                                         */
/* -------------------------------------------------------------------------- */

type Direction = "up" | "down" | "left" | "right" | "scale" | "none";

const offsets: Record<Direction, string> = {
  up: "translate3d(0,28px,0)",
  down: "translate3d(0,-28px,0)",
  left: "translate3d(-40px,0,0)",
  right: "translate3d(40px,0,0)",
  scale: "scale(.92)",
  none: "none",
};

export function Reveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: Direction;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-visible={visible}
      className={`reveal ${className}`}
      style={
        {
          "--reveal-t": offsets[direction],
          transitionDelay: `${delay}ms`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  COUNT UP: angka berhitung saat terlihat                                    */
/* -------------------------------------------------------------------------- */

export function CountUp({
  to,
  suffix = "",
  duration = 1800,
  className = "",
}: {
  to: number;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();

        if (reduce) {
          setValue(to);
          return;
        }

        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 4);
          setValue(Math.round(to * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );

    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {value}
      {suffix}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  ROTATING TEXT: kata berganti otomatis                                      */
/* -------------------------------------------------------------------------- */

export function RotatingText({
  words,
  interval = 2600,
  className = "",
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(
      () => setIndex((p) => (p + 1) % words.length),
      interval,
    );
    return () => clearInterval(t);
  }, [words.length, interval]);

  return (
    <span key={index} className={`word-in ${className}`}>
      {words[index]}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  TILT CARD: kartu miring mengikuti kursor + cahaya                          */
/* -------------------------------------------------------------------------- */

export function TiltCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * 7).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`tilt ${className}`}
    >
      {children}
      <span aria-hidden="true" className="tilt-glow" />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  SCROLL PROGRESS: garis progres di atas halaman                             */
/* -------------------------------------------------------------------------- */

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const p = max > 0 ? h.scrollTop / max : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1"
    >
      <div
        ref={barRef}
        className="h-full origin-left bg-gradient-to-r from-primary via-amber-500 to-primary"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  BACK BUTTON: tombol melayang kembali ke "/"                                */
/* -------------------------------------------------------------------------- */

export function BackToHome() {
  return (
    <Link
      href="/"
      aria-label="Kembali ke halaman awal"
      className="animate-fade-down group fixed left-4 top-5 z-50 inline-flex min-h-11 items-center gap-2 rounded-full border border-border/70 bg-background/80 px-4 text-sm font-semibold text-foreground shadow-lg shadow-black/5 backdrop-blur-md transition-all hover:border-primary/50 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:left-6"
    >
      <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
      <span className="hidden sm:inline">Kembali ke Beranda</span>
      <span className="sm:hidden">Beranda</span>
    </Link>
  );
}
