/**
 * Recognises the sample ("demo") records that earlier versions of the site
 * seeded into Firestore, so the public site shows only the owner's real
 * content. The admin panel can delete them for good (see AdminPanel).
 *
 * The rules are deliberately narrow: they only match the seeded records,
 * never anything the owner could plausibly have entered.
 */
import type { ClientReview, Project, Service, SiteConfig, Skill, SocialLink } from '../types';
import { DESIGNER_CONFIG_TEXT, DESIGNER_SERVICES, DESIGNER_SKILLS } from '../designerContent';

/* Fingerprints (djb2, base36) of the exact sample texts the old site seeded.
   Only a byte-for-byte untouched sample matches; anything the owner edited
   is real content and is shown as written. */
export const fp = (v: string) => {
  let x = 5381;
  for (const ch of v) x = ((x * 33) ^ (ch.codePointAt(0) as number)) >>> 0;
  return x.toString(36);
};
const SEED_TEXT: Record<string, string> = {
  aboutTextAr: 'nfivag', aboutTextEn: '1yzr432', heroTextAr: '1vs00mx', heroTextEn: 'kob3m2',
  heroSubAr: '1owvyk9', heroSubEn: '10l1gt', professionAr: '10fdnpp', professionEn: '10jlcsz',
  resumeSummaryAr: '1cmwu0j', resumeSummaryEn: '6pcw5g', aiCustomPromptAr: 'ci14uk', aiCustomPromptEn: 'hit53q',
};
const SEED_STATS: [string, string, string, string, string, string][] = [
  ['stat1Value', '3748h7', 'stat1LabelAr', '1gtod95', 'stat1LabelEn', '2oknda'],
  ['stat2Value', '3hkzf', 'stat2LabelAr', '1jgxqt0', 'stat2LabelEn', '7w2x1q'],
  ['stat3Value', 'yhvn01', 'stat3LabelAr', '1qfabb0', 'stat3LabelEn', '19fp7w8'],
];
const SEED_SERVICES = new Set(['j0fe6o', '1fesap9', '1qbh9v0', 'm234oj', 'rw15hh', '1t20sbj']);
const SEED_SKILLS = new Set(['12jmfzs', '1wqhmcf', '1mgcgy4', '1wtpc5k', 'keysz3', '6pre4d']);

export const isSeedService = (s: Service) => SEED_SERVICES.has(fp(`${s.id}|${s.titleEn}|${s.descriptionEn}`));
export const isSeedSkill = (s: Skill) => SEED_SKILLS.has(fp(`${s.id}|${s.nameEn}|${s.percentage}`));

/** Seeded testimonials (fictional clients of fictional sample projects). */
const DEMO_REVIEW_IDS = new Set(['rev-1', 'rev-2']);

/** Seeded social links pointing at an unrelated "malekart" placeholder account. */
const DEMO_SOCIAL_URLS = new Set([
  'https://facebook.com/malekart',
  'https://twitter.com/malekart',
  'https://x.com/malekart',
  'https://linkedin.com/in/malekart',
  'https://github.com/malekart',
  'https://instagram.com/malekart',
]);

const norm = (u?: string) => (u || '').trim().replace(/\/+$/, '').replace(/^http:/, 'https:').replace('://www.', '://').toLowerCase();

/** Seeded sample projects all link to placeholder example.com pages. */
export const isDemoProject = (p: Project) => /^https?:\/\/(www\.)?example\.(com|org|net)(\/|$)/i.test((p.link || '').trim());

export const isDemoReview = (r: ClientReview) => DEMO_REVIEW_IDS.has(r.id);

export const isDemoSocialUrl = (url?: string) => DEMO_SOCIAL_URLS.has(norm(url));

/**
 * The config as the public should see it: placeholder social links and stock
 * photo removed, untouched sample texts replaced by the owner's chosen
 * designer & video editor copy, untouched sample statistics hidden.
 */
export function withoutDemoConfig(c: SiteConfig): SiteConfig {
  const clean = (u?: string) => (isDemoSocialUrl(u) ? '' : u || '');
  const out: SiteConfig = {
    ...c,
    profileImg: /images\.unsplash\.com\//i.test(c.profileImg || '') ? '' : c.profileImg,
    socialFacebook: clean(c.socialFacebook),
    socialTwitter: clean(c.socialTwitter),
    socialLinkedin: clean(c.socialLinkedin),
    socialGithub: clean(c.socialGithub),
    socialInstagram: clean(c.socialInstagram),
    socialLinks: (c.socialLinks || []).filter((l: SocialLink) => l.url && !isDemoSocialUrl(l.url)),
  };
  const rec = out as unknown as Record<string, string>;
  for (const [key, print] of Object.entries(SEED_TEXT)) {
    const v = rec[key];
    if (typeof v === 'string' && v && fp(v) === print) {
      rec[key] = ((DESIGNER_CONFIG_TEXT as Record<string, string>)[key] as string) || '';
    }
  }
  for (const [vk, vp, ak, ap, ek, ep] of SEED_STATS) {
    if (fp(rec[vk] || '') === vp && fp(rec[ak] || '') === ap && fp(rec[ek] || '') === ep) {
      rec[vk] = rec[ak] = rec[ek] = '';
    }
  }
  return out;
}

/** Services/skills the public sees: untouched samples swapped for the designer set. */
export function publicServices(list: Service[]): Service[] {
  if (list.length && list.every(isSeedService)) return DESIGNER_SERVICES;
  return list.filter((s) => !isSeedService(s));
}
export function publicSkills(list: Skill[]): Skill[] {
  if (list.length && list.every(isSeedSkill)) return DESIGNER_SKILLS;
  return list.filter((s) => !isSeedSkill(s));
}

/** True when the stored data still contains any seeded sample record. */
export function hasDemoContent(
  projects: Project[],
  reviews: ClientReview[],
  config: SiteConfig,
  services: Service[] = [],
  skills: Skill[] = [],
) {
  const cleaned = withoutDemoConfig(config);
  return (
    services.some(isSeedService) ||
    skills.some(isSeedSkill) ||
    JSON.stringify(cleaned) !== JSON.stringify(config) ||
    projects.some(isDemoProject) ||
    reviews.some(isDemoReview) ||
    (config.socialLinks || []).length !== (cleaned.socialLinks || []).length ||
    cleaned.profileImg !== config.profileImg ||
    ['socialFacebook', 'socialTwitter', 'socialLinkedin', 'socialGithub', 'socialInstagram'].some(
      (k) => (config as any)[k] !== (cleaned as any)[k],
    )
  );
}
