/**
 * The cut-out (transparent background) version of the owner's portrait,
 * used by the 3D hero portrait.
 *
 * - If the admin uploaded one (`profileCutout`), that is used.
 * - Otherwise, for the current profile photo only, a cut-out prepared from
 *   that exact photo ships with the site. It is matched by the photo's
 *   fingerprint, so a newly uploaded photo never shows the old cut-out.
 * - With neither, the hero falls back to the framed profile photo.
 */
import bundledCutout from '../assets/profile-cutout.webp';
import { fp } from './demoContent';
import type { SiteConfig } from '../types';

const BUNDLED_FOR = '41391:18beyzj';

let lastImg = '';
let lastMatch = false;

export function portraitCutout(config: Pick<SiteConfig, 'profileImg' | 'profileCutout'>): string {
  if (config.profileCutout) return config.profileCutout;
  const img = config.profileImg || '';
  if (!img) return '';
  if (img !== lastImg) {
    lastImg = img;
    lastMatch = `${img.length}:${fp(img)}` === BUNDLED_FOR;
  }
  return lastMatch ? bundledCutout : '';
}
