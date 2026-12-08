import { useState } from 'react';
import { FileText } from 'lucide-react';
import { Skill, SiteConfig, Stat } from '../types';
import ResumePDFModal from './ResumePDFModal';
import { FadeIn, RevealText } from './ui/motion';
import { CtaButton, GhostButton, SectionHeading, scrollToSection } from './ui/primitives';

interface AboutProps {
  currentLang: 'ar' | 'en';
  config: SiteConfig;
  skills: Skill[];
  stats?: Stat[];
  t: any;
}

export default function About({ currentLang, config, skills, stats = [], t }: AboutProps) {
  const isRtl = currentLang === 'ar';
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  const bio = (isRtl ? config.aboutTextAr || config.aboutTextEn : config.aboutTextEn || config.aboutTextAr) || '';
  const name = isRtl ? config.nameAr || config.nameEn : config.nameEn || config.nameAr;
  const profession = isRtl ? config.professionAr || config.professionEn : config.professionEn || config.professionAr;
  const location = (config.resumeLocation || '').split('/').map((s) => s.trim()).filter(Boolean);
  const locationText = location.length > 1 ? (isRtl ? location[0] : location[1]) : location[0];

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative bg-ml-bg min-h-screen flex flex-col items-center justify-center px-5 sm:px-8 md:px-10 py-24 sm:py-28 md:py-32"
    >
      <div className="w-full max-w-[1400px] mx-auto flex flex-col items-center gap-10 sm:gap-14 md:gap-16">
        <SectionHeading id="about-title" index="01" eyebrow={t.aboutSecTitle} title={isRtl ? 'من أنا' : 'About me'} />

        <RevealText
          text={bio}
          className="font-display text-ml-fg font-medium text-center leading-relaxed max-w-[720px]"
          style={{ fontSize: 'clamp(1.1rem, 2.1vw, 1.6rem)' }}
        />

        {/* Identity line */}
        <FadeIn y={20} className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-ml-fg-2 font-display ml-caps ml-wide text-[11px] sm:text-xs font-medium">
          {name && <span className="text-ml-fg">{name}</span>}
          {profession && (
            <>
              <span className="w-1 h-1 rounded-full bg-ml-fg-3" aria-hidden="true" />
              <span>{profession}</span>
            </>
          )}
          {locationText && (
            <>
              <span className="w-1 h-1 rounded-full bg-ml-fg-3" aria-hidden="true" />
              <span>{locationText}</span>
            </>
          )}
        </FadeIn>

        {/* Stats (from CMS) */}
        {stats.length > 0 && (
          <dl className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-3 border-y border-ml-line">
            {stats.map((stat, i) => (
              <FadeIn
                key={stat.id}
                delay={i * 0.1}
                y={24}
                className={`flex flex-col items-center justify-center text-center py-8 sm:py-10 px-4 ${
                  i > 0 ? 'border-t sm:border-t-0 sm:border-s border-ml-line' : ''
                }`}
              >
                <dt className="mt-3 font-display ml-caps ml-wide text-[11px] sm:text-xs text-ml-fg-2">
                  {isRtl ? stat.labelAr : stat.labelEn}
                </dt>
                <dd className="order-first font-display font-black ml-heading leading-none tabular-nums" style={{ fontSize: 'clamp(2.75rem, 6vw, 5.5rem)' }}>
                  <bdi>{stat.value}</bdi>
                </dd>
              </FadeIn>
            ))}
          </dl>
        )}

        <FadeIn y={20} className="flex flex-wrap items-center justify-center gap-3 text-ml-fg">
          <CtaButton onClick={() => scrollToSection('contact')}>{isRtl ? 'تواصل معي' : 'Contact me'}</CtaButton>
          <GhostButton size="lg" onClick={() => setIsResumeOpen(true)} id="about-resume-btn">
            <FileText className="w-4 h-4" aria-hidden="true" />
            {t.downloadCv}
          </GhostButton>
        </FadeIn>
      </div>

      <ResumePDFModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
        currentLang={currentLang}
        config={config}
        skills={skills}
      />
    </section>
  );
}
