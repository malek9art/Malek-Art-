import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { Stat, SiteConfig } from '../types';
import { FadeIn, FitText, Magnet } from './ui/motion';
import { CtaButton, GhostButton } from './ui/primitives';
import Portrait3D from './Portrait3D';
import { portraitCutout } from '../lib/portrait';

const CUTOUT_RATIO = 597 / 532; // width / height of the shipped cut-out

interface HeroProps {
  currentLang: 'ar' | 'en';
  config: SiteConfig;
  stats: Stat[];
  onCtaClick: (sectionId: string) => void;
  t: any;
}

export default function Hero({ currentLang, config, onCtaClick, t }: HeroProps) {
  const isRtl = currentLang === 'ar';
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  // Gentle depth on scroll: headline drifts up and dims, brand mark lags behind.
  const headY = useTransform(scrollY, [0, 900], [0, -140]);
  const headOpacity = useTransform(scrollY, [0, 700], [1, 0.15]);
  const markY = useTransform(scrollY, [0, 900], [0, 120]);
  const bgScale = useTransform(scrollY, [0, 900], [1.05, 1.18]);

  const fullName = isRtl ? config.nameAr || config.nameEn || '' : config.nameEn || config.nameAr || '';
  const firstName = fullName.trim().split(/\s+/)[0] || (isRtl ? 'مالك' : 'Malek');
  const headline = isRtl ? `مرحباً، أنا ${firstName}` : `Hi, I’m ${firstName}`;
  const statement = isRtl ? config.heroTextAr || config.heroTextEn : config.heroTextEn || config.heroTextAr;
  const sub = isRtl ? config.heroSubAr || config.heroSubEn : config.heroSubEn || config.heroSubAr;
  const profession = isRtl ? config.professionAr || config.professionEn : config.professionEn || config.professionAr;
  const location = (config.resumeLocation || '').split('/').map((s) => s.trim()).filter(Boolean);
  const locationText = location.length > 1 ? (isRtl ? location[0] : location[1]) : location[0];

  // ── 3D portrait sizing: fill the space under the headline, standing on the bottom edge ──
  const cutout = portraitCutout(config);
  const sectionRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(CUTOUT_RATIO);
  const [box, setBox] = useState<{ w: number; h: number; bottom: number } | null>(null);

  useEffect(() => {
    if (!cutout) return;
    const probe = new Image();
    probe.onload = () => probe.naturalHeight && setRatio(probe.naturalWidth / probe.naturalHeight);
    probe.src = cutout;
  }, [cutout]);

  useEffect(() => {
    const section = sectionRef.current;
    const head = headRef.current;
    if (!cutout || !section || !head) return;
    // Layout top of an element inside the section (ignores scroll/entry transforms).
    const topIn = (el: HTMLElement) => {
      let y = 0;
      for (let n: HTMLElement | null = el; n && n !== section; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
      return y;
    };
    const measure = () => {
      const bar = barRef.current;
      const vw = window.innerWidth;
      const sh = section.clientHeight;
      const headBottom = topIn(head) + head.offsetHeight;
      let maxW = vw < 640 ? vw * 1.05 : vw < 1024 ? vw * 0.8 : Math.min(vw * 0.5, 900);
      let bottom = 0;
      let h: number;
      if (vw >= 1024 && bar) {
        // Wide screens: stand on the bottom edge, between the text block and the buttons.
        const center = section.getBoundingClientRect().left + section.clientWidth / 2;
        let free = Infinity;
        for (const child of Array.from(bar.children) as HTMLElement[]) {
          const r = child.getBoundingClientRect();
          free = Math.min(free, r.right < center ? center - r.right : r.left > center ? r.left - center : 0);
        }
        // The lower part fades out, so it may pass a little under the side text.
        if (Number.isFinite(free)) maxW = Math.min(maxW, Math.max(2 * free + 140, vw * 0.3));
        h = sh - headBottom + sh * 0.06; // head tucks slightly behind the headline
      } else {
        // Phones & tablets: sit between the headline and the text, no overlap.
        const barTop = bar ? topIn(bar) : sh;
        bottom = Math.max(0, sh - barTop - 8);
        h = barTop + 8 - headBottom + sh * 0.015;
      }
      h = Math.max(h, sh * 0.3);
      let w = h * ratio;
      if (w > maxW) { w = maxW; h = w / ratio; }
      setBox({ w, h, bottom });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    ro.observe(head);
    if (barRef.current) ro.observe(barRef.current);
    return () => ro.disconnect();
  }, [cutout, ratio]);

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-label={isRtl ? 'المقدمة' : 'Introduction'}
      className="relative h-[100svh] min-h-[600px] md:min-h-[680px] flex flex-col overflow-hidden bg-ml-bg"
    >
      {/* Ambient backdrop: the CMS hero image, heavily toned down so typography leads. */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {config.heroBgImg ? (
          <motion.img
            src={config.heroBgImg}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-[0.09] [html.light_&]:opacity-[0.06]"
            style={reduce ? undefined : { scale: bgScale }}
            decoding="async"
            fetchPriority="high"
          />
        ) : null}
        <div className="absolute -top-1/3 start-1/2 w-[70vw] h-[70vw] max-w-[1100px] max-h-[1100px] -translate-x-1/2 rtl:translate-x-1/2 rounded-full bg-ml-accent-2/25 blur-[140px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,var(--ml-bg)_78%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ml-bg to-transparent" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col w-full max-w-[1600px] mx-auto px-5 sm:px-8 md:px-10 pt-[88px] md:pt-[104px] pb-7 sm:pb-8 md:pb-10">
        {/* Meta row */}
        <FadeIn immediate y={-20} className="flex items-center justify-between gap-4 text-ml-fg-2">
          <p className="font-display ml-caps ml-wide text-[11px] sm:text-xs md:text-sm font-medium">{profession}</p>
          <p className="flex items-center gap-2 font-display ml-caps ml-wide text-[11px] sm:text-xs md:text-sm font-medium">
            <span className="relative flex w-2 h-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
              <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-400" />
            </span>
            <span>{isRtl ? 'متاح للمشاريع' : 'Available for projects'}</span>
            {locationText && <span className="hidden sm:inline text-ml-fg-3">· {locationText}</span>}
          </p>
        </FadeIn>

        {/* Headline */}
        <motion.div ref={headRef} style={reduce ? undefined : { y: headY, opacity: headOpacity }} className="mt-5 sm:mt-6 md:mt-4 overflow-hidden">
          <FadeIn immediate delay={0.15} y={40}>
            <FitText
              as="h1"
              max={360}
              className="ml-heading font-display font-black ml-caps ml-tight leading-none rtl:leading-[1.35] pb-[0.04em]"
            >
              {headline}
            </FitText>
          </FadeIn>
        </motion.div>

        <div className="flex-1" />

        {/* Bottom bar */}
        <div ref={barRef} className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 sm:gap-10">
          <FadeIn immediate delay={0.35} y={20} className="max-w-[34ch] sm:max-w-[30ch] md:max-w-[36ch]">
            <p
              className="font-display ml-caps font-light ml-wide leading-snug text-ml-fg"
              style={{ fontSize: 'clamp(0.95rem, 1.45vw, 1.45rem)', letterSpacing: isRtl ? undefined : '0.04em' }}
            >
              {statement}
            </p>
            {sub && (
              <p className="hidden md:block mt-4 text-sm leading-relaxed text-ml-fg-2 max-w-[48ch]">{sub}</p>
            )}
          </FadeIn>

          <FadeIn immediate delay={0.5} y={20} className="flex flex-wrap items-center gap-3 shrink-0 text-ml-fg">
            <CtaButton onClick={() => onCtaClick('contact')} id="hero-contact-cta">
              {t.heroCtaContact}
            </CtaButton>
            <GhostButton onClick={() => onCtaClick('portfolio')} size="lg" id="hero-work-cta">
              {t.heroCtaWork}
            </GhostButton>
          </FadeIn>
        </div>
      </div>

      {/* Portrait: large cut-out in 3D when a transparent version exists */}
      {cutout && box && (
        <Portrait3D
          src={cutout}
          alt={fullName || (isRtl ? 'الصورة الشخصية' : 'Portrait')}
          width={box.w}
          height={box.h}
          bottom={box.bottom}
          scrollY={scrollY}
        />
      )}

      {/* Otherwise the framed profile photo */}
      {!cutout && config.profileImg && (
        <motion.div
          style={reduce ? undefined : { y: markY }}
          className="absolute z-[5] left-1/2 -translate-x-1/2 top-[50%] sm:top-[52%] -translate-y-1/2 pointer-events-auto"
        >
          <FadeIn immediate delay={0.6} y={30}>
            <Magnet padding={150} strength={3}>
              <div className="relative ml-float">
                <div className="absolute -inset-8 rounded-full bg-ml-accent/25 blur-3xl" aria-hidden="true" />
                <img
                  src={config.profileImg}
                  alt={isRtl ? `شعار ${config.logoTextAr || 'مالك لوجيك'}` : `${config.logoTextEn || 'Malek Logic'} brand mark`}
                  className="relative w-[132px] sm:w-[170px] md:w-[210px] lg:w-[240px] aspect-square object-cover rounded-[28%] border border-ml-line shadow-[0_40px_80px_-20px_rgba(0,0,0,0.7)] -rotate-6"
                  decoding="async"
                  draggable={false}
                />
              </div>
            </Magnet>
          </FadeIn>
        </motion.div>
      )}

      {/* Scroll cue (the portrait takes the centre when shown) */}
      {!cutout && <button
        type="button"
        onClick={() => onCtaClick('showcase')}
        className="ml-focus hidden lg:flex absolute z-10 bottom-10 left-1/2 -translate-x-1/2 w-11 h-11 rounded-full border border-ml-line text-ml-fg-2 hover:text-ml-fg items-center justify-center cursor-pointer"
        aria-label={isRtl ? 'مرّر للأسفل' : 'Scroll down'}
      >
        <ArrowDown className="w-4 h-4 animate-bounce" />
      </button>}
    </section>
  );
}
