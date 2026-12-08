import { useEffect, useState } from 'react';
import { Menu, X, Shield, LogOut, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useTheme } from '../theme/useTheme';
import { EASE_OUT } from './ui/motion';

interface NavbarProps {
  currentLang: 'ar' | 'en';
  setLang: (lang: 'ar' | 'en') => void;
  activeSection: string;
  setActiveSection: (sec: string) => void;
  isAdminMode: boolean;
  setIsAdminMode: (mode: boolean) => void;
  isAdminLoggedIn: boolean;
  setIsAdminLoggedIn: (status: boolean) => void;
  t: any;
  config?: any;
}

export default function Navbar({
  currentLang,
  setLang,
  activeSection,
  setActiveSection,
  isAdminMode,
  setIsAdminMode,
  t,
  config,
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggle: toggleTheme } = useTheme();
  const reduce = useReducedMotion();
  const isRtl = currentLang === 'ar';

  const navItems = [
    { id: 'about', label: t.navAbout },
    { id: 'services', label: t.navServices },
    { id: 'portfolio', label: t.navPortfolio },
    { id: 'matchmaker', label: t.navMatchmaker },
    { id: 'contact', label: t.navContact },
  ];

  // Solid background once the page has scrolled (state flips only at the threshold).
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock page scroll + close on Escape while the mobile menu is open.
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  const handleNavClick = (id: string) => {
    setIsAdminMode(false);
    setActiveSection(id);
    setIsOpen(false);
    // Let the admin view unmount / menu close before measuring.
    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        const yPos = element.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top: id === 'home' ? 0 : yPos, behavior: reduce ? 'auto' : 'smooth' });
      }
    }, 150);
  };

  const toggleLanguage = () => setLang(currentLang === 'ar' ? 'en' : 'ar');
  const logoText = isRtl ? config?.logoTextAr || config?.logoTextEn || 'مالك لوجيك' : config?.logoTextEn || 'MALEK LOGIC';
  const themeLabel =
    theme === 'light' ? (isRtl ? 'التبديل للوضع الداكن' : 'Switch to dark mode') : isRtl ? 'التبديل للوضع النهاري' : 'Switch to light mode';

  const iconBtn =
    'ml-focus w-10 h-10 rounded-full border border-ml-line text-ml-fg-2 hover:text-ml-fg hover:border-ml-fg/40 flex items-center justify-center transition-colors cursor-pointer';

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 border-b ${
          scrolled || isAdminMode || isOpen
            ? 'bg-ml-bg/75 backdrop-blur-xl border-ml-line-2'
            : 'bg-transparent border-transparent'
        }`}
      >
        <nav
          className="mx-auto max-w-[1600px] px-5 sm:px-8 md:px-10 h-[68px] md:h-[76px] flex items-center justify-between gap-6"
          aria-label={isRtl ? 'التنقل الرئيسي' : 'Main navigation'}
        >
          {/* Logo */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="ml-focus flex items-center gap-3 shrink-0 cursor-pointer rounded-lg"
            aria-label={isRtl ? 'العودة للرئيسية' : 'Back to top'}
          >
            {config?.logoImg ? (
              <img
                src={config.logoImg}
                alt=""
                width={36}
                height={36}
                className="w-9 h-9 rounded-[10px] object-cover border border-ml-line"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <span className="w-9 h-9 rounded-[10px] bg-ml-fg text-ml-bg flex items-center justify-center font-display font-black">
                {(config?.logoTextEn || 'M')[0].toUpperCase()}
              </span>
            )}
            <span className="font-display ml-caps ml-wide text-sm font-semibold text-ml-fg whitespace-nowrap">{logoText}</span>
          </button>

          {/* Desktop links */}
          <ul className="hidden lg:flex items-center gap-8 xl:gap-10">
            {navItems.map((item) => {
              const active = activeSection === item.id && !isAdminMode;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    id={`nav-link-${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    aria-current={active ? 'true' : undefined}
                    className={`ml-focus relative font-display ml-caps ml-wide text-[13px] font-medium py-2 transition-colors cursor-pointer ${
                      active ? 'text-ml-fg' : 'text-ml-fg-2 hover:text-ml-fg'
                    }`}
                  >
                    {item.label}
                    <span
                      className={`absolute -bottom-0.5 start-0 h-px bg-ml-accent transition-all duration-500 ${active ? 'w-full' : 'w-0'}`}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              id="language-switch-btn"
              className={`${iconBtn} w-auto px-3.5 font-display text-xs font-semibold`}
              title={currentLang === 'ar' ? 'Switch to English' : 'التحويل للعربية'}
              aria-label={currentLang === 'ar' ? 'Switch to English' : 'التحويل للعربية'}
            >
              {currentLang === 'ar' ? 'EN' : 'عربي'}
            </button>
            <button type="button" onClick={toggleTheme} id="theme-toggle-btn" className={iconBtn} title={themeLabel} aria-label={themeLabel}>
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {isAdminMode ? (
              <button
                type="button"
                onClick={() => setIsAdminMode(false)}
                id="exit-admin-btn"
                className="ml-focus hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-full bg-ml-accent text-ml-on-accent text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.navAdminExit}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsAdminMode(true);
                  setActiveSection('admin');
                }}
                id="admin-login-btn"
                className={`${iconBtn} hidden sm:flex`}
                title={t.navAdmin}
                aria-label={t.navAdmin}
              >
                <Shield className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsOpen((o) => !o)}
              className={`${iconBtn} lg:hidden text-ml-fg`}
              aria-label={isOpen ? (isRtl ? 'إغلاق القائمة' : 'Close menu') : isRtl ? 'فتح القائمة' : 'Open menu'}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile / tablet full-screen menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="fixed inset-0 z-40 bg-ml-bg pt-[88px] pb-8 px-5 sm:px-8 flex flex-col lg:hidden overflow-y-auto"
          >
            <ul className="flex flex-col">
              {[{ id: 'home', label: t.navHome }, ...navItems].map((item, i) => {
                const active = activeSection === item.id && !isAdminMode;
                return (
                  <motion.li
                    key={item.id}
                    initial={reduce ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + i * 0.05, duration: 0.5, ease: EASE_OUT }}
                    className="border-b border-ml-line-2"
                  >
                    <button
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`ml-focus w-full flex items-baseline justify-between gap-4 py-4 text-start cursor-pointer ${
                        active ? 'text-ml-fg' : 'text-ml-fg-2'
                      }`}
                    >
                      <span className="font-display font-semibold ml-caps ml-tight" style={{ fontSize: 'clamp(1.9rem, 8vw, 3.5rem)', lineHeight: 1.1 }}>
                        {item.label}
                      </span>
                      <span className="font-display text-xs tabular-nums text-ml-fg-3">{String(i + 1).padStart(2, '0')}</span>
                    </button>
                  </motion.li>
                );
              })}
            </ul>

            <div className="mt-auto pt-10 flex flex-wrap items-center gap-3">
              {isAdminMode ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminMode(false);
                    setIsOpen(false);
                  }}
                  className="ml-focus inline-flex items-center gap-2 h-11 px-5 rounded-full bg-ml-accent text-ml-on-accent text-sm font-semibold"
                >
                  <LogOut className="w-4 h-4" />
                  {t.navAdminExit}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminMode(true);
                    setIsOpen(false);
                  }}
                  className="ml-focus inline-flex items-center gap-2 h-11 px-5 rounded-full border border-ml-line text-ml-fg-2 text-sm font-medium"
                >
                  <Shield className="w-4 h-4" />
                  {t.navAdmin}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
