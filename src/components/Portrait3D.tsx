import { useEffect, useState, type CSSProperties } from 'react';
import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react';

interface Portrait3DProps {
  src: string;
  alt: string;
  /** Rendered size in CSS pixels (the hero works it out from the free space). */
  width: number;
  height: number;
  /** Distance from the bottom of the hero. */
  bottom?: number;
  /** Page scroll, for a gentle vertical drift. */
  scrollY: MotionValue<number>;
}

/**
 * The owner's cut-out portrait as a layered 3D object:
 * back glow → orbit ring → accent silhouette → photo → moving light.
 * The layers sit at different depths, so tilting toward the pointer
 * (or a slow sway on touch screens) reads as real depth.
 */
export default function Portrait3D({ src, alt, width, height, bottom = 0, scrollY }: Portrait3DProps) {
  const reduce = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);

  // Pointer position, -1..1 on each axis, smoothed by springs.
  const px = useSpring(0, { stiffness: 90, damping: 18, mass: 0.6 });
  const py = useSpring(0, { stiffness: 90, damping: 18, mass: 0.6 });

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    if (reduce || !finePointer) return;
    const onMove = (e: PointerEvent) => {
      px.set((e.clientX / window.innerWidth) * 2 - 1);
      py.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onLeave = () => { px.set(0); py.set(0); };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [reduce, finePointer, px, py]);

  const rotateY = useTransform(px, [-1, 1], [-14, 14]);
  const rotateX = useTransform(py, [-1, 1], [8, -8]);
  const lightX = useTransform(px, [-1, 1], [18, 82]);
  const lightY = useTransform(py, [-1, 1], [10, 55]);
  const sheen = useMotionTemplate`radial-gradient(circle at ${lightX}% ${lightY}%, rgba(255,255,255,0.24), rgba(255,255,255,0) 42%)`;
  const drift = useTransform(scrollY, [0, 900], [0, 90]);

  const silhouette: CSSProperties = {
    WebkitMaskImage: `url("${src}"), linear-gradient(to bottom, #000 55%, transparent 95%)`,
    maskImage: `url("${src}"), linear-gradient(to bottom, #000 55%, transparent 95%)`,
    WebkitMaskSize: '100% 100%, 100% 100%',
    maskSize: '100% 100%, 100% 100%',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskComposite: 'source-in',
    maskComposite: 'intersect',
  };
  // Lower part melts into the page so the photo's straight bottom edge never shows.
  const fade: CSSProperties = {
    WebkitMaskImage: 'linear-gradient(to bottom, #000 66%, transparent 98%)',
    maskImage: 'linear-gradient(to bottom, #000 66%, transparent 98%)',
  };

  const still = reduce;

  return (
    <motion.div
      className="absolute left-1/2 z-[5] pointer-events-none select-none"
      style={{ width, height, bottom, x: '-50%', y: still ? 0 : drift, perspective: 1400 }}
      data-portrait-3d
    >
      <div className={`relative w-full h-full [transform-style:preserve-3d] ${!still && !finePointer ? 'ml-sway' : ''}`}>
        <motion.div
          className="relative w-full h-full [transform-style:preserve-3d]"
          style={still ? undefined : { rotateX, rotateY }}
        >
          {/* Back glow */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 -top-[8%] w-[110%] aspect-square rounded-full opacity-60 [html.light_&]:opacity-40"
            style={{
              transform: 'translateX(-50%) translateZ(-180px)',
              background: 'radial-gradient(closest-side, color-mix(in srgb, var(--ml-accent) 55%, transparent), transparent)',
            }}
          />
          {/* Orbit ring: back half behind the figure… */}
          <Ring z={-2} spin={!still} />
          {/* Accent silhouette: a rim of light just behind the figure */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-45 blur-[16px]"
            style={{ transform: 'translateZ(-30px) scale(1.04)' }}
          >
            <div className="absolute inset-0 bg-ml-accent" style={silhouette} />
          </div>
          {/* The portrait */}
          <div className="absolute inset-0" style={{ ...fade, transform: 'translateZ(0)' }}>
            <img
              src={src}
              alt={alt}
              width={Math.round(width)}
              height={Math.round(height)}
              className="absolute inset-0 w-full h-full object-fill"
              decoding="async"
              fetchPriority="high"
              draggable={false}
            />
            {/* Light that follows the pointer, clipped to the figure */}
            {!still && finePointer && (
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 mix-blend-soft-light"
                style={{
                  backgroundImage: sheen,
                  WebkitMaskImage: `url("${src}")`,
                  maskImage: `url("${src}")`,
                  WebkitMaskSize: '100% 100%',
                  maskSize: '100% 100%',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                }}
              />
            )}
          </div>
          {/* …and front half passing in front of it */}
          <Ring z={2} spin={!still} front />
        </motion.div>
      </div>
    </motion.div>
  );
}

/** A flat ellipse at a given depth. Flat (not rotated in 3D) so it never
 *  intersects the photo's plane, which browsers render with seams. */
function Ring({ z, spin, front = false }: { z: number; spin: boolean; front?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="absolute left-1/2 top-[76%] w-[108%] aspect-square"
      style={{
        transform: `translate(-50%, -50%) translateZ(${z}px) scaleY(0.22)`,
        // Front half only, fading in softly at the sides (a hard clip would cut the glow).
        WebkitMaskImage: front ? 'linear-gradient(to bottom, transparent 47%, #000 60%)' : undefined,
        maskImage: front ? 'linear-gradient(to bottom, transparent 47%, #000 60%)' : undefined,
      }}
    >
      <div className={`absolute inset-0 rounded-full border-2 border-ml-accent/50 shadow-[0_0_36px_-4px_var(--ml-accent)] ${spin ? 'ml-orbit' : ''}`}>
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-ml-accent shadow-[0_0_20px_6px_var(--ml-accent)]" />
      </div>
      <div className="absolute inset-[8%] rounded-full border-2 border-ml-fg/10" />
    </div>
  );
}
