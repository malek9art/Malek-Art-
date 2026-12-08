import { ReactNode, MouseEventHandler } from 'react';
import { ArrowUpRight, ArrowUpLeft } from 'lucide-react';
import { FadeIn } from './motion';

/* ───────── Buttons ───────── */

type BtnProps = {
  children: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  href?: string;
  external?: boolean;
  className?: string;
  id?: string;
  ariaLabel?: string;
  size?: 'md' | 'lg';
};

const sizes = {
  md: 'px-7 py-3 text-xs sm:text-sm',
  lg: 'px-8 py-3.5 sm:px-10 sm:py-4 text-xs sm:text-sm md:text-base',
};

function BaseButton({ children, onClick, href, external, className = '', id, ariaLabel }: BtnProps & { className: string }) {
  if (href) {
    return (
      <a
        id={id}
        href={href}
        onClick={onClick as MouseEventHandler<HTMLAnchorElement>}
        className={className}
        aria-label={ariaLabel}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <button id={id} type="button" onClick={onClick as MouseEventHandler<HTMLButtonElement>} className={className} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

/** Primary pill CTA (brand-blue gradient, inset glow, white inner outline). */
export function CtaButton({ size = 'lg', className = '', ...props }: BtnProps) {
  return (
    <BaseButton
      {...props}
      className={`ml-cta ml-focus font-display ml-caps ml-wide inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98] cursor-pointer select-none ${sizes[size]} ${className}`}
    />
  );
}

/** Ghost / outline pill (reference "LiveProjectButton"). */
export function GhostButton({ size = 'md', className = '', ...props }: BtnProps) {
  return (
    <BaseButton
      {...props}
      className={`ml-focus font-display ml-caps ml-wide inline-flex items-center justify-center gap-2 rounded-full border-2 border-current font-medium whitespace-nowrap transition-colors duration-300 hover:bg-ml-fg/10 active:scale-[0.98] cursor-pointer select-none ${sizes[size]} ${className}`}
    />
  );
}

export function ArrowOut({ isRtl, className = 'w-4 h-4' }: { isRtl: boolean; className?: string }) {
  return isRtl ? <ArrowUpLeft className={className} aria-hidden="true" /> : <ArrowUpRight className={className} aria-hidden="true" />;
}

/* ───────── Section heading ───────── */

/**
 * Oversized gradient section title with a small numbered eyebrow.
 * `tone="inverted"` is used on the light Services panel.
 */
export function SectionHeading({
  index,
  eyebrow,
  title,
  align = 'center',
  tone = 'default',
  size = 'xl',
  id,
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  align?: 'center' | 'start';
  tone?: 'default' | 'inverted';
  /** 'lg' for headings that sit in a side column. */
  size?: 'xl' | 'lg';
  id?: string;
}) {
  const alignCls = align === 'center' ? 'text-center items-center' : 'text-start items-start';
  return (
    <div className={`flex flex-col gap-4 sm:gap-6 ${alignCls}`}>
      {(index || eyebrow) && (
        <FadeIn y={16}>
          <p
            className={`font-display ml-caps ml-wide text-[11px] sm:text-xs font-medium flex items-center gap-3 ${
              tone === 'inverted' ? 'text-ml-inv-fg-2' : 'text-ml-fg-2'
            }`}
          >
            {index && <span className="tabular-nums">({index})</span>}
            {index && eyebrow && <span className="h-px w-8 bg-current opacity-50" aria-hidden="true" />}
            {eyebrow && <span>{eyebrow}</span>}
          </p>
        </FadeIn>
      )}
      <FadeIn y={40}>
        <h2
          id={id}
          className={`font-display font-black ml-caps ml-tight leading-[0.95] rtl:leading-[1.3] pb-[0.06em] ${
            tone === 'inverted' ? 'text-ml-inv-fg' : 'ml-heading'
          }`}
          style={{ fontSize: size === 'xl' ? 'clamp(3rem, 12vw, 160px)' : 'clamp(2.75rem, 7vw, 104px)' }}
        >
          {title}
        </h2>
      </FadeIn>
    </div>
  );
}

/* ───────── Small helpers ───────── */

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 72;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
}
