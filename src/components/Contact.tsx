import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Phone, MapPin, Copy, Check, Send, CheckCircle2, ShieldAlert,
  Github, Linkedin, X as XIcon, Facebook, Instagram, Youtube, MessageCircle, Globe, Dribbble, Figma,
} from 'lucide-react';
import { ContactMessage, SocialLink } from '../types';
import { FadeIn } from './ui/motion';
import { ArrowOut } from './ui/primitives';

interface ContactProps {
  currentLang: 'ar' | 'en';
  onNewMessage: (msg: ContactMessage) => void;
  t: any;
  config: any;
}

export default function Contact({ currentLang, onNewMessage, t, config }: ContactProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('video');
  const [message, setMessage] = useState('');
  
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const isRtl = currentLang === 'ar';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Core validation guard
    if (!name.trim() || !email.trim() || !message.trim() || !email.includes('@')) {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 4000);
      return;
    }

    setStatus('sending');

    // Simulate sending network latency
    setTimeout(() => {
      const subjectMap: Record<string, string> = {
        video: currentLang === 'ar' ? "مونتاج فيديو" : "Video Editing",
        event: currentLang === 'ar' ? "تغطية ومونتاج فعالية" : "Event Coverage & Editing",
        promo: currentLang === 'ar' ? "برومو أو إعلان" : "Promo / Commercial",
        motion: currentLang === 'ar' ? "موشن جرافيك" : "Motion Graphics",
        branding: currentLang === 'ar' ? "هوية بصرية وشعار" : "Brand Identity & Logo",
        social: currentLang === 'ar' ? "تصاميم سوشيال ميديا" : "Social Media Design",
        other: currentLang === 'ar' ? "موضوع آخر" : "Other"
      };

      const newMsg: ContactMessage = {
        id: Date.now().toString(),
        name,
        email,
        subject: subjectMap[subject] || subject,
        message,
        date: new Date().toLocaleDateString(currentLang === 'ar' ? 'ar-EG' : 'en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      };

      // Call state modifier
      onNewMessage(newMsg);

      // Flush form inputs
      setName('');
      setEmail('');
      setSubject('video');
      setMessage('');
      setStatus('success');

      setTimeout(() => setStatus('idle'), 5000);
    }, 1500);
  };

  const [copied, setCopied] = useState(false);
  const contactEmail: string = config?.resumeEmail || 'malikalwesabi@gmail.com';
  const phone: string = (config?.resumePhone || '').trim();
  const location = String(config?.resumeLocation || '').split('/').map((s: string) => s.trim()).filter(Boolean);
  const locationText = location.length > 1 ? (isRtl ? location[0] : location[1]) : location[0];

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${contactEmail}`;
    }
  };

  const getSocialIcon = (platform: string) => {
    const p = platform.toLowerCase();
    const cls = 'w-4 h-4 shrink-0';
    if (p.includes('git')) return <Github className={cls} />;
    if (p.includes('link')) return <Linkedin className={cls} />;
    if (p.includes('face')) return <Facebook className={cls} />;
    if (p.includes('inst')) return <Instagram className={cls} />;
    if (p.includes('yout')) return <Youtube className={cls} />;
    if (p.includes('dribb')) return <Dribbble className={cls} />;
    if (p.includes('figma')) return <Figma className={cls} />;
    if (p.includes('whats') || p.includes('phone') || p.includes('call')) return <MessageCircle className={cls} />;
    if (p.includes('twit') || p === 'x' || p.includes('x/') || p.includes('/x')) return <XIcon className={cls} />;
    return <Globe className={cls} />;
  };

  // Same source priority as before: the CMS socialLinks list, else the individual fields.
  const socialLinks: { name: string; url: string }[] =
    config?.socialLinks && config.socialLinks.length > 0
      ? config.socialLinks.filter((s: SocialLink) => s.url && s.url.trim()).map((s: SocialLink) => ({ name: s.platform, url: s.url }))
      : [
          ...(config?.socialGithub ? [{ name: 'GitHub', url: config.socialGithub }] : []),
          ...(config?.socialLinkedin ? [{ name: 'LinkedIn', url: config.socialLinkedin }] : []),
          ...(config?.socialTwitter ? [{ name: 'Twitter/X', url: config.socialTwitter }] : []),
          ...(config?.socialFacebook ? [{ name: 'Facebook', url: config.socialFacebook }] : []),
          ...(config?.socialInstagram ? [{ name: 'Instagram', url: config.socialInstagram }] : []),
        ];

  const field =
    'w-full bg-transparent border-0 border-b border-ml-line rounded-none px-0 py-3 text-base text-ml-fg placeholder:text-ml-fg-3 focus:outline-none focus:border-ml-accent transition-colors';
  const label = 'block font-display ml-caps ml-wide text-[11px] text-ml-fg-2';

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative bg-ml-bg px-5 sm:px-8 md:px-10 pt-20 sm:pt-28 md:pt-36 pb-20 sm:pb-28 overflow-hidden">
      <div className="absolute top-1/3 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 w-[80vw] h-[60vw] max-w-[1200px] max-h-[800px] rounded-full bg-ml-accent-2/20 blur-[160px] pointer-events-none" aria-hidden="true" />

      <div className="relative max-w-[1400px] mx-auto">
        <FadeIn y={16}>
          <p className="font-display ml-caps ml-wide text-[11px] sm:text-xs font-medium text-ml-fg-2 flex items-center gap-3">
            <span className="tabular-nums">(06)</span>
            <span className="h-px w-8 bg-current opacity-50" aria-hidden="true" />
            <span>{t.navContact}</span>
          </p>
        </FadeIn>
        <FadeIn y={40}>
          <h2
            id="contact-title"
            className="mt-6 ml-heading font-display font-black ml-caps ml-tight leading-[0.95] rtl:leading-[1.3] max-w-[14ch]"
            style={{ fontSize: 'clamp(2.75rem, 8.5vw, 9rem)' }}
          >
            {t.contactSecTitle}
          </h2>
        </FadeIn>

        <div className="mt-14 sm:mt-20 grid gap-14 lg:grid-cols-2 lg:gap-20">
          {/* Direct channels */}
          <div className="space-y-10">
            <FadeIn y={20}>
              <p className="text-ml-fg-2 leading-relaxed max-w-md" style={{ fontSize: 'clamp(1rem, 1.4vw, 1.2rem)' }}>
                {t.contactSubtitle}
              </p>
            </FadeIn>

            <FadeIn y={20} className="space-y-3">
              <p className={label}>{isRtl ? 'البريد الإلكتروني' : 'Email'}</p>
              <div className="flex items-center gap-3 flex-wrap">
                <a
                  href={`mailto:${contactEmail}`}
                  className="ml-focus ml-link font-display font-medium text-ml-fg break-all"
                  style={{ fontSize: 'clamp(1.25rem, 3.2vw, 2.6rem)', lineHeight: 1.2 }}
                  title={isRtl ? 'راسلني بالبريد الإلكتروني' : 'Send me an email'}
                >
                  <bdi>{contactEmail}</bdi>
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="ml-focus w-10 h-10 rounded-full border border-ml-line text-ml-fg-2 hover:text-ml-fg flex items-center justify-center cursor-pointer shrink-0"
                  aria-label={isRtl ? 'نسخ البريد الإلكتروني' : 'Copy email address'}
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
                <span className="sr-only" aria-live="polite">{copied ? (isRtl ? 'تم النسخ' : 'Copied') : ''}</span>
              </div>
            </FadeIn>

            <FadeIn y={20} className="grid sm:grid-cols-2 gap-8">
              {phone && (
                <div className="space-y-2">
                  <p className={label}>{isRtl ? 'الهاتف' : 'Phone'}</p>
                  <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="ml-focus ml-link inline-flex items-center gap-2 text-ml-fg text-lg font-display">
                    <Phone className="w-4 h-4 text-ml-fg-2" aria-hidden="true" />
                    <bdi>{phone}</bdi>
                  </a>
                </div>
              )}
              {locationText && (
                <div className="space-y-2">
                  <p className={label}>{isRtl ? 'الموقع' : 'Based in'}</p>
                  <p className="inline-flex items-center gap-2 text-ml-fg text-lg font-display">
                    <MapPin className="w-4 h-4 text-ml-fg-2" aria-hidden="true" />
                    {locationText}
                  </p>
                </div>
              )}
            </FadeIn>

            {socialLinks.length > 0 && (
              <FadeIn y={20}>
                <p className={`${label} mb-2`}>{t.socialLinksTitle}</p>
                <ul className="border-t border-ml-line">
                  {socialLinks.map((item) => (
                    <li key={item.name + item.url} className="border-b border-ml-line">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-focus group flex items-center justify-between gap-4 py-4 text-ml-fg-2 hover:text-ml-fg transition-colors"
                      >
                        <span className="flex items-center gap-3 font-display ml-caps ml-wide text-sm">
                          {getSocialIcon(item.name)}
                          {item.name}
                        </span>
                        <span className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                          <ArrowOut isRtl={isRtl} />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </FadeIn>
            )}
          </div>

          {/* Form */}
          <FadeIn y={30} delay={0.1}>
            <form onSubmit={handleSubmit} className="rounded-[28px] sm:rounded-[40px] border border-ml-line bg-ml-bg-2/80 backdrop-blur p-6 sm:p-10 space-y-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
                <div>
                  <label htmlFor="contact-name" className={label}>{t.contactName} *</label>
                  <input id="contact-name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} required />
                </div>
                <div>
                  <label htmlFor="contact-email" className={label}>{t.contactEmail} *</label>
                  <input id="contact-email" type="email" autoComplete="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} ${isRtl ? 'text-right' : ''}`} required />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className={label}>{t.contactSubject}</label>
                <select id="contact-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={`${field} cursor-pointer [&>option]:bg-ml-bg-2 [&>option]:text-ml-fg`}>
                  <option value="video">{t.contactSubjectVideo}</option>
                  <option value="event">{t.contactSubjectEvent}</option>
                  <option value="promo">{t.contactSubjectPromo}</option>
                  <option value="motion">{t.contactSubjectMotion}</option>
                  <option value="branding">{t.contactSubjectBranding}</option>
                  <option value="social">{t.contactSubjectSocial}</option>
                  <option value="other">{t.contactSubjectOther}</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-msg-details" className={label}>{t.contactMessage} *</label>
                <textarea id="contact-msg-details" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className={`${field} resize-none`} required />
              </div>

              <div aria-live="polite">
                <AnimatePresence mode="wait">
                  {status === 'success' && (
                    <motion.div key="success" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 text-sm flex gap-2.5">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>{t.contactSuccess}</span>
                    </motion.div>
                  )}
                  {status === 'error' && (
                    <motion.div key="error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="p-4 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-500 text-sm flex gap-2.5" role="alert">
                      <ShieldAlert className="w-5 h-5 shrink-0" />
                      <span>{t.contactError}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="submit"
                disabled={status === 'sending'}
                id="contact-form-submit-btn"
                className="ml-cta ml-focus w-full inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-display ml-caps ml-wide text-sm font-medium transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 disabled:cursor-wait cursor-pointer"
              >
                {status === 'sending' ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" aria-hidden="true" />
                    <span>{t.contactSending}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 rtl:-scale-x-100" aria-hidden="true" />
                    <span>{t.contactSubmitBtn}</span>
                  </>
                )}
              </button>
            </form>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
