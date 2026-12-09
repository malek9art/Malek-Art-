import type { CSSProperties } from 'react';
import { Globe, Linkedin, Mail, Phone } from 'lucide-react';
import { BRAND_ICONS } from '../../lib/brandIcons';

export interface Channel {
  /** Platform name as entered in the admin (e.g. "Instagram"), or "email" / "phone". */
  name: string;
  url: string;
}

type Kind = keyof typeof BRAND_ICONS | 'linkedin' | 'email' | 'phone' | 'web';

/** Which brand a channel is: from its link first, then from the name the owner gave it. */
function kindOf({ name, url }: Channel): Kind {
  const u = url.toLowerCase();
  const n = name.toLowerCase().trim();
  if (u.startsWith('mailto:') || n === 'email') return 'email';
  if (u.startsWith('tel:') || n === 'phone') return 'phone';
  const byUrl: [RegExp, Kind][] = [
    [/tiktok\.com/, 'tiktok'], [/instagram\.com|instagr\.am/, 'instagram'], [/wa\.me|whatsapp\.com/, 'whatsapp'],
    [/(^|\/\/|\.)(x|twitter)\.com/, 'x'], [/facebook\.com|fb\.(com|me)/, 'facebook'], [/youtube\.com|youtu\.be/, 'youtube'],
    [/snapchat\.com/, 'snapchat'], [/behance\.net/, 'behance'], [/dribbble\.com/, 'dribbble'], [/github\.com/, 'github'],
    [/t\.me\/|telegram\./, 'telegram'], [/vimeo\.com/, 'vimeo'], [/threads\.(net|com)/, 'threads'],
    [/pinterest\./, 'pinterest'], [/figma\.com/, 'figma'], [/linkedin\.com/, 'linkedin'],
  ];
  for (const [re, k] of byUrl) if (re.test(u)) return k;
  const byName: [RegExp, Kind][] = [
    [/tik/, 'tiktok'], [/insta/, 'instagram'], [/whats|واتس/, 'whatsapp'], [/^x$|twit|x\s*\/|\/\s*x/, 'x'],
    [/face/, 'facebook'], [/you\s*tube|يوتيوب/, 'youtube'], [/snap|سناب/, 'snapchat'], [/behance/, 'behance'],
    [/dribbble/, 'dribbble'], [/git/, 'github'], [/telegram|تيليجرام|تلغرام/, 'telegram'], [/vimeo/, 'vimeo'],
    [/threads/, 'threads'], [/pinterest/, 'pinterest'], [/figma/, 'figma'], [/linked/, 'linkedin'],
  ];
  for (const [re, k] of byName) if (re.test(n)) return k;
  return 'web';
}

const LABELS: Record<string, [string, string]> = {
  email: ['البريد الإلكتروني', 'Email'],
  phone: ['اتصال هاتفي', 'Call'],
  linkedin: ['LinkedIn', 'LinkedIn'],
  whatsapp: ['واتساب', 'WhatsApp'],
};

/** Brand colour shown on hover. Near-black brands (X, TikTok, Threads…) use the page's foreground instead. */
function hoverStyle(kind: Kind): CSSProperties {
  if (kind === 'instagram') return { background: 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285AEB 90%)', color: '#fff' };
  if (kind === 'linkedin') return { background: '#0A66C2', color: '#fff' };
  const brand = BRAND_ICONS[kind as keyof typeof BRAND_ICONS];
  if (!brand) return { background: 'var(--ml-accent)', color: '#fff' };
  const h = brand.hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (lum < 0.12) return { background: 'var(--ml-fg)', color: 'var(--ml-bg)' };
  return { background: brand.hex, color: lum > 0.7 ? '#000' : '#fff' };
}

function Icon({ kind, className }: { kind: Kind; className: string }) {
  if (kind === 'email') return <Mail className={className} aria-hidden="true" />;
  if (kind === 'phone') return <Phone className={className} aria-hidden="true" />;
  if (kind === 'linkedin') return <Linkedin className={className} aria-hidden="true" />;
  const brand = BRAND_ICONS[kind as keyof typeof BRAND_ICONS];
  if (!brand) return <Globe className={className} aria-hidden="true" />;
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={brand.path} />
    </svg>
  );
}

interface ChannelIconsProps {
  channels: Channel[];
  isRtl: boolean;
  size?: 'md' | 'lg';
  /** Show the platform name under each icon. */
  showLabels?: boolean;
  className?: string;
}

/** Contact channels as a row of round brand icons (with brand colour on hover/focus). */
export default function ChannelIcons({ channels, isRtl, size = 'md', showLabels = false, className = '' }: ChannelIconsProps) {
  if (!channels.length) return null;
  const box = size === 'lg' ? 'w-14 h-14 sm:w-16 sm:h-16' : 'w-11 h-11';
  const glyph = size === 'lg' ? 'w-6 h-6 sm:w-7 sm:h-7' : 'w-[18px] h-[18px]';

  return (
    <ul className={`flex flex-wrap gap-3 sm:gap-4 ${className}`}>
      {channels.map((c) => {
        const kind = kindOf(c);
        const brand = BRAND_ICONS[kind as keyof typeof BRAND_ICONS];
        const fixed = LABELS[kind];
        const name = fixed ? fixed[isRtl ? 0 : 1] : kind === 'web' ? c.name : brand?.title || c.name;
        const external = !/^(mailto|tel):/i.test(c.url);
        const hover = hoverStyle(kind);
        return (
          <li key={c.name + c.url} className={showLabels ? 'flex flex-col items-center gap-2' : undefined}>
            <a
              href={c.url}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              aria-label={name}
              title={name}
              data-channel={kind}
              className={`ml-focus group relative ${box} rounded-full border border-ml-line bg-ml-bg-2/70 text-ml-fg-2 flex items-center justify-center overflow-hidden transition-[transform,color,border-color] duration-300 hover:-translate-y-1 hover:border-transparent focus-visible:border-transparent hover:text-[var(--ch-fg)] focus-visible:text-[var(--ch-fg)]`}
              style={{ ['--ch-fg' as string]: hover.color } as CSSProperties}
            >
              <span
                className="absolute inset-0 scale-50 opacity-0 transition-[transform,opacity] duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 rounded-full"
                style={{ background: hover.background }}
                aria-hidden="true"
              />
              <Icon kind={kind} className={`relative ${glyph}`} />
            </a>
            {showLabels && <span className="text-[11px] text-ml-fg-3 font-display">{name}</span>}
          </li>
        );
      })}
    </ul>
  );
}
