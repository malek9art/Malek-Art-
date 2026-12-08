import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Showcase from './components/Showcase';
import About from './components/About';
import Services from './components/Services';
import Portfolio from './components/Portfolio';
import Skills from './components/Skills';
import AIMatchmaker from './components/AIMatchmaker';
import Contact from './components/Contact';
import TestimonialsSpace from './components/TestimonialsSpace';
import { FitText } from './components/ui/motion';
import { scrollToSection } from './components/ui/primitives';

// The CMS panel is only needed by the site owner: load it on demand so
// visitors don't download it with the public portfolio.
const AdminPanel = lazy(() => import('./components/AdminPanel'));

import {
  getProjectsDB, saveProjectDB, deleteProjectDB,
  getServicesDB, saveServiceDB, deleteServiceDB,
  getSkillsDB, saveSkillDB, deleteSkillDB,
  getReviewsDB, saveReviewDB, deleteReviewDB,
  getConfigDB, saveConfigDB,
  getCustomFontDB,
  getMessagesDB, saveMessageDB, deleteMessageDB,
  seedDefaultAdminUser,
  subscribeConfig,
  subscribeProjects,
  subscribeServices,
  subscribeSkills,
  subscribeReviews,
  subscribeMessages,
  subscribeCustomFont
} from './lib/dbService';
import { applyFont, injectCustomFontFaces, CUSTOM_FONT_ID } from './lib/fonts';

import {
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SKILLS,
  DEFAULT_STATS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_CONFIG,
  TRANSLATIONS,
} from './data';
import { Project, Service, Skill, ContactMessage, SiteConfig, ClientReview, CustomFontData } from './types';

import { useAuth } from './auth/authContext';

function isAdminLocation() {
  if (typeof window === 'undefined') return false;
  const { pathname, hash } = window.location;
  return /\/admin\/?(index\.html)?$/i.test(pathname) || /^#\/?admin\/?$/i.test(hash);
}

export default function App() {
  const { isAuthenticated } = useAuth();
  const [lang, setLang] = useState<'ar' | 'en'>(() => {
    const cached = localStorage.getItem('malek_lang');
    return (cached === 'ar' || cached === 'en') ? cached : 'ar';
  });

  const [activeTab, setActiveTab] = useState<string>('home');
  // The CMS is not linked from the public site: it opens only at <site>/admin
  // (or <site>/#admin), and leaving it returns to the site root.
  const [isAdminMode, setIsAdminModeState] = useState<boolean>(isAdminLocation);
  const setIsAdminMode = useCallback((mode: boolean) => {
    setIsAdminModeState(mode);
    if (mode === isAdminLocation()) return;
    const root = window.location.pathname.replace(/admin\/?(index\.html)?$/i, '');
    const url = mode ? `${root.replace(/\/?$/, '/')}admin` : root || '/';
    try {
      window.history.pushState(null, '', url + (mode ? '' : window.location.search));
    } catch {}
  }, []);
  useEffect(() => {
    const sync = () => setIsAdminModeState(isAdminLocation());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);

  useEffect(() => {
    setIsAdminLoggedIn(isAuthenticated);
  }, [isAuthenticated]);

  // Core CMS state lists managed on client-side with persistent Local Storage mirroring
  const [projects, setProjects] = useState<Project[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_CONFIG);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [reviews, setReviews] = useState<ClientReview[]>([]);
  const [customFontData, setCustomFontData] = useState<CustomFontData | null>(null);

  // 1. First-run Seeder & Local Storage Hydrator & Firestore Cloud Sync
  useEffect(() => {
    // Instant local load to guarantee snappy speed
    const localProj = localStorage.getItem('malek_projects');
    if (localProj) {
      try { setProjects(JSON.parse(localProj)); } catch (e) {}
    } else {
      setProjects(DEFAULT_PROJECTS);
    }

    const localServ = localStorage.getItem('malek_services');
    if (localServ) {
      try { setServices(JSON.parse(localServ)); } catch (e) {}
    } else {
      setServices(DEFAULT_SERVICES);
    }

    const localSkills = localStorage.getItem('malek_skills');
    if (localSkills) {
      try { setSkills(JSON.parse(localSkills)); } catch (e) {}
    } else {
      setSkills(DEFAULT_SKILLS);
    }

    const defaultReviews: ClientReview[] = [
      {
        id: "rev-1",
        name: "عبد الله الغامدي - تكنو ريد",
        rating: 5,
        comment: "عمل رائع ومتقن للغاية من المهندس مالك! استطاع ترجمة أفكارنا وصنع لنا موقعاً بهوية ومظهر فني ترك انطباعاً مذهلاً لدى جميع شركائنا وعملائنا.",
        date: "2026-05-18",
        status: 'approved'
      },
      {
        id: "rev-2",
        name: "Sarah Johnson - Healthy Vitality",
        rating: 5,
        comment: "Outstanding professionalism in designing our mobile UI layouts. Malek operates fast, responds quickly, and brought invaluable UX feedback.",
        date: "2026-06-02",
        status: 'approved'
      }
    ];

    const localReviews = localStorage.getItem('malek_client_reviews');
    if (localReviews) {
      try { setReviews(JSON.parse(localReviews)); } catch (e) {}
    } else {
      setReviews(defaultReviews);
    }

    const localConf = localStorage.getItem('malek_config');
    if (localConf) {
      try { setConfig(JSON.parse(localConf)); } catch (e) {}
    } else {
      setConfig(DEFAULT_CONFIG);
    }

    const localMsg = localStorage.getItem('malek_messages');
    if (localMsg) {
      try { setMessages(JSON.parse(localMsg)); } catch (e) {}
    }

    // Background seeder to ensure default values exist in Firestore on first-run.
    const seedDatabase = async () => {
      // Firestore rules restrict writes to authenticated admins. Skip seeding for
      // anonymous visitors entirely — otherwise every visitor generates a burst of
      // permission-denied write errors (and this is why the panel must be logged-in
      // to publish anything).
      if (!isAuthenticated) return;
      try {
        // 1. Seed Config if missing
        const cloudConfig = await getConfigDB();
        if (!cloudConfig) {
          await saveConfigDB(DEFAULT_CONFIG);
        }

        // 2. Seed Projects if missing
        const cloudProj = await getProjectsDB();
        if (!cloudProj || cloudProj.length === 0) {
          for (const proj of DEFAULT_PROJECTS) {
            await saveProjectDB(proj);
          }
        }

        // 3. Seed Services if missing
        const cloudServ = await getServicesDB();
        if (!cloudServ || cloudServ.length === 0) {
          for (const serv of DEFAULT_SERVICES) {
            await saveServiceDB(serv);
          }
        }

        // 4. Seed Skills if missing
        const cloudSkills = await getSkillsDB();
        if (!cloudSkills || cloudSkills.length === 0) {
          for (const sk of DEFAULT_SKILLS) {
            await saveSkillDB(sk);
          }
        }

        // 5. Seed Reviews if missing
        const cloudReviews = await getReviewsDB();
        if (!cloudReviews || cloudReviews.length === 0) {
          for (const rev of defaultReviews) {
            await saveReviewDB(rev);
          }
        }

        // 6. Seed Default Admin
        await seedDefaultAdminUser('malikalwesabi@gmail.com');
      } catch (err) {
        console.warn("[Seeding Notice] Database seeding warning:", err);
      }
    };

    seedDatabase();

    // Set up real-time subscription listeners to sync updates instantly to all devices
    const unsubConfig = subscribeConfig((cloudConfig) => {
      if (cloudConfig) {
        setConfig(cloudConfig);
        localStorage.setItem('malek_config', JSON.stringify(cloudConfig));
      }
    });

    const unsubProjects = subscribeProjects((cloudProj) => {
      if (cloudProj) {
        setProjects(cloudProj);
        localStorage.setItem('malek_projects', JSON.stringify(cloudProj));
      }
    });

    const unsubServices = subscribeServices((cloudServ) => {
      if (cloudServ) {
        setServices(cloudServ);
        localStorage.setItem('malek_services', JSON.stringify(cloudServ));
      }
    });

    const unsubSkills = subscribeSkills((cloudSkills) => {
      if (cloudSkills) {
        setSkills(cloudSkills);
        localStorage.setItem('malek_skills', JSON.stringify(cloudSkills));
      }
    });

    const unsubReviews = subscribeReviews((cloudReviews) => {
      if (cloudReviews) {
        setReviews(cloudReviews);
        localStorage.setItem('malek_client_reviews', JSON.stringify(cloudReviews));
      }
    });

    const unsubMessages = subscribeMessages((cloudMsg) => {
      if (cloudMsg) {
        setMessages(cloudMsg);
        localStorage.setItem('malek_messages', JSON.stringify(cloudMsg));
      }
    });

    // Cleanup subscription listeners on component unmount.
    // Re-runs when auth state changes so that an admin login triggers the one-time
    // first-run seeding (writes require auth per Firestore rules).
    return () => {
      unsubConfig();
      unsubProjects();
      unsubServices();
      unsubSkills();
      unsubReviews();
      unsubMessages();
    };
  }, [isAuthenticated]);

  // Wrapper handlers that update local state instantly, then PERSIST to cloud Firestore.
  // They await the cloud write and return `Promise<boolean>` so callers (e.g. AdminPanel)
  // can show the user the REAL sync result instead of a fake "saved" confirmation.
  // (Previously the cloud sync ran in a fire-and-forget IIFE whose only error handling
  // was console.error — writes could be rejected by Firestore rules while the UI still
  // showed a success message, which made cross-device sync appear broken.)
  const handleSetProjects = async (newProjects: React.SetStateAction<Project[]>): Promise<boolean> => {
    const updated = typeof newProjects === 'function' 
      ? (newProjects as (prev: Project[]) => Project[])(projects) 
      : newProjects;
    
    setProjects(updated);
    localStorage.setItem('malek_projects', JSON.stringify(updated));

    try {
      const deleted = projects.filter(p => !updated.some((u: Project) => u.id === p.id));
      for (const p of deleted) {
        await deleteProjectDB(p.id);
      }
      for (const p of updated) {
        await saveProjectDB(p);
      }
      return true;
    } catch (err) {
      console.error("Firebase sync error on projects:", err);
      return false;
    }
  };

  const handleSetServices = async (newServices: React.SetStateAction<Service[]>): Promise<boolean> => {
    const updated = typeof newServices === 'function' 
      ? (newServices as (prev: Service[]) => Service[])(services) 
      : newServices;
    
    setServices(updated);
    localStorage.setItem('malek_services', JSON.stringify(updated));

    try {
      const deleted = services.filter(s => !updated.some((u: Service) => u.id === s.id));
      for (const s of deleted) {
        await deleteServiceDB(s.id);
      }
      for (const s of updated) {
        await saveServiceDB(s);
      }
      return true;
    } catch (err) {
      console.error("Firebase sync error on services:", err);
      return false;
    }
  };

  const handleSetSkills = async (newSkills: React.SetStateAction<Skill[]>): Promise<boolean> => {
    const updated = typeof newSkills === 'function' 
      ? (newSkills as (prev: Skill[]) => Skill[])(skills) 
      : newSkills;
    
    setSkills(updated);
    localStorage.setItem('malek_skills', JSON.stringify(updated));

    try {
      const deleted = skills.filter(s => !updated.some((u: Skill) => u.id === s.id));
      for (const s of deleted) {
        await deleteSkillDB(s.id);
      }
      for (const s of updated) {
        await saveSkillDB(s);
      }
      return true;
    } catch (err) {
      console.error("Firebase sync error on skills:", err);
      return false;
    }
  };

  const handleSetReviews = async (newReviews: React.SetStateAction<ClientReview[]>): Promise<boolean> => {
    const updated = typeof newReviews === 'function' 
      ? (newReviews as (prev: ClientReview[]) => ClientReview[])(reviews) 
      : newReviews;
    
    setReviews(updated);
    localStorage.setItem('malek_client_reviews', JSON.stringify(updated));

    try {
      const deleted = reviews.filter(r => !updated.some((u: ClientReview) => u.id === r.id));
      for (const r of deleted) {
        await deleteReviewDB(r.id);
      }
      for (const r of updated) {
        await saveReviewDB(r);
      }
      return true;
    } catch (err) {
      console.error("Firebase sync error on reviews:", err);
      return false;
    }
  };

  const handleSetConfig = async (newConfig: React.SetStateAction<SiteConfig>): Promise<boolean> => {
    const updated = typeof newConfig === 'function' 
      ? (newConfig as (prev: SiteConfig) => SiteConfig)(config) 
      : newConfig;
    
    setConfig(updated);
    localStorage.setItem('malek_config', JSON.stringify(updated));

    try {
      await saveConfigDB(updated);
      return true;
    } catch (err) {
      console.error("Firebase sync error on config:", err);
      return false;
    }
  };

  const handleSetMessages = async (newMessages: React.SetStateAction<ContactMessage[]>): Promise<boolean> => {
    const updated = typeof newMessages === 'function' 
      ? (newMessages as (prev: ContactMessage[]) => ContactMessage[])(messages)
      : newMessages;
    
    setMessages(updated);
    localStorage.setItem('malek_messages', JSON.stringify(updated));

    try {
      const deleted = messages.filter(m => !updated.some((u: ContactMessage) => u.id === m.id));
      for (const m of deleted) {
        await deleteMessageDB(m.id);
      }
      for (const m of updated) {
        await saveMessageDB(m);
      }
      return true;
    } catch (err) {
      console.error("Firebase sync error on messages:", err);
      return false;
    }
  };

  // 2. RTL direction toggler based on primitive lang value
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('malek_lang', lang);
  }, [lang]);

  // Load the admin-uploaded custom font (instant from local, then cloud + live).
  useEffect(() => {
    try {
      const saved = localStorage.getItem('malek_custom_font');
      if (saved) {
        const parsed = JSON.parse(saved) as CustomFontData;
        setCustomFontData(parsed);
        injectCustomFontFaces(parsed);
      }
    } catch {}
    getCustomFontDB()
      .then((d) => {
        if (d && d.family) {
          setCustomFontData(d);
          localStorage.setItem('malek_custom_font', JSON.stringify(d));
          injectCustomFontFaces(d);
        }
      })
      .catch(() => {});
    const unsub = subscribeCustomFont((d) => {
      const data = d && d.family ? d : null;
      setCustomFontData(data);
      if (data) localStorage.setItem('malek_custom_font', JSON.stringify(data));
      else localStorage.removeItem('malek_custom_font');
      injectCustomFontFaces(data);
    });
    return () => unsub();
  }, []);

  // Apply the selected global font family (with on-demand Google Fonts injection).
  useEffect(() => {
    const customName =
      config.fontFamily === CUSTOM_FONT_ID
        ? customFontData?.family || config.customFontFamily || ''
        : config.customFontFamily || '';
    applyFont({ fontFamily: config.fontFamily, customFontFamily: customName });
  }, [config.fontFamily, config.customFontFamily, customFontData]);

  // Switching between the CMS panel and the portfolio starts at the top of the page.
  useEffect(() => {
    if (isAdminMode) window.scrollTo({ top: 0 });
  }, [isAdminMode]);

  // Handle active navigation highlighting on scroll triggers
  useEffect(() => {
    if (isAdminMode) return;

    const sections = ['home', 'about', 'services', 'portfolio', 'matchmaker', 'contact'];
    let frame = 0;

    const handleScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const scrollPos = window.scrollY + window.innerHeight * 0.35;
        let current = 'home';
        for (const section of sections) {
          const element = document.getElementById(section);
          if (element && element.getBoundingClientRect().top + window.scrollY <= scrollPos) current = section;
        }
        setActiveTab(current);
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isAdminMode]);

  const handleNewMessage = (msg: ContactMessage) => {
    const updated = [msg, ...messages];
    setMessages(updated);
    localStorage.setItem('malek_messages', JSON.stringify(updated));
    // Save to Firestore in background (public create is allowed by the rules)
    saveMessageDB(msg).catch(e => console.error("Error saving new message to Firebase:", e));
  };

  const handleNewReview = (newRev: ClientReview) => {
    const updated = [newRev, ...reviews];
    setReviews(updated);
    localStorage.setItem('malek_client_reviews', JSON.stringify(updated));
    // Save to Firestore in background (public create is allowed by the rules)
    saveReviewDB(newRev).catch(e => console.error("Error saving new review to Firebase:", e));
  };

  const currentTranslations = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  // Stats are CMS-managed (config.stat1..3); defaults mirror the previous site.
  const liveStats = [
    { id: '1', value: config.stat1Value || '+50', labelAr: config.stat1LabelAr || 'مشروع مكتمل', labelEn: config.stat1LabelEn || 'Completed Projects' },
    { id: '2', value: config.stat2Value || '+5', labelAr: config.stat2LabelAr || 'سنوات الخبرة الإبداعية', labelEn: config.stat2LabelEn || 'Years of Experience' },
    { id: '3', value: config.stat3Value || '100%', labelAr: config.stat3LabelAr || 'رضا العملاء والشغف', labelEn: config.stat3LabelEn || 'Client Satisfaction' },
  ];

  // Social links: same source priority as before (socialLinks list, else individual fields).
  const footerSocials: { platform: string; url: string }[] =
    config?.socialLinks && config.socialLinks.length > 0
      ? config.socialLinks.filter((sl) => sl.url && sl.url.trim()).map((sl) => ({ platform: sl.platform, url: sl.url }))
      : [
          ...(config?.socialGithub ? [{ platform: 'GitHub', url: config.socialGithub }] : []),
          ...(config?.socialLinkedin ? [{ platform: 'LinkedIn', url: config.socialLinkedin }] : []),
          ...(config?.socialTwitter ? [{ platform: 'X', url: config.socialTwitter }] : []),
        ];

  const footerLinks = [
    { id: 'home', label: currentTranslations.navHome },
    { id: 'about', label: currentTranslations.navAbout },
    { id: 'services', label: currentTranslations.navServices },
    { id: 'portfolio', label: currentTranslations.navPortfolio },
    { id: 'matchmaker', label: currentTranslations.navMatchmaker },
    { id: 'contact', label: currentTranslations.navContact },
  ];

  const goTo = (secId: string) => {
    setActiveTab(secId);
    scrollToSection(secId);
  };

  return (
    <div className="relative min-h-screen bg-ml-bg text-ml-fg selection:bg-ml-accent selection:text-ml-on-accent" style={{ overflowX: 'clip' }}>
      {/* Film grain (static texture, non-interactive) */}
      <div className="ml-grain fixed inset-0 pointer-events-none z-[70]" aria-hidden="true" />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[80] focus:rounded-full focus:bg-ml-fg focus:text-ml-bg focus:px-4 focus:py-2 focus:text-sm"
      >
        {isRtl ? 'تخطَّ إلى المحتوى' : 'Skip to content'}
      </a>

      <Navbar
        currentLang={lang}
        setLang={setLang}
        activeSection={activeTab}
        setActiveSection={setActiveTab}
        isAdminMode={isAdminMode}
        setIsAdminMode={setIsAdminMode}
        isAdminLoggedIn={isAdminLoggedIn}
        setIsAdminLoggedIn={setIsAdminLoggedIn}
        t={currentTranslations}
        config={config}
      />

      <AnimatePresence mode="wait">
        {isAdminMode ? (
          /* Admin portal view wrapper */
          <motion.div
            key="admin"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="pt-20"
          >
            <Suspense
              fallback={
                <div className="min-h-[60vh] flex items-center justify-center" role="status" aria-live="polite">
                  <span className="w-8 h-8 rounded-full border-2 border-ml-line border-t-ml-fg animate-spin" />
                  <span className="sr-only">{isRtl ? 'جاري التحميل' : 'Loading'}</span>
                </div>
              }
            >
              <AdminPanel
                currentLang={lang}
                projects={projects}
                setProjects={handleSetProjects}
                services={services}
                setServices={handleSetServices}
                skills={skills}
                setSkills={handleSetSkills}
                reviews={reviews}
                setReviews={handleSetReviews}
                config={config}
                setConfig={handleSetConfig}
                messages={messages}
                setMessages={handleSetMessages}
                isLoggedIn={isAdminLoggedIn}
                setIsLoggedIn={setIsAdminLoggedIn}
                t={currentTranslations}
              />
            </Suspense>
          </motion.div>
        ) : (
          /* Public portfolio */
          <motion.main
            id="main"
            key="showcase"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Hero currentLang={lang} config={config} stats={liveStats} onCtaClick={goTo} t={currentTranslations} />

            <Showcase currentLang={lang} projects={projects} services={services} skills={skills} />

            <About currentLang={lang} config={config} skills={skills} stats={liveStats} t={currentTranslations} />

            <Services currentLang={lang} services={services} t={currentTranslations} />

            <Portfolio currentLang={lang} projects={projects} t={currentTranslations} />

            <Skills currentLang={lang} skills={skills} services={services} projects={projects} t={currentTranslations} />

            <AIMatchmaker currentLang={lang} projects={projects} config={config} t={currentTranslations} />

            <TestimonialsSpace currentLang={lang} reviews={reviews} onAddReview={handleNewReview} />

            <Contact currentLang={lang} config={config} onNewMessage={handleNewMessage} t={currentTranslations} />
          </motion.main>
        )}
      </AnimatePresence>

      {/* Global footer */}
      <footer className="relative z-10 bg-ml-bg border-t border-ml-line-2 px-5 sm:px-8 md:px-10 pt-16 sm:pt-20 pb-8">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid gap-12 md:grid-cols-12 pb-14 border-b border-ml-line-2">
            <div className="md:col-span-5 space-y-5">
              <div className="flex items-center gap-3">
                {config?.logoImg ? (
                  <img
                    src={config.logoImg}
                    alt=""
                    loading="lazy"
                    className="w-11 h-11 rounded-xl object-cover border border-ml-line"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : null}
                <span className="font-display ml-caps ml-wide font-semibold text-ml-fg">
                  {isRtl ? config?.logoTextAr || config?.logoTextEn || 'مالك لوجيك' : config?.logoTextEn || 'MALEK LOGIC'}
                </span>
              </div>
              <p className="text-sm text-ml-fg-2 leading-relaxed max-w-sm">
                {isRtl
                  ? config?.professionAr || 'مطور ومصمّم واجهات تفاعلية وخبير تجربة مستخدم.'
                  : config?.professionEn || 'Interactive UI/UX Developer & Web Art Specialist.'}
              </p>
              <p className="text-xs text-ml-fg-3 leading-relaxed max-w-sm">
                {isRtl
                  ? 'قم بالمزج بين قوة الذكاء الاصطناعي والإبداع البصري لتشييد مشاريع وحلول رقمية فريدة ومؤثرة.'
                  : 'Bridging the gap between artificial intelligence, aesthetics and advanced frontend tech stacks to build unique solutions.'}
              </p>
            </div>

            <nav className="md:col-span-4" aria-label={isRtl ? 'وصول سريع' : 'Quick access'}>
              <h4 className="font-display ml-caps ml-wide text-[11px] text-ml-fg-3 mb-4">{isRtl ? 'وصول سريع' : 'Quick Access'}</h4>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                {footerLinks.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => goTo(link.id)}
                      className="ml-focus ml-link text-ml-fg-2 hover:text-ml-fg transition-colors cursor-pointer text-start"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="md:col-span-3 space-y-6">
              {footerSocials.length > 0 && (
                <div>
                  <h4 className="font-display ml-caps ml-wide text-[11px] text-ml-fg-3 mb-4">{isRtl ? 'القنوات والشبكات' : 'Connected Networks'}</h4>
                  <ul className="flex flex-col gap-2.5 text-sm">
                    {footerSocials.map((item, idx) => (
                      <li key={idx}>
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="ml-focus ml-link text-ml-fg-2 hover:text-ml-fg transition-colors">
                          {item.platform}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="text-xs space-y-1">
                <p className="text-ml-fg-3">{isRtl ? 'الموقع الجغرافي النشط:' : 'Current hub:'}</p>
                <p className="text-ml-fg-2">{config?.resumeLocation || (isRtl ? 'الرياض، المملكة العربية السعودية' : 'Riyadh, KSA')}</p>
              </div>
            </div>
          </div>

          {/* Oversized wordmark */}
          <div className="py-10 sm:py-14 select-none" aria-hidden="true">
            <FitText as="div" max={320} className="ml-heading font-display font-black ml-caps ml-tight leading-none rtl:leading-[1.3] text-center">
              {isRtl ? config?.logoTextAr || config?.logoTextEn || 'مالك لوجيك' : config?.logoTextEn || 'MALEK LOGIC'}
            </FitText>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-6 text-center sm:text-start">
            <p className="text-xs text-ml-fg-3">{currentTranslations.footerRights}</p>
            <button
              type="button"
              onClick={() => {
                const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
              }}
              className="ml-focus h-10 px-5 rounded-full border border-ml-line text-ml-fg-2 hover:text-ml-fg hover:border-ml-fg/40 text-xs font-display ml-caps ml-wide flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{isRtl ? 'العودة للأعلى' : 'Back to top'}</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
