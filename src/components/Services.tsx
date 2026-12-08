import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Plus, Star } from 'lucide-react';
import { Service } from '../types';
import { FadeIn, EASE_OUT } from './ui/motion';
import { SectionHeading } from './ui/primitives';

interface ServicesProps {
  currentLang: 'ar' | 'en';
  services: Service[];
  t: any;
}

const tierLabels: Record<string, { ar: string; en: string }> = {
  basic: { ar: 'أساسي', en: 'Basic' },
  standard: { ar: 'قياسي', en: 'Standard' },
  premium: { ar: 'متقدم', en: 'Premium' },
  enterprise: { ar: 'مؤسسي', en: 'Enterprise' },
};

function hasDetails(s: Service) {
  return !!(
    s.featuresAr?.length ||
    s.featuresEn?.length ||
    s.processAr?.length ||
    s.processEn?.length ||
    s.technologies?.length ||
    s.deliveryTimeAr ||
    s.deliveryTimeEn ||
    s.stats
  );
}

export default function Services({ currentLang, services, t }: ServicesProps) {
  const isRtl = currentLang === 'ar';
  const [openId, setOpenId] = useState<string | null>(null);
  const reduce = useReducedMotion();

  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="relative z-0 bg-ml-inv-bg text-ml-inv-fg rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-32 sm:pb-36 md:pb-44"
    >
      <div className="max-w-[1400px] mx-auto">
        <div className="mb-14 sm:mb-20 md:mb-28">
          <SectionHeading id="services-title" index="02" eyebrow={t.servicesSubtitle} title={isRtl ? 'الخدمات' : 'Services'} tone="inverted" />
        </div>

        {services.length === 0 ? (
          <p className="text-center text-ml-inv-fg-2">{isRtl ? 'لا توجد خدمات حالياً.' : 'No services yet.'}</p>
        ) : (
          <ul className="max-w-5xl mx-auto">
            {services.map((service, i) => {
              const title = isRtl ? service.titleAr || service.titleEn : service.titleEn || service.titleAr;
              const desc = isRtl ? service.descriptionAr || service.descriptionEn : service.descriptionEn || service.descriptionAr;
              const category = isRtl ? service.categoryAr : service.categoryEn;
              const expandable = hasDetails(service);
              const open = openId === service.id;
              const panelId = `service-panel-${service.id}`;

              const Header = (
                <div className="flex items-start gap-5 sm:gap-8 md:gap-12 w-full">
                  <span
                    className="font-display font-black leading-[0.85] tabular-nums shrink-0 transition-colors duration-500 group-hover:text-ml-accent"
                    style={{ fontSize: 'clamp(3rem, 10vw, 140px)', width: '1.3em' }}
                    aria-hidden="true"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0 pt-1 sm:pt-2 md:pt-4">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h3 className="font-display font-medium ml-caps leading-tight" style={{ fontSize: 'clamp(1.1rem, 2.2vw, 2.1rem)' }}>
                        {title}
                      </h3>
                      {service.isPopular && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-ml-inv-line px-2.5 py-0.5 text-[10px] font-display ml-caps ml-wide">
                          <Star className="w-3 h-3" aria-hidden="true" />
                          {isRtl ? 'الأكثر طلباً' : 'Popular'}
                        </span>
                      )}
                    </div>
                    {category && <p className="mt-1 font-display ml-caps ml-wide text-[11px] text-ml-inv-fg-2">{category}</p>}
                    <p className="mt-3 font-light leading-relaxed max-w-2xl text-ml-inv-fg-2" style={{ fontSize: 'clamp(0.9rem, 1.5vw, 1.2rem)' }}>
                      {desc}
                    </p>
                  </div>
                  {expandable && (
                    <span
                      className={`mt-2 sm:mt-4 shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-ml-inv-line flex items-center justify-center transition-transform duration-500 ${
                        open ? 'rotate-45 bg-ml-inv-fg text-ml-inv-bg' : ''
                      }`}
                      aria-hidden="true"
                    >
                      <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                    </span>
                  )}
                </div>
              );

              return (
                <FadeIn
                  as="li"
                  key={service.id}
                  id={`service-card-${service.id}`}
                  delay={i * 0.1}
                  className="group border-t border-ml-inv-line last:border-b py-8 sm:py-10 md:py-12"
                >
                  {expandable ? (
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : service.id)}
                      aria-expanded={open}
                      aria-controls={panelId}
                      className="ml-focus w-full text-start cursor-pointer rounded-2xl"
                    >
                      {Header}
                    </button>
                  ) : (
                    Header
                  )}

                  <AnimatePresence initial={false}>
                    {expandable && open && (
                      <motion.div
                        id={panelId}
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <ServiceDetails service={service} isRtl={isRtl} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </FadeIn>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

function ServiceDetails({ service, isRtl }: { service: Service; isRtl: boolean }) {
  const features = (isRtl ? service.featuresAr : service.featuresEn) || [];
  const process = (isRtl ? service.processAr : service.processEn) || [];
  const delivery = isRtl ? service.deliveryTimeAr : service.deliveryTimeEn;
  const tier = service.pricingTier ? tierLabels[service.pricingTier] : null;
  const stats = service.stats;
  const label = 'font-display ml-caps ml-wide text-[11px] text-ml-inv-fg-2 mb-3';

  return (
    <div className="grid gap-8 sm:grid-cols-2 pt-8 sm:ps-[calc(clamp(3rem,10vw,140px)*1.15+2rem)]">
      {features.length > 0 && (
        <div>
          <p className={label}>{isRtl ? 'المخرجات' : 'Deliverables'}</p>
          <ul className="space-y-2">
            {features.map((f, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-ml-accent shrink-0" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      )}
      {process.length > 0 && (
        <div>
          <p className={label}>{isRtl ? 'مراحل العمل' : 'Process'}</p>
          <ol className="space-y-2">
            {process.map((p, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed">
                <span className="font-display tabular-nums text-ml-inv-fg-2 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                {p}
              </li>
            ))}
          </ol>
        </div>
      )}
      {service.technologies && service.technologies.length > 0 && (
        <div>
          <p className={label}>{isRtl ? 'الأدوات' : 'Tools'}</p>
          <ul className="flex flex-wrap gap-2">
            {service.technologies.map((tech) => (
              <li key={tech} className="rounded-full border border-ml-inv-line px-3 py-1 text-xs">
                {tech}
              </li>
            ))}
          </ul>
        </div>
      )}
      {(delivery || tier || stats) && (
        <dl className="grid grid-cols-2 gap-4 text-sm">
          {delivery && (
            <div>
              <dt className={label}>{isRtl ? 'مدة التسليم' : 'Delivery'}</dt>
              <dd>{delivery}</dd>
            </div>
          )}
          {tier && (
            <div>
              <dt className={label}>{isRtl ? 'الفئة' : 'Tier'}</dt>
              <dd>{isRtl ? tier.ar : tier.en}</dd>
            </div>
          )}
          {stats?.projectsCompleted && (
            <div>
              <dt className={label}>{isRtl ? 'مشاريع مكتملة' : 'Completed'}</dt>
              <dd>{stats.projectsCompleted}</dd>
            </div>
          )}
          {stats?.satisfactionRate && (
            <div>
              <dt className={label}>{isRtl ? 'نسبة الرضا' : 'Satisfaction'}</dt>
              <dd>{stats.satisfactionRate}</dd>
            </div>
          )}
          {stats?.avgDeliveryDays && (
            <div>
              <dt className={label}>{isRtl ? 'متوسط التسليم' : 'Avg. delivery'}</dt>
              <dd>
                {stats.avgDeliveryDays} {isRtl ? 'يوم' : 'days'}
              </dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}
