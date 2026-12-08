import { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Project, Service, Skill } from '../types';
import { FadeIn, EASE_OUT } from './ui/motion';
import { SectionHeading } from './ui/primitives';

interface SkillsProps {
  currentLang: 'ar' | 'en';
  skills: Skill[];
  services: Service[];
  projects: Project[];
  t: any;
}

/**
 * Creative skills & tools. Everything shown comes from the CMS:
 * skills (with the levels already stored there) grouped by category, plus a
 * tools list collected from services/projects' `technologies` when present.
 */
export default function Skills({ currentLang, skills, services, projects, t }: SkillsProps) {
  const isRtl = currentLang === 'ar';
  const reduce = useReducedMotion();

  const groups = useMemo(() => {
    const map = new Map<string, Skill[]>();
    skills.forEach((s) => {
      const key = (isRtl ? s.categoryAr || s.categoryEn : s.categoryEn || s.categoryAr) || '—';
      map.set(key, [...(map.get(key) || []), s]);
    });
    return Array.from(map.entries());
  }, [skills, isRtl]);

  const tools = useMemo(() => {
    const set = new Set<string>();
    services.forEach((s) => s.technologies?.forEach((x) => x && set.add(x.trim())));
    projects.filter((p) => p.isVisible !== false).forEach((p) => p.technologies?.forEach((x) => x && set.add(x.trim())));
    return Array.from(set);
  }, [services, projects]);

  if (skills.length === 0 && tools.length === 0) return null;

  let counter = 0;

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative bg-ml-bg px-5 sm:px-8 md:px-10 py-20 sm:py-28 md:py-32">
      <div className="max-w-[1400px] mx-auto grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 self-start">
          <SectionHeading id="skills-title" index="04" eyebrow={t.aboutSkillsTitle} title={isRtl ? 'الأدوات' : 'Toolkit'} align="start" size="lg" />
        </div>

        <div className="space-y-12 sm:space-y-14">
          {groups.map(([category, items]) => (
            <div key={category}>
              <FadeIn y={16}>
                <p className="font-display ml-caps ml-wide text-[11px] sm:text-xs text-ml-fg-3 mb-2">{category}</p>
              </FadeIn>
              <ul>
                {items.map((skill) => {
                  const n = ++counter;
                  const pct = Math.max(0, Math.min(100, Number(skill.percentage) || 0));
                  return (
                    <FadeIn as="li" key={skill.id} y={20} delay={(n % 6) * 0.05} id={`about-skill-${skill.id}`} className={`group py-5 sm:py-6 ${pct > 0 ? '' : 'border-b border-ml-line'}`}>
                      <div className="flex items-baseline justify-between gap-6">
                        <span className="font-display font-medium ml-caps text-ml-fg transition-colors group-hover:text-ml-accent" style={{ fontSize: 'clamp(1.05rem, 2vw, 1.75rem)' }}>
                          {isRtl ? skill.nameAr || skill.nameEn : skill.nameEn || skill.nameAr}
                        </span>
                        {pct > 0 && <span className="font-display tabular-nums text-sm text-ml-fg-2">{pct}%</span>}
                      </div>
                      {pct > 0 && (
                        // The full-width track triggers the reveal (a scaled-to-zero fill can't be observed).
                        <motion.div
                          className="mt-4 h-px w-full bg-ml-line"
                          role="presentation"
                          initial={reduce ? false : 'hidden'}
                          whileInView="shown"
                          viewport={{ once: true, amount: 0.5 }}
                        >
                          <motion.div
                            className="h-full bg-ml-fg origin-left rtl:origin-right"
                            style={{ width: `${pct}%` }}
                            variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1 } }}
                            transition={{ duration: 1.2, ease: EASE_OUT }}
                          />
                        </motion.div>
                      )}
                    </FadeIn>
                  );
                })}
              </ul>
            </div>
          ))}

          {tools.length > 0 && (
            <FadeIn y={20}>
              <p className="font-display ml-caps ml-wide text-[11px] sm:text-xs text-ml-fg-3 mb-4">{isRtl ? 'البرامج والأدوات' : 'Software & tools'}</p>
              <ul className="flex flex-wrap gap-2">
                {tools.map((tool) => (
                  <li key={tool} className="rounded-full border border-ml-line px-4 py-2 text-sm text-ml-fg-2 hover:text-ml-fg hover:border-ml-fg/40 transition-colors">
                    {tool}
                  </li>
                ))}
              </ul>
            </FadeIn>
          )}
        </div>
      </div>
    </section>
  );
}
