/**
 * Video link handling for the portfolio: turns the links an editor pastes
 * (YouTube, Shorts, Vimeo, Google Drive, Instagram Reels, TikTok, Facebook,
 * or a direct .mp4) into an embeddable player URL, a thumbnail when the
 * platform offers one, and a sensible frame shape (landscape / vertical).
 */
import type { Project, ProjectVideo, VideoKind, VideoOrientation } from '../types';

export type VideoProvider = 'youtube' | 'vimeo' | 'drive' | 'instagram' | 'tiktok' | 'facebook' | 'file' | 'link';

export interface ParsedVideo {
  provider: VideoProvider;
  url: string;
  /** Player URL for an <iframe>, or the file URL for <video>. Null when the link can only be opened. */
  embed: string | null;
  /** Same player, set to start playing (used once the visitor pressed play). */
  autoplayEmbed: string | null;
  thumbnail: string | null;
  orientation: VideoOrientation;
}

export const VIDEO_KINDS: { id: VideoKind; ar: string; en: string }[] = [
  { id: 'event', ar: 'تغطية فعاليات', en: 'Event Coverage' },
  { id: 'promo', ar: 'برومو', en: 'Promo' },
  { id: 'ad', ar: 'إعلان', en: 'Commercial' },
  { id: 'reel', ar: 'ريلز', en: 'Reels' },
  { id: 'motion', ar: 'موشن جرافيك', en: 'Motion Graphics' },
  { id: 'documentary', ar: 'وثائقي', en: 'Documentary' },
  { id: 'wedding', ar: 'مناسبات', en: 'Occasions' },
  { id: 'interview', ar: 'لقاءات', en: 'Interviews' },
  { id: 'other', ar: 'فيديو', en: 'Video' },
];

export const videoKindLabel = (kind: VideoKind | undefined, isRtl: boolean) => {
  const k = VIDEO_KINDS.find((v) => v.id === kind) || VIDEO_KINDS[VIDEO_KINDS.length - 1];
  return isRtl ? k.ar : k.en;
};

const withParam = (url: string, param: string) => url + (url.includes('?') ? '&' : '?') + param;

export function parseVideo(raw: string | undefined, forced?: VideoOrientation): ParsedVideo | null {
  const url = (raw || '').trim();
  if (!/^https?:\/\//i.test(url)) return null;
  const make = (
    provider: VideoProvider,
    embed: string | null,
    thumbnail: string | null,
    orientation: VideoOrientation,
    autoplayParam = 'autoplay=1',
  ): ParsedVideo => ({
    provider,
    url,
    embed,
    autoplayEmbed: embed ? (provider === 'file' ? embed : withParam(embed, autoplayParam)) : null,
    thumbnail,
    orientation: forced || orientation,
  });

  // YouTube (watch, youtu.be, shorts, embed, live)
  const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i);
  if (yt) {
    const isShort = /youtube\.com\/shorts\//i.test(url);
    return make(
      'youtube',
      `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&modestbranding=1&playsinline=1`,
      `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg`,
      isShort ? 'vertical' : 'landscape',
    );
  }

  // Vimeo
  const vm = url.match(/vimeo\.com\/(?:video\/|channels\/[\w-]+\/|groups\/[\w-]+\/videos\/)?(\d+)(?:\/([\da-f]+))?/i);
  if (vm) {
    const hash = vm[2] ? `?h=${vm[2]}` : '';
    return make('vimeo', `https://player.vimeo.com/video/${vm[1]}${hash}`, null, 'landscape');
  }

  // Google Drive file (must be shared as "anyone with the link")
  const gd = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]{10,})/i);
  if (gd) {
    return make(
      'drive',
      `https://drive.google.com/file/d/${gd[1]}/preview`,
      `https://drive.google.com/thumbnail?id=${gd[1]}&sz=w1280`,
      'landscape',
    );
  }

  // Instagram reel / post
  const ig = url.match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/i);
  if (ig) {
    const type = ig[1].toLowerCase() === 'p' ? 'p' : ig[1].toLowerCase() === 'tv' ? 'tv' : 'reel';
    return make('instagram', `https://www.instagram.com/${type}/${ig[2]}/embed/`, null, 'vertical');
  }

  // TikTok
  const tt = url.match(/tiktok\.com\/(?:@[\w.-]+\/video\/|v\/|embed\/v2\/)(\d+)/i);
  if (tt) return make('tiktok', `https://www.tiktok.com/embed/v2/${tt[1]}`, null, 'vertical');

  // Facebook video / reel
  if (/facebook\.com\/.+\/videos\/|facebook\.com\/(?:watch|reel)|fb\.watch\//i.test(url)) {
    return make(
      'facebook',
      `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`,
      null,
      /\/reel/i.test(url) ? 'vertical' : 'landscape',
      'autoplay=true',
    );
  }

  // Direct video file
  if (/\.(mp4|webm|ogg|mov|m4v)(\?|#|$)/i.test(url)) return make('file', url, null, 'landscape');

  // Any other page (e.g. Behance, Dropbox page): open in a new tab.
  return make('link', null, null, 'landscape');
}

/** All the videos of a project: the main link first, then the extra clips. */
export function projectVideos(p: Project): (ProjectVideo & { parsed: ParsedVideo })[] {
  const list: ProjectVideo[] = [];
  if (p.videoUrl) list.push({ url: p.videoUrl, orientation: p.videoOrientation });
  (p.videos || []).forEach((v) => v && v.url && list.push(v));
  const seen = new Set<string>();
  return list
    .map((v) => ({ ...v, parsed: parseVideo(v.url, v.orientation || p.videoOrientation) }))
    .filter((v): v is ProjectVideo & { parsed: ParsedVideo } => {
      if (!v.parsed || seen.has(v.parsed.url)) return false;
      seen.add(v.parsed.url);
      return true;
    });
}

export const isVideoProject = (p: Project) => projectVideos(p).length > 0;

export const providerLabel: Record<VideoProvider, string> = {
  youtube: 'YouTube',
  vimeo: 'Vimeo',
  drive: 'Google Drive',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  facebook: 'Facebook',
  file: 'MP4',
  link: 'Link',
};
