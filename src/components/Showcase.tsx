import { useMemo, useRef, Fragment, ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, MotionValue } from 'motion/react';
import { Play } from 'lucide-react';
import { Project, Service, Skill } from '../types';
import { projectVideos } from '../lib/videoMedia';

interface ShowcaseProps {
  currentLang: 'ar' | 'en';
  projects: Project[];
  services: Service[];
  skills: Skill[];
}

type Media = { src: string; alt: string; video?: boolean };

/**
 * Horizontal visual showcase: two rows that slide in opposite directions as
 * the page scrolls (scroll-linked, no autoplay, no scroll hijacking).
 *
 * It only ever shows REAL portfolio media (visible projects' cover + gallery
 * images). When there are fewer than 4 images, row 1 becomes a typographic
 * band of the actual services with the available work interleaved as image
 * chips, so the section never repeats one picture into a fake gallery.
 */
export default function Showcase({ currentLang, projects, services, skills }: ShowcaseProps) {
  const isRtl = currentLang === 'ar';
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  // Row 1 drifts one way, row 2 the other (reference: right / left).
  const x1 = useTransform(scrollYProgress, [0, 1], ['-28%', '-8%']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['-8%', '-28%']);

  const media = useMemo<Media[]>(() => {
    const seen = new Set<string>();
    const out: Media[] = [];
    projects
      .filter((p) => p.isVisible !== false)
      .forEach((p) => {
        const title = isRtl ? p.titleAr || p.titleEn : p.titleEn || p.titleAr;
        const vids = projectVideos(p);
        [p.image, ...(p.gallery || [])].forEach((src, i) => {
          if (src && !seen.has(src)) {
            seen.add(src);
            out.push({ src, alt: i === 0 ? title : `${title} — ${i + 1}`, video: i === 0 && vids.length > 0 });
          }
        });
        // Platform thumbnails of the clips (YouTube / Drive) count as real work too.
        vids.forEach((v, i) => {
          const src = v.parsed.thumbnail;
          if (src && !seen.has(src)) {
            seen.add(src);
            out.push({ src, alt: `${title} — ${i + 1}`, video: true });
          }
        });
      });
    return out;
  }, [projects, isRtl]);

  const serviceWords = services.map((s) => (isRtl ? s.titleAr || s.titleEn : s.titleEn || s.titleAr)).filter(Boolean);
  const skillWords = skills.map((s) => (isRtl ? s.nameAr || s.nameEn : s.nameEn || s.nameAr)).filter(Boolean);
  const row2Words = skillWords.length ? skillWords : serviceWords;

  if (media.length === 0 && serviceWords.length === 0 && row2Words.length === 0) return null;

  const imageMode = media.length >= 4;
  const half = Math.ceil(media.length / 2);
  const row1Media = imageMode ? media.slice(0, half) : media;
  const row2Media = imageMode ? media.slice(half) : media;

  return (
    <section
      ref={ref}
      id="showcase"
      aria-label={isRtl ? 'لمحة من الأعمال' : 'Work showcase'}
      className="relative bg-ml-bg pt-24 sm:pt-32 md:pt-40 pb-10 overflow-hidden"
    >
      {/* Rows are laid out LTR so the scroll direction is identical in both languages. */}
      <div dir="ltr" className="flex flex-col gap-3 sm:gap-4">
        {imageMode ? (
          <Row x={x1} reduce={!!reduce}>
            {triple(row1Media).map((m, i) => (
              <ImageTile key={i} media={m} />
            ))}
          </Row>
        ) : (
          <Row x={x1} reduce={!!reduce}>
            {triple(serviceWords).map((w, i) => (
              <Fragment key={i}>
                <WordTile word={w} outline={i % 2 === 1} />
                {row1Media.length > 0 && i % 2 === 0 ? (
                  <Chip media={row1Media[(i / 2) % row1Media.length]} />
                ) : (
                  <Dot />
                )}
              </Fragment>
            ))}
          </Row>
        )}

        {imageMode && row2Media.length > 0 ? (
          <Row x={x2} reduce={!!reduce}>
            {triple(row2Media).map((m, i) => (
              <ImageTile key={i} media={m} />
            ))}
          </Row>
        ) : (
          <Row x={x2} reduce={!!reduce}>
            {triple(row2Words).map((w, i) => (
              <Fragment key={i}>
                <WordTile word={w} outline={i % 2 === 0} small />
                <Dot />
              </Fragment>
            ))}
          </Row>
        )}
      </div>
    </section>
  );
}

function triple<T>(arr: T[]): T[] {
  return arr.length ? [...arr, ...arr, ...arr] : [];
}

function Row({ x, reduce, children }: { x: MotionValue<string>; reduce: boolean; children: ReactNode }) {
  return (
    <motion.div
      className="flex items-center gap-3 sm:gap-4 w-max"
      style={reduce ? { transform: 'translateX(-10%)' } : { x, willChange: 'transform' }}
    >
      {children}
    </motion.div>
  );
}

function ImageTile({ media }: { media: Media }) {
  return (
    <div className="group relative shrink-0 w-[300px] h-[193px] sm:w-[420px] sm:h-[270px] rounded-2xl overflow-hidden bg-ml-bg-2 border border-ml-line-2">
      <img
        src={media.src}
        alt={media.alt}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      {media.video && <PlayMark />}
    </div>
  );
}

function WordTile({ word, outline, small }: { word: string; outline?: boolean; small?: boolean }) {
  return (
    <span
      className={`shrink-0 whitespace-nowrap font-display font-black ml-caps ml-tight leading-[1.15] ${
        outline ? 'ml-outline' : 'text-ml-fg'
      }`}
      style={{ fontSize: small ? 'clamp(2rem, 5.5vw, 5rem)' : 'clamp(2.6rem, 8vw, 7.5rem)' }}
      dir="auto"
    >
      {word}
    </span>
  );
}

function Chip({ media }: { media: Media }) {
  return (
    <span className="group relative shrink-0 inline-block w-[150px] h-[84px] sm:w-[220px] sm:h-[120px] md:w-[280px] md:h-[150px] rounded-full overflow-hidden border border-ml-line bg-ml-bg-2 mx-1 sm:mx-3">
      <img
        src={media.src}
        alt={media.alt}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
      />
      {media.video && <PlayMark small />}
    </span>
  );
}

function Dot() {
  return <span className="shrink-0 w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-ml-accent mx-2 sm:mx-4" aria-hidden="true" />;
}

function PlayMark({ small }: { small?: boolean }) {
  return (
    <span className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none" aria-hidden="true">
      <span className={`${small ? 'w-8 h-8' : 'w-12 h-12'} rounded-full bg-white/90 text-black flex items-center justify-center`}>
        <Play className={`${small ? 'w-3 h-3' : 'w-4 h-4'} fill-current translate-x-[8%]`} />
      </span>
    </span>
  );
}
