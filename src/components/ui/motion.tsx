/**
 * Shared motion + layout primitives for the public portfolio.
 *
 * Every primitive respects `prefers-reduced-motion`, cleans up its listeners,
 * and avoids React re-renders on scroll/mouse move (values are written
 * straight to the DOM or driven by MotionValues).
 */
import {
  ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  CSSProperties,
} from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  MotionValue,
} from 'motion/react';

export const EASE = [0.25, 0.1, 0.25, 1] as const;
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/* ───────────────────────── FadeIn ───────────────────────── */

const MOTION_TAGS = {
  div: motion.div,
  section: motion.section,
  span: motion.span,
  p: motion.p,
  h2: motion.h2,
  h3: motion.h3,
  li: motion.li,
  article: motion.article,
} as const;

interface FadeInProps {
  as?: keyof typeof MOTION_TAGS;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  id?: string;
  /** Animate on mount instead of when scrolled into view. */
  immediate?: boolean;
}

export function FadeIn({
  as = 'div',
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  className,
  style,
  children,
  id,
  immediate = false,
}: FadeInProps) {
  const reduce = useReducedMotion();
  const Tag = MOTION_TAGS[as] as typeof motion.div;
  const hidden = { opacity: 0, x, y };
  const shown = { opacity: 1, x: 0, y: 0 };
  const transition = { delay, duration, ease: EASE };

  if (reduce) {
    return (
      <Tag id={id} className={className} style={style}>
        {children}
      </Tag>
    );
  }

  return immediate ? (
    <Tag id={id} className={className} style={style} initial={hidden} animate={shown} transition={transition}>
      {children}
    </Tag>
  ) : (
    <Tag
      id={id}
      className={className}
      style={style}
      initial={hidden}
      whileInView={shown}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={transition}
    >
      {children}
    </Tag>
  );
}

/* ───────────────────────── Magnet ─────────────────────────
   Mouse-following magnetic pull. Activates when the cursor is within
   `padding` px of the element's box. Disabled on touch / coarse pointers
   and for reduced motion. Writes transforms directly (no re-renders). */

interface MagnetProps {
  children: ReactNode;
  padding?: number;
  strength?: number;
  className?: string;
  activeTransition?: string;
  inactiveTransition?: string;
}

export function Magnet({
  children,
  padding = 120,
  strength = 3,
  className,
  activeTransition = 'transform 0.3s ease-out',
  inactiveTransition = 'transform 0.6s ease-in-out',
}: MagnetProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    if (typeof window === 'undefined' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;

    let frame = 0;
    let active = false;
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = wrap.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const within =
          Math.abs(e.clientX - cx) < r.width / 2 + padding &&
          Math.abs(e.clientY - cy) < r.height / 2 + padding;
        if (within) {
          if (!active) {
            inner.style.transition = activeTransition;
            active = true;
          }
          const dx = (e.clientX - cx) / strength;
          const dy = (e.clientY - cy) / strength;
          inner.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        } else if (active) {
          inner.style.transition = inactiveTransition;
          inner.style.transform = 'translate3d(0, 0, 0)';
          active = false;
        }
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', onMove);
    };
  }, [padding, strength, activeTransition, inactiveTransition, reduce]);

  return (
    <div ref={wrapRef} className={className}>
      <div ref={innerRef} style={{ willChange: 'transform' }}>
        {children}
      </div>
    </div>
  );
}

/* ───────────────────────── RevealText ─────────────────────────
   Scroll-driven reading reveal: each WORD fades from 0.2 to 1 opacity as
   the paragraph scrolls through the viewport. Word-level (not char-level)
   so Arabic letters keep their contextual joining. */

function RevealWord({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return (
    <span className="relative inline-block">
      <span className="invisible" aria-hidden="true">{word}</span>
      <motion.span className="absolute inset-0" style={{ opacity }} aria-hidden="true">
        {word}
      </motion.span>
    </span>
  );
}

export function RevealText({ text, className, style }: { text: string; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.4'] });
  const words = text.split(/\s+/).filter(Boolean);

  if (reduce) {
    return (
      <p ref={ref} className={className} style={style}>
        {text}
      </p>
    );
  }

  return (
    <p ref={ref} className={className} style={style}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        return (
          <span key={`${w}-${i}`}>
            <RevealWord word={w} progress={scrollYProgress} range={[start, end]} />
            {i < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </p>
  );
}

/* ───────────────────────── FitText ─────────────────────────
   Scales a single-line headline so it spans its container's full width
   (CMS names vary in length, so a fixed vw size can't fit them all). */

export function FitText({
  children,
  className,
  max = 420,
  min = 32,
  as: Tag = 'h1',
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  min?: number;
  as?: 'h1' | 'h2' | 'div' | 'p';
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<number | null>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text) return;
    let frame = 0;
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Measure at a reference size, then scale linearly.
        text.style.fontSize = '100px';
        const w = text.getBoundingClientRect().width;
        const target = box.clientWidth;
        if (w > 0 && target > 0) {
          // 0.985: leave room for the glyphs' side bearings / overhang.
          // Arabic script overhangs its measured box more than Latin.
          const k = /[\u0600-\u06FF]/.test(text.textContent || '') ? 94 : 98.5;
          const next = Math.max(min, Math.min(max, (k * target) / w));
          text.style.fontSize = `${next}px`;
          setSize(next);
        }
      });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    // Re-fit once web fonts finish loading (metrics change).
    if (document.fonts?.ready) document.fonts.ready.then(fit).catch(() => {});
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [children, min, max]);

  return (
    <div ref={boxRef} className="w-full">
      <Tag className={className} style={{ margin: 0 }}>
        <span
          ref={textRef}
          className="inline-block whitespace-nowrap"
          style={{ fontSize: size ? `${size}px` : '13vw' }}
        >
          {children}
        </span>
      </Tag>
    </div>
  );
}

/* ───────────────────────── InViewVideo ─────────────────────────
   Muted looping preview that only plays while on screen (saves CPU,
   battery and bandwidth). Falls back to the poster for reduced motion. */

export function InViewVideo({
  src,
  poster,
  className,
  label,
}: {
  src: string;
  poster?: string;
  className?: string;
  label: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      className={className}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
    />
  );
}

/* ───────────────────────── Media helpers ───────────────────────── */

export function isDirectVideo(url?: string) {
  return !!url && /\.(mp4|webm|ogg|mov)(\?|#|$)/i.test(url);
}

/** Converts YouTube / Vimeo page URLs into embeddable player URLs. */
export function toEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/i);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`;
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

/** "2026-06" → "Jun 2026" / "يونيو 2026" */
export function formatProjectDate(date: string | undefined, isRtl: boolean) {
  if (!date) return '';
  const m = date.match(/^(\d{4})-(\d{1,2})/);
  if (!m) return date;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, 1);
  if (isNaN(d.getTime())) return date;
  return d.toLocaleDateString(isRtl ? 'ar' : 'en-US', { month: 'short', year: 'numeric' });
}
