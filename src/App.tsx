import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { CertificatesView } from './components/CertificatesView';
import { CheckupView } from './components/CheckupView';
import { CreatorInsightsView } from './components/CreatorInsightsView';
import { DailyWarmupView } from './components/DailyWarmupView';
import { FocusTimerView } from './components/FocusTimerView';
import { FormulasView } from './components/FormulasView';
import { GradeOnboardingModal } from './components/GradeOnboardingModal';
import { HomeView } from './components/HomeView';
import { LessonsView } from './components/LessonsView';
import { LessonView } from './components/LessonView';
import { MathCoachDrawer } from './components/MathCoachDrawer';
import { MistakesReviewView } from './components/MistakesReviewView';
import { PracticeSprintView } from './components/PracticeSprintView';
import { ProgressView } from './components/ProgressView';
import { QuickSearchModal } from './components/QuickSearchModal';
import { StudyModeView } from './components/StudyModeView';
import { TimesTablesView } from './components/TimesTablesView';
import { UnitConverterView } from './components/UnitConverterView';
import { UnitsView } from './components/UnitsView';
import { VisualLabView } from './components/VisualLabView';
import { WorksheetsView } from './components/WorksheetsView';
import { useAuth } from './context/AuthContext';
import { useCloudSync } from './hooks/useCloudSync';
import { useCreatorSocials } from './hooks/useCreatorSocials';
import { LESSONS, MATH_UNITS } from './math/curriculum';
import {
  createInitialExtras,
  loadExtras,
  recordSprintCompletion,
  recordWarmupCompletion,
  sanitizeLearnerName,
  saveExtras,
  setSkillNote,
  toggleBookmark,
  type MathCompassExtras,
  type SprintRecord,
} from './math/extras';
import { isCreatorAccount } from './math/gradeLevels';
import {
  loadMemorizedMap,
  saveMemorizedMap,
  type MemorizedMap,
} from './math/memorize';
import { recordMistake, resolveMistake } from './math/mistakes';
import { createInitialState, loadState, parseHashRoute, saveState } from './math/storage';
import {
  createInitialToolkit,
  loadToolkit,
  recordDailyPractice,
  recordFocusSession,
  recordTableQuiz,
  saveToolkit,
  setWeeklyGoal,
  type MathCompassToolkit,
} from './math/toolkit';
import type {
  ActiveAttempt,
  AppRoute,
  CourseRecord,
  DiagnosticResult,
  MathCompassState,
} from './math/types';
import { readSkillStats } from './math/utils';

export default function App() {
  const { user } = useAuth();
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { screen: 'home' }
  );
  const [state, setState] = useState<MathCompassState>(() => loadState().state);
  const [extras, setExtras] = useState<MathCompassExtras>(() => loadExtras());
  const [toolkit, setToolkit] = useState<MathCompassToolkit>(() => loadToolkit());
  const [memorizedMap, setMemorizedMap] = useState<MemorizedMap>(() => loadMemorizedMap());
  const [announcement, setAnnouncement] = useState('');
  const [gradeModalOpen, setGradeModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo(0, 0);
      const mainEl = document.getElementById('main');
      if (mainEl) {
        mainEl.focus({ preventScroll: true });
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const persistExtras = useCallback((updater: (prev: MathCompassExtras) => MathCompassExtras) => {
    setExtras((prev) => {
      const next = updater(prev);
      saveExtras(next);
      return next;
    });
  }, []);

  const persistToolkit = useCallback((updater: (prev: MathCompassToolkit) => MathCompassToolkit) => {
    setToolkit((prev) => {
      const next = updater(prev);
      saveToolkit(next);
      return next;
    });
  }, []);

  const handleHydrateFromCloud = useCallback(
    (nextState: MathCompassState, nextMemorized: MemorizedMap) => {
      saveState(nextState);
      saveMemorizedMap(nextMemorized);
      setState(nextState);
      setMemorizedMap(nextMemorized);
    },
    []
  );

  const {
    syncStatus,
    profile,
    syncImmediately,
    updateAccountProfile,
    dismissOnboarding,
  } = useCloudSync({
    state,
    memorized: memorizedMap,
    onHydrateFromCloud: handleHydrateFromCloud,
  });

  const { socialLinks, savingSocials, saveSocialLinks } = useCreatorSocials();
  const isCreator = isCreatorAccount(user);

  useEffect(() => {
    if (profile?.needsOnboarding) {
      setGradeModalOpen(true);
    }
  }, [profile?.needsOnboarding]);

  useEffect(() => {
    if (user?.displayName && !extras.learnerName) {
      persistExtras((prev) =>
        prev.learnerName
          ? prev
          : { ...prev, learnerName: sanitizeLearnerName(user.displayName || '') }
      );
    }
  }, [user?.displayName, extras.learnerName, persistExtras]);

  const persist = useCallback((updater: (prev: MathCompassState) => MathCompassState) => {
    setState((prev) => {
      const next = updater(prev);
      const saved = saveState(next);
      if (!saved) {
        setAnnouncement('Browser storage is unavailable. Progress cannot be saved on this device.');
      }
      return next;
    });
  }, []);

  const handleChangeMemorized = useCallback((nextMap: MemorizedMap) => {
    saveMemorizedMap(nextMap);
    setMemorizedMap(nextMap);
  }, []);

  const handleToggleBookmark = useCallback(
    (lessonId: number) => {
      persistExtras((prev) => ({
        ...prev,
        bookmarks: toggleBookmark(prev.bookmarks, lessonId),
      }));
    },
    [persistExtras]
  );

  const handleSaveSkillNote = useCallback(
    (lessonId: number, note: string) => {
      persistExtras((prev) => ({
        ...prev,
        notes: setSkillNote(prev.notes, lessonId, note),
      }));
    },
    [persistExtras]
  );

  const handleCompleteWarmup = useCallback(
    (score: number) => {
      persistExtras((prev) => ({
        ...prev,
        warmup: recordWarmupCompletion(prev.warmup, score),
      }));
    },
    [persistExtras]
  );

  const handleCompleteSprint = useCallback(
    (record: SprintRecord) => {
      persistExtras((prev) => ({
        ...prev,
        sprints: recordSprintCompletion(prev.sprints, record),
      }));
    },
    [persistExtras]
  );

  const handleUpdateLearnerName = useCallback(
    (name: string) => {
      persistExtras((prev) => ({
        ...prev,
        learnerName: sanitizeLearnerName(name),
      }));
    },
    [persistExtras]
  );

  const handleRecordDailyPractice = useCallback(
    (count = 1) => {
      persistToolkit((prev) => recordDailyPractice(prev, count));
    },
    [persistToolkit]
  );

  const handleCompleteFocusSession = useCallback(
    (minutes: number) => {
      persistToolkit((prev) => recordFocusSession(prev, minutes));
    },
    [persistToolkit]
  );

  const handleRecordTableQuiz = useCallback(
    (table: number, correct: number, total: number) => {
      persistToolkit((prev) => recordTableQuiz(prev, table, correct, total));
    },
    [persistToolkit]
  );

  const handleUpdateWeeklyGoal = useCallback(
    (goal: number) => {
      persistToolkit((prev) => setWeeklyGoal(prev, goal));
    },
    [persistToolkit]
  );

  const handleImportBackup = useCallback(
    (payload: {
      state: MathCompassState;
      extras?: MathCompassExtras;
      memorized?: MemorizedMap;
      toolkit?: MathCompassToolkit;
    }) => {
      saveState(payload.state);
      setState(payload.state);
      const nextMem = payload.memorized || memorizedMap;
      if (payload.memorized) {
        saveMemorizedMap(payload.memorized);
        setMemorizedMap(payload.memorized);
      }
      if (payload.extras) {
        saveExtras(payload.extras);
        setExtras(payload.extras);
      }
      if (payload.toolkit) {
        saveToolkit(payload.toolkit);
        setToolkit(payload.toolkit);
      }
      void syncImmediately(payload.state, nextMem);
      setAnnouncement('Backup imported.');
    },
    [memorizedMap, syncImmediately]
  );

  const handleMarkSkill = useCallback(
    (lessonId: number, ok: boolean, questionNumber: number | null = null) => {
      persist((prev) => {
        const current = readSkillStats(prev.stats, lessonId);
        const nextMistakes = ok
          ? prev.mistakes || []
          : recordMistake(prev.mistakes, lessonId, questionNumber);

        return {
          ...prev,
          stats: {
            ...prev.stats,
            [lessonId]: {
              try: current.try + 1,
              right: current.right + (ok ? 1 : 0),
              latest: ok,
              run: ok ? (current.run || 0) + 1 : 0,
            },
          },
          mistakes: nextMistakes,
        };
      });
      persistToolkit((prev) => recordDailyPractice(prev, 1));
    },
    [persist, persistToolkit]
  );

  const handleResolveMistake = useCallback(
    (lessonId: number, questionNumber: number | null) => {
      persist((prev) => ({
        ...prev,
        mistakes: resolveMistake(prev.mistakes, lessonId, questionNumber),
      }));
    },
    [persist]
  );

  const handleSaveDiagnostic = useCallback(
    (results: DiagnosticResult[]) => {
      persist((prev) => {
        let nextMistakes = prev.mistakes || [];
        for (const r of results) {
          if (!r.ok && !r.skipped) {
            nextMistakes = recordMistake(nextMistakes, r.id, null);
          }
        }
        return {
          ...prev,
          diagnostic: {
            results,
            time: new Date().toISOString(),
          },
          mistakes: nextMistakes,
        };
      });
    },
    [persist]
  );

  const handleUpdateAttempt = useCallback(
    (key: string, attempt: ActiveAttempt) => {
      persist((prev) => ({
        ...prev,
        attempts: {
          ...prev.attempts,
          [key]: attempt,
        },
      }));
    },
    [persist]
  );

  const handleCompleteStudy = useCallback(
    (key: string, record: CourseRecord) => {
      persist((prev) => {
        const nextAttempts = { ...prev.attempts };
        delete nextAttempts[key];
        return {
          ...prev,
          course: {
            ...prev.course,
            [key]: record,
          },
          attempts: nextAttempts,
        };
      });
    },
    [persist]
  );

  const handleResetProgress = useCallback(() => {
    const fresh = createInitialState();
    const freshExtras = createInitialExtras();
    const freshToolkit = createInitialToolkit();
    saveState(fresh);
    saveExtras(freshExtras);
    saveToolkit(freshToolkit);
    saveMemorizedMap({});
    setState(fresh);
    setExtras(freshExtras);
    setToolkit(freshToolkit);
    setMemorizedMap({});
    void syncImmediately(fresh, {});
    setAnnouncement('Progress cleared.');
  }, [syncImmediately]);

  const renderScreen = () => {
    switch (route.screen) {
      case 'learn':
        return (
          <LessonsView
            key={`${route.trackId ?? 'all'}-${profile?.gradeLevel || 'none'}`}
            initialTrackId={route.trackId}
            initialGradeId={profile?.gradeLevel}
            state={state}
            extras={extras}
          />
        );
      case 'formulas':
        return (
          <FormulasView
            key={`${route.trackId ?? 'all'}-${route.mode ?? 'sheet'}`}
            initialTrackId={route.trackId}
            initialMode={route.mode ?? 'sheet'}
            memorizedMap={memorizedMap}
            onChangeMemorized={handleChangeMemorized}
          />
        );
      case 'units':
        return <UnitsView state={state} />;
      case 'check':
        return <CheckupView state={state} onSaveDiagnostic={handleSaveDiagnostic} />;
      case 'mistakes':
        return (
          <MistakesReviewView
            state={state}
            onResolveMistake={handleResolveMistake}
            onRecordPracticeAttempt={handleMarkSkill}
          />
        );
      case 'warmup':
        return (
          <DailyWarmupView
            state={state}
            extras={extras}
            onMarkSkill={handleMarkSkill}
            onCompleteWarmup={handleCompleteWarmup}
            onUpdateLearnerName={handleUpdateLearnerName}
          />
        );
      case 'sprint':
        return (
          <PracticeSprintView
            state={state}
            extras={extras}
            onMarkSkill={handleMarkSkill}
            onCompleteSprint={handleCompleteSprint}
            onUpdateLearnerName={handleUpdateLearnerName}
          />
        );
      case 'certificates':
        return (
          <CertificatesView
            state={state}
            extras={extras}
            onUpdateLearnerName={handleUpdateLearnerName}
          />
        );
      case 'tables':
        return (
          <TimesTablesView
            toolkit={toolkit}
            onRecordTableQuiz={handleRecordTableQuiz}
            onRecordPractice={handleRecordDailyPractice}
          />
        );
      case 'visuals':
        return <VisualLabView />;
      case 'converter':
        return <UnitConverterView />;
      case 'worksheets':
        return <WorksheetsView />;
      case 'focus':
        return (
          <FocusTimerView
            toolkit={toolkit}
            onCompleteSession={handleCompleteFocusSession}
          />
        );
      case 'creator':
        if (isCreator) {
          return (
            <CreatorInsightsView
              socialLinks={socialLinks}
              savingSocials={savingSocials}
              onSaveSocialLinks={saveSocialLinks}
            />
          );
        }
        return (
          <HomeView
            state={state}
            extras={extras}
            toolkit={toolkit}
            socialLinks={socialLinks}
            isCreator={isCreator}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenCoach={() => setCoachOpen(true)}
          />
        );
      case 'progress':
        return (
          <ProgressView
            state={state}
            extras={extras}
            toolkit={toolkit}
            memorizedMap={memorizedMap}
            onResetProgress={handleResetProgress}
            onUpdateWeeklyGoal={handleUpdateWeeklyGoal}
            onImportBackup={handleImportBackup}
            syncStatus={syncStatus}
            gradeLevel={profile?.gradeLevel}
            age={profile?.age}
            onOpenGradeModal={user ? () => setGradeModalOpen(true) : undefined}
          />
        );
      case 'lesson':
        if (LESSONS[route.id]) {
          return (
            <LessonView
              lessonId={route.id}
              state={state}
              isBookmarked={extras.bookmarks.includes(route.id)}
              savedNote={extras.notes[route.id] || ''}
              onToggleBookmark={() => handleToggleBookmark(route.id)}
              onSaveNote={(note) => handleSaveSkillNote(route.id, note)}
              onOpenCoach={() => setCoachOpen(true)}
              onMarkSkill={handleMarkSkill}
            />
          );
        }
        return (
          <HomeView
            state={state}
            extras={extras}
            toolkit={toolkit}
            socialLinks={socialLinks}
            isCreator={isCreator}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenCoach={() => setCoachOpen(true)}
          />
        );
      case 'study': {
        const valid =
          route.mode === 'unit' ? Boolean(MATH_UNITS[route.id]) : Boolean(LESSONS[route.id]);
        if (valid) {
          return (
            <StudyModeView
              mode={route.mode}
              id={route.id}
              state={state}
              onUpdateAttempt={handleUpdateAttempt}
              onCompleteStudy={handleCompleteStudy}
              onMarkSkill={handleMarkSkill}
            />
          );
        }
        return (
          <HomeView
            state={state}
            extras={extras}
            toolkit={toolkit}
            socialLinks={socialLinks}
            isCreator={isCreator}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenCoach={() => setCoachOpen(true)}
          />
        );
      }
      case 'home':
      default:
        return (
          <HomeView
            state={state}
            extras={extras}
            toolkit={toolkit}
            socialLinks={socialLinks}
            isCreator={isCreator}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenCoach={() => setCoachOpen(true)}
          />
        );
    }
  };

  return (
    <>
      <AppShell
        route={route}
        announcement={announcement}
        syncStatus={syncStatus}
        gradeLevel={profile?.gradeLevel}
        onOpenGradeModal={user ? () => setGradeModalOpen(true) : undefined}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCoach={() => setCoachOpen(true)}
      >
        {renderScreen()}
      </AppShell>

      <QuickSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      <MathCoachDrawer
        open={coachOpen}
        onOpenChange={setCoachOpen}
        route={route}
        gradeLevel={profile?.gradeLevel}
      />

      <GradeOnboardingModal
        open={Boolean(user && gradeModalOpen)}
        initialGrade={profile?.gradeLevel || ''}
        initialAge={profile?.age ?? null}
        onSave={updateAccountProfile}
        onClose={() => {
          setGradeModalOpen(false);
          dismissOnboarding();
        }}
      />
    </>
  );
}
