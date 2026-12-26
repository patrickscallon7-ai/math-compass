import { useCallback, useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { isCreatorAccount } from '../math/gradeLevels';
import {
  DEFAULT_CREATOR_SOCIAL_LINKS,
  resolveCreatorSocialLinks,
  sanitizeSocialLinksPayload,
  type CreatorSocialLinks,
  type SocialPlatformId,
} from '../math/socialLinks';

const CREATOR_PROFILE_PATH = 'site/creatorProfile';

function extractUpdatedAtMs(data: Record<string, unknown>): number | null {
  const raw = data.updatedAt as { toMillis?: () => number; seconds?: number } | string | Date | undefined;
  if (!raw) return null;
  if (raw instanceof Date) return raw.getTime();
  if (typeof raw === 'string') {
    const parsed = Date.parse(raw);
    return Number.isNaN(parsed) ? null : parsed;
  }
  if (typeof raw === 'object') {
    if (typeof raw.toMillis === 'function') {
      return raw.toMillis();
    }
    if (typeof raw.seconds === 'number') {
      return raw.seconds * 1000;
    }
  }
  return null;
}

export function useCreatorSocials() {
  const { user } = useAuth();
  const [socialLinks, setSocialLinks] = useState<CreatorSocialLinks>(DEFAULT_CREATOR_SOCIAL_LINKS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSocialLinks = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDoc(doc(db, 'site', 'creatorProfile'));
      if (snap.exists()) {
        const data = snap.data() as Record<string, unknown>;
        setSocialLinks(
          resolveCreatorSocialLinks(
            data as Partial<Record<SocialPlatformId, unknown>>,
            extractUpdatedAtMs(data)
          )
        );
      } else {
        setSocialLinks(DEFAULT_CREATOR_SOCIAL_LINKS);
      }
    } catch {
      // Keep default creator link when offline or unconfigured
      setSocialLinks(DEFAULT_CREATOR_SOCIAL_LINKS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSocialLinks();
  }, [loadSocialLinks]);

  const saveSocialLinks = useCallback(
    async (rawInput: Partial<Record<SocialPlatformId, unknown>>): Promise<CreatorSocialLinks> => {
      if (!isCreatorAccount(user)) {
        throw new Error('Only the website creator account can update social media links.');
      }

      const sanitized = sanitizeSocialLinksPayload(rawInput);
      setSaving(true);
      const ref = doc(db, 'site', 'creatorProfile');

      try {
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists()) {
          await updateDoc(ref, {
            ...sanitized,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            ...sanitized,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setSocialLinks(sanitized);
        return sanitized;
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.WRITE,
          CREATOR_PROFILE_PATH
        );
      } finally {
        setSaving(false);
      }
    },
    [user]
  );

  return {
    socialLinks,
    loadingSocials: loading,
    savingSocials: saving,
    saveSocialLinks,
    reloadSocialLinks: loadSocialLinks,
  };
}
