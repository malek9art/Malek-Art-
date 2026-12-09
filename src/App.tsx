import React, { useState, useEffect, useCallback, useMemo, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import ChannelIcons from './components/ui/ChannelIcons';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Showcase from './components/Showcase';
import About from './components/About';
import Services from './components/Services';
import Portfolio from './components/Portfolio';
import Skills from './components/Skills';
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
import { isDemoProject, isDemoReview, withoutDemoConfig, publicServices, publicSkills } from './lib/demoContent';

import {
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
  // The public page waits for the owner's real content (local cache or cloud)
  // instead of flashing placeholder text; a slow or blocked network gives up
  // waiting after a few seconds.
  const [configReady, setConfigReady] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setConfigReady(true), 6000);
    return () => window.clearTimeout(id);
  }, []);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [reviews, setReviews] = useState<ClientReview[]>([]);
  const [customFontData, setCustomFontData] = useState<CustomFontData | null>(null);

  // 1. First-run Seeder & Local Storage Hydrator & Firestore Cloud Sync
  useEffect(() => {
    // Instant local load to guarantee snappy speed
    const localProj = localStorage.getItem('malek_projects');
    if (localProj) {
      try { setProjects(JSON.parse(localProj)); } catch (e) {}
    }

    const localServ = localStorage.getItem('malek_services');
    if (localServ) {
      try { setServices(JSON.parse(localServ)); } catch (e) {}
    }

    const localSkills = localStorage.getItem('malek_skills');
    if (localSkills) {
      try { setSkills(JSON.parse(localSkills)); } catch (e) {}
    }


    const localReviews = localStorage.getItem('malek_client_reviews');
    if (localReviews) {
      try { setReviews(JSON.parse(localReviews)); } catch (e) {}
    }

    const localConf = localStorage.getItem('malek_config');
    if (localConf) {
      try {
        setConfig({ ...DEFAULT_CONFIG, ...JSON.parse(localConf) });
        setConfigReady(true);
      } catch (e) {}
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
        // No sample content is ever written to the database: the site shows
        // only what the owner publishes from the admin panel.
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
        setConfig({ ...DEFAULT_CONFIG, ...cloudConfig });
        setConfigReady(true);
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

    const sections = ['home', 'about', 'services', 'portfolio', 'contact'];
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

  // Public view: the owner's real content only (old seeded samples hidden).
  const publicConfig = useMemo(() => withoutDemoConfig(config), [config]);
  const publicProjects = useMemo(() => projects.filter((p) => !isDemoProject(p)), [projects]);
  const publicReviews = useMemo(() => reviews.filter((r) => !isDemoReview(r)), [reviews]);
  const publicServiceList = useMemo(() => publicServices(services), [services]);
  const publicSkillList = useMemo(() => publicSkills(skills), [skills]);

  // Stats are CMS-managed (config.stat1..3); only the ones filled in are shown.
  const liveStats = [
    { id: '1', value: publicConfig.stat1Value || '', labelAr: publicConfig.stat1LabelAr || '', labelEn: publicConfig.stat1LabelEn || '' },
    { id: '2', value: publicConfig.stat2Value || '', labelAr: publicConfig.stat2LabelAr || '', labelEn: publicConfig.stat2LabelEn || '' },
    { id: '3', value: publicConfig.stat3Value || '', labelAr: publicConfig.stat3LabelAr || '', labelEn: publicConfig.stat3LabelEn || '' },
  ].filter((st) => st.value.trim() && (st.labelAr.trim() || st.labelEn.trim()));

  // Social links: same source priority as before (socialLinks list, else individual fields).
  const footerSocials: { platform: string; url: string }[] =
    publicConfig?.socialLinks && publicConfig.socialLinks.length > 0
      ? publicConfig.socialLinks.filter((sl) => sl.url && sl.url.trim()).map((sl) => ({ platform: sl.platform, url: sl.url }))
      : [
          ...(publicConfig?.socialGithub ? [{ platform: 'GitHub', url: publicConfig.socialGithub }] : []),
          ...(publicConfig?.socialLinkedin ? [{ platform: 'LinkedIn', url: publicConfig.socialLinkedin }] : []),
          ...(publicConfig?.socialTwitter ? [{ platform: 'X', url: publicConfig.socialTwitter }] : []),
          ...(publicConfig?.socialFacebook ? [{ platform: 'Facebook', url: publicConfig.socialFacebook }] : []),
          ...(publicConfig?.socialInstagram ? [{ platform: 'Instagram', url: publicConfig.socialInstagram }] : []),
        ];
  // Footer channel icons: email and phone first, then the social networks.
  const footerEmail = (publicConfig?.resumeEmail || 'malikalwesabi@gmail.com').trim();
  const footerPhone = (publicConfig?.resumePhone || '').trim();
  const footerChannels = [
    ...(footerEmail ? [{ name: 'email', url: `mailto:${footerEmail}` }] : []),
    ...(footerPhone ? [{ name: 'phone', url: `tel:${footerPhone.replace(/[^\d+]/g, '')}` }] : []),
    ...footerSocials.map((sl) => ({ name: sl.platform, url: sl.url })),
  ];

  const footerLinks = [
    { id: 'home', label: currentTranslations.navHome },
    { id: 'about', label: currentTranslations.navAbout },
    { id: 'services', label: currentTranslations.navServices },
    { id: 'portfolio', label: currentTranslations.navPortfolio },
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
        ) : !configReady ? (
          /* Waiting for the owner's real content (no placeholder copy is shown). */
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-[100svh] flex items-center justify-center"
            role="status"
            aria-live="polite"
          >
            <span className="w-9 h-9 rounded-full border-2 border-ml-line border-t-ml-fg animate-spin" />
            <span className="sr-only">{isRtl ? 'جاري التحميل' : 'Loading'}</span>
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
            <Hero currentLang={lang} config={publicConfig} stats={liveStats} onCtaClick={goTo} t={currentTranslations} />

            <Showcase currentLang={lang} projects={publicProjects} services={publicServiceList} skills={publicSkillList} />

            <About currentLang={lang} config={publicConfig} skills={publicSkillList} stats={liveStats} t={currentTranslations} />

            <Services currentLang={lang} services={publicServiceList} t={currentTranslations} />

            <Portfolio currentLang={lang} projects={publicProjects} t={currentTranslations} />

            <Skills currentLang={lang} skills={publicSkillList} services={publicServiceList} projects={publicProjects} t={currentTranslations} />

            <TestimonialsSpace currentLang={lang} reviews={publicReviews} onAddReview={handleNewReview} />

            <Contact currentLang={lang} config={publicConfig} onNewMessage={handleNewMessage} t={currentTranslations} />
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
              {(isRtl ? publicConfig.professionAr || publicConfig.professionEn : publicConfig.professionEn || publicConfig.professionAr) && (
                <p className="text-sm text-ml-fg-2 leading-relaxed max-w-sm">
                  {isRtl ? publicConfig.professionAr || publicConfig.professionEn : publicConfig.professionEn || publicConfig.professionAr}
                </p>
              )}
              {(isRtl ? publicConfig.heroTextAr || publicConfig.heroTextEn : publicConfig.heroTextEn || publicConfig.heroTextAr) && (
                <p className="text-xs text-ml-fg-3 leading-relaxed max-w-sm">
                  {isRtl ? publicConfig.heroTextAr || publicConfig.heroTextEn : publicConfig.heroTextEn || publicConfig.heroTextAr}
                </p>
              )}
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
              {footerChannels.length > 0 && (
                <div>
                  <h4 className="font-display ml-caps ml-wide text-[11px] text-ml-fg-3 mb-4">{isRtl ? 'القنوات والشبكات' : 'Connected Networks'}</h4>
                  <ChannelIcons channels={footerChannels} isRtl={isRtl} />
                </div>
              )}
              {publicConfig.resumeLocation && (
                <div className="text-xs space-y-1">
                  <p className="text-ml-fg-3">{isRtl ? 'الموقع:' : 'Based in:'}</p>
                  <p className="text-ml-fg-2">{publicConfig.resumeLocation}</p>
                </div>
              )}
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
