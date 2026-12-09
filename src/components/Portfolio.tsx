import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, MotionValue } from 'motion/react';
import { X, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Play, Star, Clapperboard } from 'lucide-react';
import { Project } from '../types';
import { FadeIn, InViewVideo, formatProjectDate, EASE_OUT } from './ui/motion';
import { projectVideos, videoKindLabel, providerLabel, isVideoProject, type ParsedVideo } from '../lib/videoMedia';
import { ArrowOut, GhostButton, SectionHeading } from './ui/primitives';

interface PortfolioProps {
  currentLang: 'ar' | 'en';
  projects: Project[];
  t: any;
}

const statusLabels: Record<string, { ar: string; en: string }> = {
  live: { ar: 'مباشر', en: 'Live' },
  beta: { ar: 'تجريبي', en: 'Beta' },
  'coming-soon': { ar: 'قريباً', en: 'Coming soon' },
  archived: { ar: 'مؤرشف', en: 'Archived' },
};

const typeLabels: Record<string, { ar: string; en: string }> = {
  system: { ar: 'نظام', en: 'System' },
  app: { ar: 'تطبيق', en: 'App' },
  platform: { ar: 'منصة', en: 'Platform' },
  website: { ar: 'موقع ويب', en: 'Website' },
  plugin: { ar: 'إضافة', en: 'Plugin' },
};

const tx = (p: Project, isRtl: boolean) => ({
  title: (isRtl ? p.titleAr || p.titleEn : p.titleEn || p.titleAr)?.trim() || '',
  desc: isRtl ? p.descriptionAr || p.descriptionEn : p.descriptionEn || p.descriptionAr,
  content: isRtl ? p.contentAr || p.contentEn : p.contentEn || p.contentAr,
  category: isRtl ? p.categoryAr || p.categoryEn : p.categoryEn || p.categoryAr,
});

const imagesOf = (p: Project) => [p.image, ...(p.gallery || [])].filter(Boolean) as string[];

/** Filter key/label: video work is grouped by kind (Event, Promo...), design work by its category. */
const groupOf = (p: Project, isRtl: boolean): [string, string] | null => {
  if (isVideoProject(p)) return [`video:${p.videoKind || 'other'}`, videoKindLabel(p.videoKind, isRtl)];
  const key = (p.categoryEn || p.categoryAr || '').trim();
  return key ? [key, (isRtl ? p.categoryAr || p.categoryEn : p.categoryEn || p.categoryAr) || key] : null;
};

type PlayerState = { id: string; idx: number } | null;

export default function Portfolio({ currentLang, projects, t }: PortfolioProps) {
  const isRtl = currentLang === 'ar';
  const [category, setCategory] = useState<string>('all');
  const [active, setActive] = useState<{ id: string; img: number } | null>(null);
  const [player, setPlayer] = useState<PlayerState>(null);

  // Admin-hidden projects never render; order follows the CMS sortOrder.
  const visible = useMemo(
    () => projects.filter((p) => p.isVisible !== false).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)),
    [projects],
  );

  // Category filter built from the projects' real categories (only shown when useful).
  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    visible.forEach((p) => {
      const g = groupOf(p, isRtl);
      if (g && !seen.has(g[0])) seen.set(g[0], g[1]);
    });
    return Array.from(seen.entries());
  }, [visible, isRtl]);

  const filtered = category === 'all' ? visible : visible.filter((p) => groupOf(p, isRtl)?.[0] === category);
  const activeProject = active ? filtered.find((p) => p.id === active.id) || null : null;
  const playerProject = player ? visible.find((p) => p.id === player.id) || null : null;

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-title"
      className="relative z-10 -mt-10 sm:-mt-12 md:-mt-14 bg-ml-bg rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-4 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-16 sm:pb-24"
    >
      <div className="max-w-[1400px] mx-auto">
        <div className="mb-10 sm:mb-14 md:mb-20">
          <SectionHeading id="portfolio-title" index="03" eyebrow={t.portfolioSecTitle} title={isRtl ? 'أعمال مختارة' : 'Selected Work'} />
        </div>

        {categories.length > 1 && (
          <FadeIn y={16} className="mb-10 sm:mb-14 flex justify-center">
            <div role="tablist" aria-label={isRtl ? 'تصفية حسب التصنيف' : 'Filter by category'} className="flex flex-wrap justify-center gap-2">
              {[['all', t.filterAll] as [string, string], ...categories].map(([key, label]) => (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  aria-selected={category === key}
                  onClick={() => setCategory(key)}
                  className={`ml-focus rounded-full px-4 py-2 text-xs sm:text-sm font-display ml-caps ml-wide border transition-colors cursor-pointer ${
                    category === key ? 'bg-ml-fg text-ml-bg border-ml-fg' : 'border-ml-line text-ml-fg-2 hover:text-ml-fg hover:border-ml-fg/40'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {key.startsWith('video:') && <Play className="w-3 h-3 fill-current" aria-hidden="true" />}
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </FadeIn>
        )}

        {filtered.length === 0 ? (
          <p className="text-center text-ml-fg-2 py-20">{isRtl ? 'لا توجد أعمال منشورة حالياً.' : 'No published projects yet.'}</p>
        ) : (
          <CardStack
            projects={filtered}
            isRtl={isRtl}
            t={t}
            onOpen={(id, img) => setActive({ id, img })}
            onPlay={(id, idx) => setPlayer({ id, idx })}
          />
        )}
      </div>

      {/* Portaled to <body> so the section's stacking context can't trap it under the header. */}
      {createPortal(
      <AnimatePresence>
        {activeProject && (
          <ProjectModal
            key="project-modal"
            project={activeProject}
            initialImage={active?.img || 0}
            list={filtered}
            isRtl={isRtl}
            t={t}
            onNavigate={(id) => setActive({ id, img: 0 })}
            onClose={() => setActive(null)}
          />
        )}
        {playerProject && player && (
          <VideoPlayerModal
            key="video-player"
            project={playerProject}
            index={player.idx}
            isRtl={isRtl}
            onIndex={(idx) => setPlayer({ id: playerProject.id, idx })}
            onClose={() => setPlayer(null)}
          />
        )}
      </AnimatePresence>,
      document.body,
      )}
    </section>
  );
}

/* ───────────────────────── Sticky card stack ───────────────────────── */

function CardStack({
  projects,
  isRtl,
  t,
  onOpen,
  onPlay,
}: {
  projects: Project[];
  isRtl: boolean;
  t: any;
  onOpen: (id: string, img: number) => void;
  onPlay: (id: string, idx: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const n = projects.length;

  return (
    <div ref={ref} className="relative">
      {projects.map((p, i) => {
        const targetScale = 1 - (n - 1 - i) * 0.03;
        return (
          <ProjectCard
            key={p.id}
            project={p}
            index={i}
            total={n}
            isRtl={isRtl}
            t={t}
            progress={scrollYProgress}
            range={[i / n, 1]}
            targetScale={targetScale}
            onOpen={onOpen}
            onPlay={onPlay}
          />
        );
      })}
    </div>
  );
}

function ProjectCard({
  project,
  index,
  total,
  isRtl,
  t,
  progress,
  range,
  targetScale,
  onOpen,
  onPlay,
}: {
  project: Project;
  index: number;
  total: number;
  isRtl: boolean;
  t: any;
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
  onOpen: (id: string, img: number) => void;
  onPlay: (id: string, idx: number) => void;
}) {
  const reduce = useReducedMotion();
  const isVideo = isVideoProject(project);
  const client = isRtl ? project.clientAr || project.clientEn : project.clientEn || project.clientAr;
  const scale = useTransform(progress, range, [1, targetScale]);
  const { title, desc, category } = tx(project, isRtl);
  const date = formatProjectDate(project.date, isRtl);
  const stackable = total > 1;

  return (
    // Each card gets its own tall slot; on md+ the card sticks so the next one slides over it.
    <div className={`${stackable ? 'md:min-h-[85vh]' : ''} mb-6 md:mb-0 flex items-start justify-center`}>
      <motion.article
        style={{
          scale: reduce || !stackable ? 1 : scale,
          top: `calc(6rem + ${index * 28}px)`,
          transformOrigin: 'top center',
        }}
        className={`${stackable ? 'md:sticky' : ''} w-full rounded-[32px] sm:rounded-[44px] md:rounded-[56px] border-2 border-ml-fg/15 bg-ml-bg-2 p-4 sm:p-6 md:p-8 shadow-[0_-20px_60px_-30px_rgba(0,0,0,0.8)]`}
        aria-labelledby={`project-title-${project.id}`}
      >
        {/* Top row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-10 px-1 sm:px-2 pt-1 pb-5 sm:pb-7">
          <div className="flex items-start gap-4 sm:gap-6 md:gap-8 min-w-0">
            <span
              className="font-display font-black leading-[0.85] tabular-nums ml-heading shrink-0"
              style={{ fontSize: 'clamp(3rem, 9vw, 130px)' }}
              aria-hidden="true"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="min-w-0 pt-1 md:pt-3">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display ml-caps ml-wide text-[11px] sm:text-xs text-ml-fg-2">
                {isVideo && (
                  <span className="inline-flex items-center gap-1.5 text-ml-accent">
                    <Clapperboard className="w-3.5 h-3.5" aria-hidden="true" />
                    {videoKindLabel(project.videoKind, isRtl)}
                  </span>
                )}
                {category && <span>{isVideo ? `· ${category}` : category}</span>}
                {client && <span className="text-ml-fg-3">· {client}</span>}
                {date && <span className="text-ml-fg-3">· {date}</span>}
                {project.isFeatured && (
                  <span className="inline-flex items-center gap-1 text-ml-accent">
                    <Star className="w-3 h-3" aria-hidden="true" /> {isRtl ? 'مميز' : 'Featured'}
                  </span>
                )}
              </p>
              <h3
                id={`project-title-${project.id}`}
                className="mt-2 font-display font-semibold ml-caps ml-tight text-ml-fg leading-[1.05] rtl:leading-[1.35]"
                style={{ fontSize: 'clamp(1.5rem, 3.6vw, 3.25rem)' }}
              >
                {title}
              </h3>
              {desc && <p className="mt-3 text-sm sm:text-base text-ml-fg-2 leading-relaxed max-w-2xl line-clamp-3">{desc}</p>}
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0 text-ml-fg">
            <GhostButton onClick={() => onOpen(project.id, 0)} id={`project-open-${project.id}`}>
              {t.viewProject}
            </GhostButton>
            {isVideo && (
              <GhostButton
                onClick={() => onPlay(project.id, 0)}
                id={`project-play-${project.id}`}
                className="!border-ml-accent text-ml-accent hover:!bg-ml-accent/10"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                {isRtl ? 'شاهد الفيديو' : 'Watch video'}
              </GhostButton>
            )}
            {project.link && !isVideo && (
              <GhostButton href={project.link} external className="!border-ml-accent text-ml-accent hover:!bg-ml-accent/10">
                {isRtl ? 'المشروع المباشر' : 'Live project'}
                <ArrowOut isRtl={isRtl} />
              </GhostButton>
            )}
          </div>
        </div>

        {isVideo ? (
          <VideoMedia project={project} title={title} isRtl={isRtl} onPlay={(idx) => onPlay(project.id, idx)} />
        ) : (
          <ProjectMedia project={project} title={title} isRtl={isRtl} onOpen={(img) => onOpen(project.id, img)} />
        )}
      </motion.article>
    </div>
  );
}

/* Media layout adapts to what each project actually has. */
function ProjectMedia({
  project,
  title,
  isRtl,
  onOpen,
}: {
  project: Project;
  title: string;
  isRtl: boolean;
  onOpen: (img: number) => void;
}) {
  const imgs = imagesOf(project);
  const radius = 'rounded-[24px] sm:rounded-[36px] md:rounded-[44px]';
  const tile = (src: string, i: number, cls: string, eager = false) => (
    <button
      type="button"
      key={i}
      onClick={() => onOpen(i)}
      className={`ml-focus group relative overflow-hidden bg-ml-bg-3 cursor-zoom-in ${radius} ${cls}`}
      aria-label={isRtl ? `عرض صورة ${i + 1} من ${title}` : `View image ${i + 1} of ${title}`}
    >
      <img
        src={src}
        alt={i === 0 ? title : `${title} — ${i + 1}`}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
      />
    </button>
  );

  if (imgs.length === 0) return null;

  if (imgs.length === 1) {
    return <div className="relative">{tile(imgs[0], 0, 'block w-full aspect-[3/2] lg:aspect-[16/10]')}</div>;
  }

  if (imgs.length === 2) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-[2fr_3fr] gap-3 sm:gap-4">
        {tile(imgs[1], 1, 'block w-full aspect-[4/3] sm:aspect-auto sm:h-full min-h-[220px]')}
        {tile(imgs[0], 0, 'block w-full aspect-[4/3]')}
      </div>
    );
  }

  // 3+ images: reference layout — two stacked on one side, one tall feature image.
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[2fr_3fr] gap-3 sm:gap-4">
      <div className="grid grid-cols-2 sm:grid-cols-1 gap-3 sm:gap-4">
        {tile(imgs[1], 1, 'block w-full h-[clamp(130px,16vw,230px)]')}
        {tile(imgs[2], 2, 'block w-full h-[clamp(130px,22vw,340px)]')}
      </div>
      {tile(imgs[0], 0, 'block w-full min-h-[240px] sm:min-h-0 sm:h-full')}
    </div>
  );
}

/* ───────────────────────── Video work ───────────────────────── */

/** Default to `relative` unless the caller already positions the element. */
const pos = (cls: string) => (/\b(absolute|fixed)\b/.test(cls) ? '' : 'relative');

const frameAspect = (o: ParsedVideo['orientation']) =>
  o === 'vertical' ? 'aspect-[9/16]' : o === 'square' ? 'aspect-square' : 'aspect-video';

/** Poster for a clip: platform thumbnail → project cover → designed placeholder. */
function VideoPoster({
  parsed,
  fallback,
  title,
  label,
  isRtl,
  className = '',
  size = 'lg',
  preview = false,
  onPlay,
}: {
  parsed: ParsedVideo;
  fallback?: string;
  title: string;
  label?: string;
  isRtl: boolean;
  className?: string;
  size?: 'lg' | 'sm';
  /** Muted in-view preview for direct video files. */
  preview?: boolean;
  onPlay: () => void;
}) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const thumb = (!thumbFailed && parsed.thumbnail) || fallback || null;
  const big = size === 'lg';

  return (
    <button
      type="button"
      onClick={onPlay}
      className={`ml-focus group ${pos(className)} block w-full overflow-hidden bg-ml-bg-3 cursor-pointer ${className}`}
      aria-label={isRtl ? `تشغيل: ${label || title}` : `Play: ${label || title}`}
    >
      {preview && parsed.provider === 'file' ? (
        <InViewVideo src={parsed.url} poster={fallback} label={title} className="absolute inset-0 w-full h-full object-cover" />
      ) : thumb ? (
        <img
          src={thumb}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setThumbFailed(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--ml-accent-2),transparent_60%),linear-gradient(160deg,var(--ml-bg-2),var(--ml-bg))]" aria-hidden="true">
          <Clapperboard className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[140%] w-8 h-8 text-ml-fg/25" />
        </span>
      )}

      {/* Cinematic shading so badges and the play button always read. */}
      <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30 transition-opacity duration-500 group-hover:opacity-80" aria-hidden="true" />

      <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
        <span
          className={`${big ? 'w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24' : 'w-11 h-11 sm:w-12 sm:h-12'} rounded-full bg-white/90 text-black flex items-center justify-center shadow-[0_20px_50px_-10px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:scale-110`}
        >
          <Play className={`${big ? 'w-6 h-6 sm:w-8 sm:h-8' : 'w-4 h-4'} fill-current translate-x-[8%]`} />
        </span>
      </span>

      <span className="absolute top-3 start-3 sm:top-4 sm:start-4 flex flex-wrap gap-1.5" aria-hidden="true">
        <span className="rounded-full bg-black/55 backdrop-blur px-2.5 py-1 text-[10px] sm:text-[11px] font-display ml-caps ml-wide text-white">
          {providerLabel[parsed.provider]}
        </span>
      </span>
      {label && (
        <span
          className={`absolute bottom-0 inset-x-0 p-3 sm:p-4 text-start text-white ${big ? 'text-sm sm:text-base' : 'text-[11px] sm:text-xs'} font-medium leading-snug line-clamp-2`}
          aria-hidden="true"
        >
          {label}
        </span>
      )}
    </button>
  );
}

/** Card media for video work: one cinematic poster, or a reel strip for vertical clips. */
function VideoMedia({
  project,
  title,
  isRtl,
  onPlay,
}: {
  project: Project;
  title: string;
  isRtl: boolean;
  onPlay: (idx: number) => void;
}) {
  const vids = projectVideos(project);
  const radius = 'rounded-[24px] sm:rounded-[36px] md:rounded-[44px]';
  const clipLabel = (v: (typeof vids)[number], i: number) =>
    (isRtl ? v.titleAr || v.titleEn : v.titleEn || v.titleAr) || (i === 0 ? undefined : `${isRtl ? 'مقطع' : 'Clip'} ${i + 1}`);
  const duration = project.duration;

  // Vertical work (Reels / Shorts / TikTok): phone-shaped posters side by side.
  if (vids[0].parsed.orientation === 'vertical') {
    const shown = vids.slice(0, 4);
    return (
      <div className="flex gap-3 sm:gap-4 overflow-x-auto ml-no-scrollbar snap-x snap-mandatory -mx-1 px-1 pb-1">
        {shown.map((v, i) => (
          <div key={v.parsed.url} className="snap-start shrink-0 w-[62%] min-[480px]:w-[46%] sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)] max-w-[340px]">
            <VideoPoster
              parsed={v.parsed}
              fallback={i === 0 ? project.image : undefined}
              title={title}
              label={clipLabel(v, i)}
              isRtl={isRtl}
              size="sm"
              preview
              onPlay={() => onPlay(i)}
              className={`aspect-[9/16] rounded-[22px] sm:rounded-[28px]`}
            />
          </div>
        ))}
      </div>
    );
  }

  const extras = vids.slice(1, 4);
  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="relative">
        <VideoPoster
          parsed={vids[0].parsed}
          fallback={project.image}
          title={title}
          isRtl={isRtl}
          preview
          onPlay={() => onPlay(0)}
          className={`${frameAspect(vids[0].parsed.orientation)} ${radius}`}
        />
        {duration && (
          <span className="pointer-events-none absolute bottom-4 end-4 sm:bottom-6 sm:end-6 rounded-full bg-black/60 backdrop-blur px-3 py-1 text-xs tabular-nums text-white font-display" dir="ltr">
            {duration}
          </span>
        )}
      </div>
      {extras.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {extras.map((v, i) => (
            <VideoPoster
              key={v.parsed.url}
              parsed={v.parsed}
              title={title}
              label={clipLabel(v, i + 1)}
              isRtl={isRtl}
              size="sm"
              onPlay={() => onPlay(i + 1)}
              className="aspect-video rounded-[16px] sm:rounded-[24px]"
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** Click-to-play frame: the platform player only loads once the visitor asks for it. */
function VideoFrame({
  parsed,
  title,
  poster,
  isRtl,
  autoplay = false,
  className = '',
}: {
  parsed: ParsedVideo;
  title: string;
  poster?: string;
  isRtl: boolean;
  autoplay?: boolean;
  className?: string;
}) {
  const [playing, setPlaying] = useState(autoplay);
  useEffect(() => {
    setPlaying(autoplay);
  }, [parsed.url, autoplay]);

  if (!parsed.embed) {
    // Pages that can't be embedded: show the poster and open the original.
    return (
      <div className={`${pos(className)} overflow-hidden bg-ml-bg-3 ${className}`}>
        {poster && <img src={poster} alt="" className="absolute inset-0 w-full h-full object-cover opacity-60" />}
        <a
          href={parsed.url}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-focus absolute inset-0 flex flex-col items-center justify-center gap-3 text-white bg-black/40"
        >
          <span className="w-16 h-16 rounded-full bg-white/90 text-black flex items-center justify-center">
            <Play className="w-6 h-6 fill-current translate-x-[8%]" />
          </span>
          <span className="text-sm font-medium">{isRtl ? 'مشاهدة على الموقع الأصلي' : 'Watch on the original site'}</span>
        </a>
      </div>
    );
  }

  if (!playing) {
    return (
      <VideoPoster
        parsed={parsed}
        fallback={poster}
        title={title}
        isRtl={isRtl}
        onPlay={() => setPlaying(true)}
        className={className}
      />
    );
  }

  return (
    <div className={`${pos(className)} overflow-hidden bg-black ${className}`}>
      {parsed.provider === 'file' ? (
        <video src={parsed.url} poster={poster} controls autoPlay playsInline className="absolute inset-0 w-full h-full object-contain" />
      ) : (
        <iframe
          src={parsed.autoplayEmbed || parsed.embed}
          title={title}
          className="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
    </div>
  );
}

/** Full-screen cinema player for a project's clips. */
function VideoPlayerModal({
  project,
  index,
  isRtl,
  onIndex,
  onClose,
}: {
  project: Project;
  index: number;
  isRtl: boolean;
  onIndex: (idx: number) => void;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const vids = projectVideos(project);
  const i = Math.min(Math.max(index, 0), Math.max(vids.length - 1, 0));
  const v = vids[i];
  const { title } = tx(project, isRtl);
  const clipTitle = v ? (isRtl ? v.titleAr || v.titleEn : v.titleEn || v.titleAr) : '';
  const step = (d: 1 | -1) => vids.length > 1 && onIndex((i + d + vids.length) % vids.length);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') step(isRtl ? -1 : 1);
      else if (e.key === 'ArrowLeft') step(isRtl ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!v) return null;
  const o = v.parsed.orientation;
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={isRtl ? `مشغل الفيديو: ${title}` : `Video player: ${title}`}
      id="video-player-modal"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: EASE_OUT }}
      className="fixed inset-0 z-[65] bg-black/95 backdrop-blur-sm text-white flex flex-col"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="shrink-0 flex items-center justify-between gap-4 px-4 sm:px-8 h-16 sm:h-20">
        <div className="min-w-0">
          <p className="font-display ml-caps ml-wide text-[10px] sm:text-[11px] text-white/50 truncate">
            {videoKindLabel(project.videoKind, isRtl)}
            {vids.length > 1 && <span className="tabular-nums"> · {i + 1} / {vids.length}</span>}
          </p>
          <p className="text-sm sm:text-base font-medium truncate">{clipTitle || title}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={v.parsed.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-focus hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-full border border-white/20 text-xs hover:bg-white/10"
          >
            {providerLabel[v.parsed.provider]}
            <ArrowOut isRtl={isRtl} />
          </a>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="ml-focus h-10 px-4 rounded-full bg-white text-black flex items-center gap-2 text-xs font-medium cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>{isRtl ? 'إغلاق' : 'Close'}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center gap-2 sm:gap-6 px-2 sm:px-6 pb-4">
        {vids.length > 1 && (
          <button type="button" onClick={() => step(-1)} className="ml-focus shrink-0 w-11 h-11 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 cursor-pointer" aria-label={isRtl ? 'المقطع السابق' : 'Previous clip'}>
            <PrevIcon className="w-5 h-5" />
          </button>
        )}
        <div
          className={`relative ${frameAspect(o)} ${o === 'landscape' ? 'w-full' : ''}`}
          style={
            o === 'landscape'
              ? { maxWidth: 'min(100%, calc((100svh - 9rem) * 16 / 9))' }
              : // Phone-shaped / square frames are sized by the screen height, capped by its width.
                { height: `min(calc(100svh - 9rem), calc((100vw - 8rem) * ${o === 'vertical' ? '16 / 9' : '1'}))` }
          }
        >
          <VideoFrame key={v.parsed.url} parsed={v.parsed} title={clipTitle || title} poster={i === 0 ? project.image : undefined} isRtl={isRtl} autoplay className="absolute inset-0 rounded-2xl sm:rounded-3xl" />
        </div>
        {vids.length > 1 && (
          <button type="button" onClick={() => step(1)} className="ml-focus shrink-0 w-11 h-11 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 cursor-pointer" aria-label={isRtl ? 'المقطع التالي' : 'Next clip'}>
            <NextIcon className="w-5 h-5" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

/* ───────────────────────── Case-study modal ───────────────────────── */

function ProjectModal({
  project,
  initialImage,
  list,
  isRtl,
  t,
  onNavigate,
  onClose,
}: {
  project: Project;
  initialImage: number;
  list: Project[];
  isRtl: boolean;
  t: any;
  onNavigate: (id: string) => void;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const [imgIdx, setImgIdx] = useState(initialImage);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const imgs = imagesOf(project);
  const { title, desc, content, category } = tx(project, isRtl);
  const features = (isRtl ? project.featuresAr : project.featuresEn) || [];
  const idx = list.findIndex((p) => p.id === project.id);
  const vids = projectVideos(project);
  const [vidIdx, setVidIdx] = useState(0);
  const currentVid = vids[Math.min(vidIdx, Math.max(vids.length - 1, 0))];
  // For video work the cover is the poster; extra gallery images become "stills".
  const stills = vids.length ? (project.gallery || []).filter(Boolean) : imgs;
  const client = isRtl ? project.clientAr || project.clientEn : project.clientEn || project.clientAr;
  const status = project.status ? statusLabels[project.status] : null;
  const type = project.productType ? typeLabels[project.productType] : null;
  const metrics = project.metrics
    ? ([
        project.metrics.users && [isRtl ? 'المستخدمون' : 'Users', project.metrics.users],
        project.metrics.rating && [isRtl ? 'التقييم' : 'Rating', String(project.metrics.rating)],
        project.metrics.downloads && [isRtl ? 'التحميلات' : 'Downloads', project.metrics.downloads],
        project.metrics.uptime && [isRtl ? 'الجاهزية' : 'Uptime', project.metrics.uptime],
      ].filter(Boolean) as [string, string][])
    : [];

  const metaRows = [
    vids.length > 0 && [isRtl ? 'نوع العمل' : 'Work type', videoKindLabel(project.videoKind, isRtl)],
    category && [isRtl ? 'التصنيف' : 'Category', category],
    client && [isRtl ? 'العميل' : 'Client', client],
    project.duration && [isRtl ? 'المدة' : 'Duration', project.duration],
    project.date && [isRtl ? 'التاريخ' : 'Date', formatProjectDate(project.date, isRtl)],
    type && [isRtl ? 'النوع' : 'Type', isRtl ? type.ar : type.en],
    status && [isRtl ? 'الحالة' : 'Status', isRtl ? status.ar : status.en],
  ].filter(Boolean) as [string, string][];

  const go = (dir: 1 | -1) => {
    if (list.length < 2) return;
    const next = list[(idx + dir + list.length) % list.length];
    onNavigate(next.id);
  };
  const step = (dir: 1 | -1) => stills.length > 1 && setImgIdx((i) => (i + dir + stills.length) % stills.length);

  useEffect(() => {
    setImgIdx(initialImage);
    setVidIdx(0);
  }, [project.id, initialImage]);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [project.id]);

  // Body lock, focus management, keyboard navigation.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') step(isRtl ? -1 : 1);
      else if (e.key === 'ArrowLeft') step(isRtl ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      id="project-overlay-modal"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      className="fixed inset-0 z-[60] bg-ml-bg text-ml-fg flex flex-col"
    >
      {/* Top bar */}
      <div className="shrink-0 flex items-center justify-between gap-4 px-4 sm:px-8 h-16 sm:h-20 border-b border-ml-line-2">
        <p className="font-display ml-caps ml-wide text-[11px] sm:text-xs text-ml-fg-2 truncate">
          <span className="tabular-nums">{String(idx + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</span>
          {category && <span className="hidden sm:inline"> · {category}</span>}
        </p>
        <div className="flex items-center gap-2">
          {list.length > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} className="ml-focus w-10 h-10 rounded-full border border-ml-line flex items-center justify-center hover:bg-ml-fg/10 cursor-pointer" aria-label={isRtl ? 'المشروع السابق' : 'Previous project'}>
                {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              </button>
              <button type="button" onClick={() => go(1)} className="ml-focus w-10 h-10 rounded-full border border-ml-line flex items-center justify-center hover:bg-ml-fg/10 cursor-pointer" aria-label={isRtl ? 'المشروع التالي' : 'Next project'}>
                {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>
            </>
          )}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="ml-focus h-10 px-4 rounded-full bg-ml-fg text-ml-bg flex items-center gap-2 text-xs font-display ml-caps ml-wide font-medium cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.closeBtn}</span>
            <span className="sr-only sm:hidden">{t.closeBtn}</span>
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 md:px-10 py-10 sm:py-14">
          {/* Title block */}
          <motion.div
            key={project.id}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
          >
            <h2
              id="project-modal-title"
              className="ml-heading font-display font-black ml-caps ml-tight leading-[0.98] rtl:leading-[1.3]"
              style={{ fontSize: 'clamp(2.25rem, 7vw, 7rem)' }}
            >
              {title}
            </h2>
            {desc && <p className="mt-5 max-w-3xl text-ml-fg-2 leading-relaxed" style={{ fontSize: 'clamp(1rem, 1.5vw, 1.25rem)' }}>{desc}</p>}

            <dl className="mt-8 flex flex-wrap border-y border-ml-line">
              {metaRows.map(([k, v], i) => {
                  return (
                    <div key={k} className={`py-4 sm:py-5 pe-8 sm:pe-12 ${i > 0 ? 'ps-6 sm:ps-8 border-s border-ml-line' : ''}`}>
                      <dt className="font-display ml-caps ml-wide text-[10px] sm:text-[11px] text-ml-fg-3">{k}</dt>
                      <dd className="mt-1 text-sm sm:text-base text-ml-fg">{v}</dd>
                    </div>
                  );
                })}
            </dl>
          </motion.div>

          {/* Media viewer */}
          <div className="mt-10">
            {currentVid && (
              <div className="mb-10">
                <div className={currentVid.parsed.orientation === 'vertical' ? 'flex justify-center' : ''}>
                  <VideoFrame
                    key={currentVid.parsed.url}
                    parsed={currentVid.parsed}
                    title={title}
                    poster={vidIdx === 0 ? project.image : undefined}
                    isRtl={isRtl}
                    className={`${frameAspect(currentVid.parsed.orientation)} rounded-[24px] sm:rounded-[36px] ${
                      currentVid.parsed.orientation === 'vertical' ? 'w-full max-w-[420px] max-h-[80svh]' : 'w-full'
                    }`}
                  />
                </div>
                {vids.length > 1 && (
                  <div className="mt-4">
                    <p className="font-display ml-caps ml-wide text-[11px] text-ml-fg-3 mb-3">
                      {isRtl ? `المقاطع (${vids.length})` : `Clips (${vids.length})`}
                    </p>
                    <ul className="flex gap-3 overflow-x-auto ml-no-scrollbar pb-1">
                      {vids.map((v, i) => {
                        const label = (isRtl ? v.titleAr || v.titleEn : v.titleEn || v.titleAr) || `${isRtl ? 'مقطع' : 'Clip'} ${i + 1}`;
                        const thumb = v.parsed.thumbnail || (i === 0 ? project.image : '');
                        return (
                          <li key={v.parsed.url} className="shrink-0">
                            <button
                              type="button"
                              onClick={() => setVidIdx(i)}
                              aria-current={i === vidIdx}
                              className={`ml-focus group block w-40 sm:w-48 text-start cursor-pointer transition-opacity ${i === vidIdx ? '' : 'opacity-60 hover:opacity-100'}`}
                            >
                              <span className={`relative block aspect-video rounded-xl overflow-hidden bg-ml-bg-3 border-2 ${i === vidIdx ? 'border-ml-accent' : 'border-transparent'}`}>
                                {thumb && <img src={thumb} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />}
                                <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                                  <Play className="w-5 h-5 text-white fill-current" aria-hidden="true" />
                                </span>
                              </span>
                              <span className="mt-2 block text-xs text-ml-fg-2 line-clamp-1">{label}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            )}
            {stills.length > 0 ? (
              <div>
                <div className="relative rounded-[24px] sm:rounded-[36px] overflow-hidden bg-ml-bg-2 border border-ml-line-2">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={`${project.id}-${imgIdx}`}
                      src={stills[imgIdx]}
                      alt={imgIdx === 0 ? title : `${title} — ${imgIdx + 1}`}
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="w-full max-h-[78vh] object-contain mx-auto"
                      decoding="async"
                    />
                  </AnimatePresence>
                  {stills.length > 1 && (
                    <>
                      <button type="button" onClick={() => step(-1)} className="ml-focus absolute start-3 sm:start-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-ml-bg/70 backdrop-blur border border-ml-line flex items-center justify-center cursor-pointer" aria-label={isRtl ? 'الصورة السابقة' : 'Previous image'}>
                        <PrevIcon className="w-5 h-5" />
                      </button>
                      <button type="button" onClick={() => step(1)} className="ml-focus absolute end-3 sm:end-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-ml-bg/70 backdrop-blur border border-ml-line flex items-center justify-center cursor-pointer" aria-label={isRtl ? 'الصورة التالية' : 'Next image'}>
                        <NextIcon className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>
                {stills.length > 1 && (
                  <div className="mt-4 flex gap-3 overflow-x-auto ml-no-scrollbar">
                    {stills.map((src, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setImgIdx(i)}
                        aria-label={isRtl ? `الصورة ${i + 1}` : `Image ${i + 1}`}
                        aria-current={i === imgIdx}
                        className={`ml-focus shrink-0 w-24 h-16 sm:w-28 sm:h-20 rounded-xl overflow-hidden border-2 transition-opacity cursor-pointer ${
                          i === imgIdx ? 'border-ml-accent opacity-100' : 'border-transparent opacity-50 hover:opacity-90'
                        }`}
                      >
                        <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {/* Write-up */}
          <div className="mt-12 sm:mt-16 grid gap-10 lg:grid-cols-[1fr_340px] lg:gap-16">
            <div>
              {content && (
                <RichText text={content} />
              )}
              {features.length > 0 && (
                <div className="mt-10">
                  <p className="font-display ml-caps ml-wide text-[11px] text-ml-fg-3 mb-4">{isRtl ? 'أبرز المزايا' : 'Highlights'}</p>
                  <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
                    {features.map((f, i) => (
                      <li key={i} className="flex gap-3 text-sm sm:text-[15px] text-ml-fg leading-relaxed border-b border-ml-line-2 pb-3">
                        <span className="font-display tabular-nums text-ml-fg-3 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <aside className="space-y-8 lg:sticky lg:top-6 self-start">
              {project.link && (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-cta ml-focus w-full inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-display ml-caps ml-wide text-sm font-medium"
                >
                  {t.visitLive}
                  <ArrowOut isRtl={isRtl} />
                </a>
              )}
              {metrics.length > 0 && (
                <dl className="grid grid-cols-2 gap-px bg-ml-line rounded-2xl overflow-hidden border border-ml-line">
                  {metrics.map(([k, v]) => (
                    <div key={k} className="bg-ml-bg p-4">
                      <dt className="font-display ml-caps ml-wide text-[10px] text-ml-fg-3">{k}</dt>
                      <dd className="mt-1 font-display text-xl font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {project.technologies && project.technologies.length > 0 && (
                <div>
                  <p className="font-display ml-caps ml-wide text-[11px] text-ml-fg-3 mb-3">{isRtl ? 'الأدوات' : 'Tools'}</p>
                  <ul className="flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <li key={tech} className="rounded-full border border-ml-line px-3 py-1 text-xs text-ml-fg-2">
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Project write-up. Plain text stays plain (one paragraph per block); a few
 * simple markers add structure: "## Heading", "- item" lists and "---" rules.
 */
function RichText({ text }: { text: string }) {
  type Block = { kind: 'h' | 'p' | 'ul' | 'hr'; lines: string[] };
  const blocks: Block[] = [];
  let cur: Block | null = null;
  const flush = () => { if (cur) blocks.push(cur); cur = null; };
  for (const raw of text.trim().split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) { flush(); blocks.push({ kind: 'hr', lines: [] }); continue; }
    const h = line.match(/^#{1,3}\s+(.*)$/);
    if (h) { flush(); blocks.push({ kind: 'h', lines: [h[1]] }); continue; }
    const li = line.match(/^[-•*]\s+(.*)$/);
    if (li) {
      if (cur?.kind !== 'ul') { flush(); cur = { kind: 'ul', lines: [] }; }
      cur.lines.push(li[1]);
      continue;
    }
    if (cur?.kind !== 'p') { flush(); cur = { kind: 'p', lines: [] }; }
    cur.lines.push(line);
  }
  flush();

  return (
    <div className="max-w-3xl text-ml-fg-2 leading-[1.85] text-[15px] sm:text-base">
      {blocks.map((b, i) => {
        if (b.kind === 'hr') return <hr key={i} className="my-8 border-ml-line" />;
        if (b.kind === 'h') {
          return (
            <h3 key={i} className="mt-10 first:mt-0 mb-3 font-display text-lg sm:text-xl font-semibold text-ml-fg">
              {b.lines[0]}
            </h3>
          );
        }
        if (b.kind === 'ul') {
          return (
            <ul key={i} className="my-4 space-y-2">
              {b.lines.map((l, j) => (
                <li key={j} className="flex gap-3">
                  <span className="mt-[0.7em] w-1.5 h-1.5 rounded-full bg-ml-accent shrink-0" aria-hidden="true" />
                  <span>{l}</span>
                </li>
              ))}
            </ul>
          );
        }
        return <p key={i} className="my-4 first:mt-0 whitespace-pre-line">{b.lines.join('\n')}</p>;
      })}
    </div>
  );
}
