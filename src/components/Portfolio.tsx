import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, MotionValue } from 'motion/react';
import { X, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Play, Star } from 'lucide-react';
import { Project } from '../types';
import { FadeIn, InViewVideo, isDirectVideo, toEmbedUrl, formatProjectDate, EASE_OUT } from './ui/motion';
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

export default function Portfolio({ currentLang, projects, t }: PortfolioProps) {
  const isRtl = currentLang === 'ar';
  const [category, setCategory] = useState<string>('all');
  const [active, setActive] = useState<{ id: string; img: number } | null>(null);

  // Admin-hidden projects never render; order follows the CMS sortOrder.
  const visible = useMemo(
    () => projects.filter((p) => p.isVisible !== false).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)),
    [projects],
  );

  // Category filter built from the projects' real categories (only shown when useful).
  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    visible.forEach((p) => {
      const key = (p.categoryEn || p.categoryAr || '').trim();
      if (key && !seen.has(key)) seen.set(key, (isRtl ? p.categoryAr || p.categoryEn : p.categoryEn || p.categoryAr) || key);
    });
    return Array.from(seen.entries());
  }, [visible, isRtl]);

  const filtered = category === 'all' ? visible : visible.filter((p) => (p.categoryEn || p.categoryAr || '').trim() === category);
  const activeProject = active ? filtered.find((p) => p.id === active.id) || null : null;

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
                  {label}
                </button>
              ))}
            </div>
          </FadeIn>
        )}

        {filtered.length === 0 ? (
          <p className="text-center text-ml-fg-2 py-20">{isRtl ? 'لا توجد أعمال منشورة حالياً.' : 'No published projects yet.'}</p>
        ) : (
          <CardStack projects={filtered} isRtl={isRtl} t={t} onOpen={(id, img) => setActive({ id, img })} />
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
}: {
  projects: Project[];
  isRtl: boolean;
  t: any;
  onOpen: (id: string, img: number) => void;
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
}) {
  const reduce = useReducedMotion();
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
                {category && <span>{category}</span>}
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
            {project.link && (
              <GhostButton href={project.link} external className="!border-ml-accent text-ml-accent hover:!bg-ml-accent/10">
                {isRtl ? 'المشروع المباشر' : 'Live project'}
                <ArrowOut isRtl={isRtl} />
              </GhostButton>
            )}
          </div>
        </div>

        <ProjectMedia project={project} title={title} isRtl={isRtl} onOpen={(img) => onOpen(project.id, img)} />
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

  // Video-led projects
  if (project.videoUrl) {
    const direct = isDirectVideo(project.videoUrl);
    return (
      <div className={`relative overflow-hidden bg-ml-bg-3 aspect-video ${radius}`}>
        {direct ? (
          <InViewVideo src={project.videoUrl} poster={project.image} label={title} className="absolute inset-0 w-full h-full object-cover" />
        ) : project.image ? (
          <img src={project.image} alt={title} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
        ) : null}
        <button
          type="button"
          onClick={() => onOpen(0)}
          className="ml-focus absolute inset-0 flex items-center justify-center group cursor-pointer"
          aria-label={isRtl ? `تشغيل فيديو ${title}` : `Play ${title} video`}
        >
          <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-ml-fg/90 text-ml-bg flex items-center justify-center transition-transform duration-500 group-hover:scale-110">
            <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ms-1" aria-hidden="true" />
          </span>
        </button>
      </div>
    );
  }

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
  const embed = toEmbedUrl(project.videoUrl);
  const direct = isDirectVideo(project.videoUrl);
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
    category && [isRtl ? 'التصنيف' : 'Category', category],
    project.date && [isRtl ? 'التاريخ' : 'Date', formatProjectDate(project.date, isRtl)],
    type && [isRtl ? 'النوع' : 'Type', isRtl ? type.ar : type.en],
    status && [isRtl ? 'الحالة' : 'Status', isRtl ? status.ar : status.en],
  ].filter(Boolean) as [string, string][];

  const go = (dir: 1 | -1) => {
    if (list.length < 2) return;
    const next = list[(idx + dir + list.length) % list.length];
    onNavigate(next.id);
  };
  const step = (dir: 1 | -1) => imgs.length > 1 && setImgIdx((i) => (i + dir + imgs.length) % imgs.length);

  useEffect(() => {
    setImgIdx(initialImage);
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
            {project.videoUrl && (embed || direct) ? (
              <div className="relative aspect-video rounded-[24px] sm:rounded-[36px] overflow-hidden bg-ml-bg-3">
                {embed ? (
                  <iframe
                    src={embed}
                    title={title}
                    className="absolute inset-0 w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                ) : (
                  <video src={project.videoUrl} poster={project.image} controls playsInline className="absolute inset-0 w-full h-full object-contain bg-black" />
                )}
              </div>
            ) : imgs.length > 0 ? (
              <div>
                <div className="relative rounded-[24px] sm:rounded-[36px] overflow-hidden bg-ml-bg-2 border border-ml-line-2">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={`${project.id}-${imgIdx}`}
                      src={imgs[imgIdx]}
                      alt={imgIdx === 0 ? title : `${title} — ${imgIdx + 1}`}
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="w-full max-h-[78vh] object-contain mx-auto"
                      decoding="async"
                    />
                  </AnimatePresence>
                  {imgs.length > 1 && (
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
                {imgs.length > 1 && (
                  <div className="mt-4 flex gap-3 overflow-x-auto ml-no-scrollbar">
                    {imgs.map((src, i) => (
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
                <div className="whitespace-pre-line text-ml-fg-2 leading-[1.85] text-[15px] sm:text-base max-w-3xl">{content.trim()}</div>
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
