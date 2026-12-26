export type SocialPlatformId = 'instagram' | 'tiktok' | 'youtube' | 'x' | 'linkedin' | 'website';

export interface CreatorSocialLinks {
  instagram: string;
  tiktok: string;
  youtube: string;
  x: string;
  linkedin: string;
  website: string;
}

export interface SocialPlatformMeta {
  id: SocialPlatformId;
  label: string;
  placeholder: string;
  baseUrl: string;
  hint: string;
}

export const SOCIAL_PLATFORMS: SocialPlatformMeta[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    placeholder: '@yourhandle or https://instagram.com/yourhandle',
    baseUrl: 'https://www.instagram.com/',
    hint: 'Enter your @username or paste your Instagram profile link',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    placeholder: '@yourhandle or https://tiktok.com/@yourhandle',
    baseUrl: 'https://www.tiktok.com/@',
    hint: 'Enter your @username or full TikTok profile URL',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    placeholder: '@yourchannel or https://youtube.com/@yourchannel',
    baseUrl: 'https://www.youtube.com/@',
    hint: 'Enter your @channel handle or full channel link',
  },
  {
    id: 'x',
    label: 'X / Twitter',
    placeholder: '@yourhandle or https://x.com/yourhandle',
    baseUrl: 'https://x.com/',
    hint: 'Enter your @handle or full X profile URL',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    placeholder: 'username or https://linkedin.com/in/username',
    baseUrl: 'https://www.linkedin.com/in/',
    hint: 'Enter your profile slug or full LinkedIn URL',
  },
  {
    id: 'website',
    label: 'Website',
    placeholder: 'https://yourwebsite.com',
    baseUrl: 'https://',
    hint: 'Any other website or portfolio link (https://...)',
  },
];

export const EMPTY_SOCIAL_LINKS: CreatorSocialLinks = {
  instagram: '',
  tiktok: '',
  youtube: '',
  x: '',
  linkedin: '',
  website: '',
};

export const DEFAULT_CREATOR_SOCIAL_LINKS: CreatorSocialLinks = {
  instagram: 'https://www.instagram.com/patrickwscallon/',
  tiktok: '',
  youtube: '',
  x: '',
  linkedin: '',
  website: '',
};

/**
 * Timestamp when the creator updated their Instagram handle in the app defaults.
 * Firestore creator profiles saved before this point fall back to the new default
 * Instagram while preserving all other links; any newer save in Creator Insights wins.
 */
export const DEFAULT_INSTAGRAM_EFFECTIVE_AT_MS = Date.parse('2026-12-26T00:00:00Z');

export const MAX_SOCIAL_URL_LENGTH = 200;

export function isSafeHttpUrl(raw: string): boolean {
  if (!raw || raw.length > MAX_SOCIAL_URL_LENGTH) return false;
  try {
    const parsed = new URL(raw);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function normalizeSocialInput(platform: SocialPlatformId, raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Block dangerous schemes (javascript:, data:, vbscript:, etc.) or control chars
  if (/[\u0000-\u001F\u007F<>]/.test(trimmed)) return '';

  if (/^https?:\/\//i.test(trimmed)) {
    const cleaned = trimmed.slice(0, MAX_SOCIAL_URL_LENGTH);
    return isSafeHttpUrl(cleaned) ? cleaned : '';
  }

  // Reject any non-http(s) scheme such as javascript:... or data:...
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return '';
  }

  // If user pasted domain without protocol (e.g. instagram.com/patrick or www.tiktok.com/@patrick)
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/|$)/.test(trimmed)) {
    const withProto = `https://${trimmed}`.slice(0, MAX_SOCIAL_URL_LENGTH);
    return isSafeHttpUrl(withProto) ? withProto : '';
  }

  if (platform === 'website') {
    return '';
  }

  // Treat as username / handle
  const cleanHandle = trimmed.replace(/^@+/, '').replace(/\/+$/, '');
  if (!/^[a-zA-Z0-9._-]{1,100}$/.test(cleanHandle)) {
    return '';
  }

  const meta = SOCIAL_PLATFORMS.find((p) => p.id === platform);
  if (!meta) return '';
  const full = `${meta.baseUrl}${cleanHandle}`.slice(0, MAX_SOCIAL_URL_LENGTH);
  return isSafeHttpUrl(full) ? full : '';
}

export function sanitizeSocialLinksPayload(
  raw: Partial<Record<SocialPlatformId, unknown>> | null | undefined
): CreatorSocialLinks {
  return {
    instagram: normalizeSocialInput('instagram', raw?.instagram),
    tiktok: normalizeSocialInput('tiktok', raw?.tiktok),
    youtube: normalizeSocialInput('youtube', raw?.youtube),
    x: normalizeSocialInput('x', raw?.x),
    linkedin: normalizeSocialInput('linkedin', raw?.linkedin),
    website: normalizeSocialInput('website', raw?.website),
  };
}

export function resolveCreatorSocialLinks(
  raw: Partial<Record<SocialPlatformId, unknown>> | null | undefined,
  updatedAtMs: number | null | undefined
): CreatorSocialLinks {
  const sanitized = sanitizeSocialLinksPayload(raw);
  const useDefaultInstagram =
    !sanitized.instagram ||
    (typeof updatedAtMs === 'number' && updatedAtMs < DEFAULT_INSTAGRAM_EFFECTIVE_AT_MS);

  return {
    ...DEFAULT_CREATOR_SOCIAL_LINKS,
    ...sanitized,
    instagram: useDefaultInstagram ? DEFAULT_CREATOR_SOCIAL_LINKS.instagram : sanitized.instagram,
  };
}

export function formatSocialHandleLabel(platform: SocialPlatformId, url: string): string {
  if (!isSafeHttpUrl(url)) return '';
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (platform === 'website') {
      return parsed.hostname.replace(/^www\./, '');
    }
    const last = segments[segments.length - 1];
    if (!last) return SOCIAL_PLATFORMS.find((p) => p.id === platform)?.label || '';
    const display = last.startsWith('@') ? last : `@${last}`;
    return display;
  } catch {
    return '';
  }
}

export interface ActiveSocialItem {
  id: SocialPlatformId;
  label: string;
  handle: string;
  href: string;
}

export function getActiveSocialItems(links: CreatorSocialLinks | null | undefined): ActiveSocialItem[] {
  if (!links) return [];
  const items: ActiveSocialItem[] = [];
  for (const meta of SOCIAL_PLATFORMS) {
    const href = links[meta.id];
    if (isSafeHttpUrl(href)) {
      items.push({
        id: meta.id,
        label: meta.label,
        handle: formatSocialHandleLabel(meta.id, href),
        href,
      });
    }
  }
  return items;
}
