import { useCallback, useEffect, useRef, useState } from 'react';
import {
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { MemorizedMap } from '../math/memorize';
import {
  mergeMemorizedMaps,
  mergeProgressState,
  sanitizeAge,
  sanitizeLearnerProgressPayload,
  sanitizeUserProfilePayload,
} from '../math/syncMerge';
import type { MathCompassState } from '../math/types';

export type CloudSyncStatus = 'local' | 'syncing' | 'synced' | 'error';

export interface UserProfileState {
  gradeLevel: string;
  age: number | null;
  needsOnboarding: boolean;
}

interface UseCloudSyncParams {
  state: MathCompassState;
  memorized: MemorizedMap;
  onHydrateFromCloud: (nextState: MathCompassState, nextMemorized: MemorizedMap) => void;
}

function stableSignature(
  uid: string,
  state: MathCompassState,
  memorized: MemorizedMap
): string {
  return JSON.stringify(sanitizeLearnerProgressPayload(uid, state, memorized));
}

export function useCloudSync({
  state,
  memorized,
  onHydrateFromCloud,
}: UseCloudSyncParams) {
  const { user, authReady } = useAuth();
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('local');
  const [hydratedUid, setHydratedUid] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfileState | null>(null);

  const latestStateRef = useRef(state);
  const latestMemorizedRef = useRef(memorized);
  latestStateRef.current = state;
  latestMemorizedRef.current = memorized;

  const lastSavedSigRef = useRef<string>('');
  const hasProgressDocRef = useRef(false);
  const onHydrateRef = useRef(onHydrateFromCloud);
  onHydrateRef.current = onHydrateFromCloud;

  // One-time load + merge whenever user signs in
  useEffect(() => {
    if (!authReady) return;
    if (!user || !user.emailVerified) {
      setHydratedUid(null);
      setProfile(null);
      setSyncStatus('local');
      lastSavedSigRef.current = '';
      hasProgressDocRef.current = false;
      return;
    }

    let cancelled = false;
    const uid = user.uid;
    const profilePath = `users/${uid}`;
    const progressPath = `users/${uid}/progress/state`;
    const profileRef = doc(db, 'users', uid);
    const progressRef = doc(db, 'users', uid, 'progress', 'state');

    setSyncStatus('syncing');

    async function hydrateUser() {
      let profileSnap;
      try {
        profileSnap = await getDoc(profileRef);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, profilePath);
      }

      let progressSnap;
      try {
        if (profileSnap.exists()) {
          progressSnap = await getDoc(progressRef);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, progressPath);
      }

      if (cancelled) return;

      const existingProfile = profileSnap.exists() ? profileSnap.data() : null;
      const existingGrade =
        existingProfile && typeof existingProfile.gradeLevel === 'string'
          ? existingProfile.gradeLevel
          : '';
      const existingAge = existingProfile ? sanitizeAge(existingProfile.age) : null;

      const remoteData = progressSnap?.exists()
        ? (progressSnap.data() as Partial<MathCompassState> & {
            memorized?: Record<string, unknown>;
          })
        : null;

      hasProgressDocRef.current = Boolean(progressSnap?.exists());

      const mergedState = mergeProgressState(latestStateRef.current, remoteData);
      const mergedMemorized = mergeMemorizedMaps(
        latestMemorizedRef.current,
        remoteData?.memorized
      );

      const cleanProfile = sanitizeUserProfilePayload({
        uid: user!.uid,
        displayName: user!.displayName,
        photoURL: user!.photoURL,
        gradeLevel: existingGrade,
        age: existingAge,
      });
      const cleanProgress = sanitizeLearnerProgressPayload(
        uid,
        mergedState,
        mergedMemorized
      );

      if (!profileSnap.exists() || !progressSnap?.exists()) {
        const batch = writeBatch(db);
        if (!profileSnap.exists()) {
          batch.set(profileRef, {
            ...cleanProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else if (
          existingProfile?.displayName !== cleanProfile.displayName ||
          existingProfile?.photoURL !== cleanProfile.photoURL ||
          typeof existingProfile?.gradeLevel !== 'string' ||
          existingProfile?.age === undefined
        ) {
          batch.update(profileRef, {
            displayName: cleanProfile.displayName,
            photoURL: cleanProfile.photoURL,
            gradeLevel: cleanProfile.gradeLevel,
            age: cleanProfile.age,
            updatedAt: serverTimestamp(),
          });
        }

        if (!progressSnap?.exists()) {
          batch.set(progressRef, {
            ...cleanProgress,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.update(progressRef, {
            stats: cleanProgress.stats,
            diagnostic: cleanProgress.diagnostic,
            course: cleanProgress.course,
            attempts: cleanProgress.attempts,
            memorized: cleanProgress.memorized,
            mistakes: cleanProgress.mistakes,
            updatedAt: serverTimestamp(),
          });
        }

        try {
          await batch.commit();
          hasProgressDocRef.current = true;
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, progressPath);
        }
      } else {
        if (
          existingProfile?.displayName !== cleanProfile.displayName ||
          existingProfile?.photoURL !== cleanProfile.photoURL ||
          typeof existingProfile?.gradeLevel !== 'string' ||
          existingProfile?.age === undefined
        ) {
          try {
            await updateDoc(profileRef, {
              displayName: cleanProfile.displayName,
              photoURL: cleanProfile.photoURL,
              gradeLevel: cleanProfile.gradeLevel,
              age: cleanProfile.age,
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, profilePath);
          }
        }

        const remoteSig = JSON.stringify(
          sanitizeLearnerProgressPayload(
            uid,
            {
              stats: remoteData?.stats || {},
              diagnostic: remoteData?.diagnostic ?? null,
              course: remoteData?.course || {},
              attempts: remoteData?.attempts || {},
              mistakes: Array.isArray(remoteData?.mistakes) ? remoteData.mistakes : [],
            },
            mergeMemorizedMaps({}, remoteData?.memorized)
          )
        );
        const mergedSig = JSON.stringify(cleanProgress);

        if (mergedSig !== remoteSig) {
          try {
            await updateDoc(progressRef, {
              stats: cleanProgress.stats,
              diagnostic: cleanProgress.diagnostic,
              course: cleanProgress.course,
              attempts: cleanProgress.attempts,
              memorized: cleanProgress.memorized,
              mistakes: cleanProgress.mistakes,
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, progressPath);
          }
        }
      }

      if (cancelled) return;
      lastSavedSigRef.current = JSON.stringify(cleanProgress);
      onHydrateRef.current(mergedState, mergedMemorized);
      setProfile({
        gradeLevel: cleanProfile.gradeLevel,
        age: cleanProfile.age,
        needsOnboarding: !cleanProfile.gradeLevel,
      });
      setHydratedUid(uid);
      setSyncStatus('synced');
    }

    hydrateUser().catch((err) => {
      if (!cancelled) {
        console.error(err);
        setSyncStatus('error');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Debounced background sync when user modifies progress or flashcards
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || hydratedUid !== user.uid) {
      return;
    }

    const sig = stableSignature(user.uid, state, memorized);
    if (sig === lastSavedSigRef.current) {
      return;
    }

    const timer = window.setTimeout(async () => {
      const progressPath = `users/${user.uid}/progress/state`;
      const progressRef = doc(db, 'users', user.uid, 'progress', 'state');
      const payload = sanitizeLearnerProgressPayload(user.uid, state, memorized);
      setSyncStatus('syncing');
      try {
        await updateDoc(progressRef, {
          stats: payload.stats,
          diagnostic: payload.diagnostic,
          course: payload.course,
          attempts: payload.attempts,
          memorized: payload.memorized,
          mistakes: payload.mistakes,
          updatedAt: serverTimestamp(),
        });
        lastSavedSigRef.current = JSON.stringify(payload);
        setSyncStatus('synced');
      } catch (err) {
        setSyncStatus('error');
        handleFirestoreError(err, OperationType.UPDATE, progressPath);
      }
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [authReady, hydratedUid, memorized, state, user]);

  const syncImmediately = useCallback(
    async (nextState: MathCompassState, nextMemorized: MemorizedMap) => {
      if (!user || !user.emailVerified || !hasProgressDocRef.current) return;
      const progressPath = `users/${user.uid}/progress/state`;
      const progressRef = doc(db, 'users', user.uid, 'progress', 'state');
      const payload = sanitizeLearnerProgressPayload(user.uid, nextState, nextMemorized);
      setSyncStatus('syncing');
      try {
        await updateDoc(progressRef, {
          stats: payload.stats,
          diagnostic: payload.diagnostic,
          course: payload.course,
          attempts: payload.attempts,
          memorized: payload.memorized,
          mistakes: payload.mistakes,
          updatedAt: serverTimestamp(),
        });
        lastSavedSigRef.current = JSON.stringify(payload);
        setSyncStatus('synced');
      } catch (err) {
        setSyncStatus('error');
        handleFirestoreError(err, OperationType.UPDATE, progressPath);
      }
    },
    [user]
  );

  const updateAccountProfile = useCallback(
    async (gradeLevel: string, age: number | null) => {
      if (!user || !user.emailVerified) return;
      const profilePath = `users/${user.uid}`;
      const profileRef = doc(db, 'users', user.uid);
      const cleanProfile = sanitizeUserProfilePayload({
        uid: user.uid,
        displayName: user.displayName,
        photoURL: user.photoURL,
        gradeLevel,
        age,
      });
      setSyncStatus('syncing');
      try {
        await updateDoc(profileRef, {
          displayName: cleanProfile.displayName,
          photoURL: cleanProfile.photoURL,
          gradeLevel: cleanProfile.gradeLevel,
          age: cleanProfile.age,
          updatedAt: serverTimestamp(),
        });
        setProfile({
          gradeLevel: cleanProfile.gradeLevel,
          age: cleanProfile.age,
          needsOnboarding: false,
        });
        setSyncStatus('synced');
      } catch (err) {
        setSyncStatus('error');
        handleFirestoreError(err, OperationType.UPDATE, profilePath);
      }
    },
    [user]
  );

  const dismissOnboarding = useCallback(() => {
    setProfile((prev) => (prev ? { ...prev, needsOnboarding: false } : prev));
  }, []);

  return {
    syncStatus,
    profile,
    syncImmediately,
    updateAccountProfile,
    dismissOnboarding,
  };
}
