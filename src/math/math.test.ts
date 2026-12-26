import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateMathExpression } from './calculator';
import {
  COURSE_ORDERED_LESSONS,
  DIAGNOSTIC_ORDER,
  getUnitLessons,
  LESSONS,
  MATH_UNITS,
  TRACKS,
} from './curriculum';
import { POPULAR_FORMULAS } from './formulas';
import { buildCoachContext, getCoachStarterPrompts } from './coachContext';
import {
  buildCoachInputPrompt,
  buildCoachSystemPrompt,
  COACH_MAX_MESSAGE_LENGTH,
  parseAudioMimeType,
  sanitizeCoachHistory,
  stripMarkdownForSpeech,
  validateCoachRequest,
} from './coachValidation';
import { getLessonGuide } from './lessonGuides';
import { computeDeckProgress, filterDeckFormulas } from './memorize';
import {
  CREATOR_EMAIL,
  getAgeGroupLabel,
  getGradeLevelOption,
  GRADE_LEVELS,
  isCreatorAccount,
} from './gradeLevels';
import { mergeMistakes, recordMistake, resolveMistake } from './mistakes';
import { getCertificates, buildCertificateCode } from './certificates';
import {
  calculateStreakDays,
  countOrganizedSkills,
  createInitialExtras,
  formatDuration,
  recordSprintCompletion,
  recordWarmupCompletion,
  setSkillNote,
  toggleBookmark,
} from './extras';
import {
  DEFAULT_CREATOR_SOCIAL_LINKS,
  DEFAULT_INSTAGRAM_EFFECTIVE_AT_MS,
  formatSocialHandleLabel,
  getActiveSocialItems,
  normalizeSocialInput,
  resolveCreatorSocialLinks,
  sanitizeSocialLinksPayload,
} from './socialLinks';
import { convertUnitValue } from './converter';
import { searchApp } from './search';
import {
  buildFullBackup,
  createInitialToolkit,
  formatTimerSeconds,
  getWeeklyProgress,
  parseFullBackup,
  recordDailyPractice,
  recordFocusSession,
  recordTableQuiz,
  setWeeklyGoal,
} from './toolkit';
import { bankQuestion, makeUnitQuestions, packQuestions } from './questionBank';
import { createInitialState, parseHashRoute } from './storage';
import {
  mergeMemorizedMaps,
  mergeProgressState,
  sanitizeAge,
  sanitizeLearnerProgressPayload,
  sanitizeUserProfilePayload,
} from './syncMerge';
import {
  checkQuestionAnswer,
  frac,
  gcd,
  isAnswerCorrect,
  isLessonCompleted,
  LESSON_MASTERY_TARGET,
  nextRecommendedSkill,
  parseNumeric,
} from './utils';

test('curriculum metadata matches 10 tracks (5 lessons each), 10 units, 50 lessons, and 15 diagnostic skills', () => {
  assert.equal(TRACKS.length, 10);
  assert.equal(MATH_UNITS.length, 10);
  assert.equal(LESSONS.length, 50);
  assert.equal(DIAGNOSTIC_ORDER.length, 15);
  for (const id of DIAGNOSTIC_ORDER) {
    assert.ok(LESSONS[id], `Diagnostic lesson ${id} must exist`);
  }
  for (const track of TRACKS) {
    const count = LESSONS.filter((l) => l.trackId === track.id).length;
    assert.equal(count, 5, `Track ${track.name} should have 5 lessons`);
  }
});

test('every category has at least 3 popular formulas linked to valid lessons and working calculators', () => {
  for (const track of TRACKS) {
    const trackFormulas = POPULAR_FORMULAS.filter((f) => f.trackId === track.id);
    assert.ok(
      trackFormulas.length >= 3,
      `Track ${track.name} must have at least 3 popular formulas`
    );
    for (const formula of trackFormulas) {
      assert.ok(LESSONS[formula.lessonId], `Formula ${formula.id} links to valid lesson`);
      if (formula.calculator) {
        const defaults = Object.fromEntries(
          formula.calculator.fields.map((field) => [field.key, field.defaultValue])
        );
        const calc = formula.calculator.compute(defaults);
        assert.ok(calc.result.length > 0);
        assert.ok(calc.steps.length >= 1);
      }
    }
  }
});

test('parseNumeric handles integers, decimals, unicode minus, currency, commas, and fractions', () => {
  assert.equal(parseNumeric('42'), 42);
  assert.equal(parseNumeric(' 1,250 '), 1250);
  assert.equal(parseNumeric('$48.50'), 48.5);
  assert.equal(parseNumeric('−7'), -7);
  assert.equal(parseNumeric('–3/4'), -0.75);
  assert.equal(parseNumeric('3/4'), 0.75);
  assert.equal(parseNumeric('1/0'), null);
  assert.equal(parseNumeric('abc'), null);
  assert.equal(parseNumeric(''), null);
});

test('gcd and frac simplify fractions cleanly', () => {
  assert.equal(gcd(12, 18), 6);
  assert.equal(frac(12, 18), '2/3');
  assert.equal(frac(10, 5), '2');
});

test('checkQuestionAnswer enforces simplified fraction on lesson 4 form 0', () => {
  const prob = bankQuestion(4, 0);
  const parts = prob.answer.split('/');
  const unsimplified = `${Number(parts[0]) * 2}/${Number(parts[1]) * 2}`;
  assert.equal(isAnswerCorrect(unsimplified, prob.answer), true);
  assert.equal(
    checkQuestionAnswer(unsimplified, prob.answer, { lessonId: 4, questionNumber: 0 }),
    false
  );
  assert.equal(
    checkQuestionAnswer(prob.answer, prob.answer, { lessonId: 4, questionNumber: 0 }),
    true
  );
});

test('all 50 lesson example generators produce valid problems accepted by checkQuestionAnswer', () => {
  for (const lesson of LESSONS) {
    for (let i = 0; i < 5; i++) {
      const prob = lesson.generateExample();
      assert.ok(prob.prompt.length > 5, `Lesson ${lesson.id} prompt non-empty`);
      assert.ok(prob.steps.length >= 1, `Lesson ${lesson.id} steps non-empty`);
      assert.equal(
        checkQuestionAnswer(prob.answer, prob.answer, { lessonId: lesson.id }),
        true,
        `Lesson ${lesson.id} answer ${prob.answer} validates`
      );
    }
  }
});

test('all 50 bankQuestion skills x 60 parameter sets validate and packQuestions avoids exclusions', () => {
  for (let id = 0; id < LESSONS.length; id++) {
    for (let n = 0; n < 60; n++) {
      const prob = bankQuestion(id, n);
      assert.ok(prob.prompt.length > 5);
      assert.ok(prob.steps.length >= 1);
      assert.equal(
        checkQuestionAnswer(prob.answer, prob.answer, { lessonId: id, questionNumber: n }),
        true,
        `Bank question (${id}, ${n}) answer ${prob.answer} validates`
      );
    }

    const firstSet = packQuestions(id, 20);
    assert.equal(firstSet.length, 20);
    const exclude = firstSet.map((ref) => ref.n);
    const secondSet = packQuestions(id, 10, exclude);
    assert.equal(secondSet.length, 10);
    for (const ref of secondSet) {
      assert.equal(exclude.includes(ref.n), false);
    }
  }
});

test('makeUnitQuestions returns 20 questions spanning all 5 lessons of each aligned unit course', () => {
  assert.equal(COURSE_ORDERED_LESSONS.length, 50);
  for (let unit = 0; unit < MATH_UNITS.length; unit++) {
    const unitLessons = getUnitLessons(unit);
    assert.equal(unitLessons.length, 5);
    for (const l of unitLessons) {
      assert.equal(l.trackId, unit);
    }

    const qs = makeUnitQuestions(unit);
    assert.equal(qs.length, 20);
    const lessonCounts = new Map<number, number>();
    for (const ref of qs) {
      assert.equal(LESSONS[ref.id].trackId, unit);
      lessonCounts.set(ref.id, (lessonCounts.get(ref.id) || 0) + 1);
    }
    for (const l of unitLessons) {
      assert.equal(lessonCounts.get(l.id), 4);
    }
  }
});

test('isLessonCompleted marks a lesson done after LESSON_MASTERY_TARGET right answers or passing lesson test', () => {
  const state = createInitialState();
  assert.equal(isLessonCompleted(state, 10), false);

  state.stats[10] = { right: LESSON_MASTERY_TARGET - 1, try: LESSON_MASTERY_TARGET - 1, latest: true, run: 4 };
  assert.equal(isLessonCompleted(state, 10), false);

  state.stats[10] = { right: LESSON_MASTERY_TARGET, try: LESSON_MASTERY_TARGET + 1, latest: true, run: 2 };
  assert.equal(isLessonCompleted(state, 10), true);

  state.course['test-37'] = { score: 8, best: 8, questions: [] };
  assert.equal(isLessonCompleted(state, 37), true);
});

test('nextRecommendedSkill prioritizes diagnostic gaps until run >= 3, then latest false', () => {
  const state = createInitialState();
  assert.equal(nextRecommendedSkill(state, LESSONS.length), null);

  state.diagnostic = {
    time: '2026-01-01T00:00:00.000Z',
    results: [
      { id: 0, ok: true, skipped: false },
      { id: 5, ok: false, skipped: false },
      { id: 9, ok: false, skipped: true },
    ],
  };
  assert.equal(nextRecommendedSkill(state, LESSONS.length), 5);

  state.stats[5] = { right: 3, try: 3, latest: true, run: 3 };
  assert.equal(nextRecommendedSkill(state, LESSONS.length), 9);

  state.stats[9] = { right: 3, try: 3, latest: true, run: 3 };
  state.stats[14] = { right: 0, try: 1, latest: false, run: 0 };
  assert.equal(nextRecommendedSkill(state, LESSONS.length), 14);
});

test('parseHashRoute parses all routes including learn-track, formulas-track, and memorize-track', () => {
  assert.deepEqual(parseHashRoute(''), { screen: 'home' });
  assert.deepEqual(parseHashRoute('#learn'), { screen: 'learn' });
  assert.deepEqual(parseHashRoute('#learn-5'), { screen: 'learn', trackId: 5 });
  assert.deepEqual(parseHashRoute('#formulas'), { screen: 'formulas', mode: 'sheet' });
  assert.deepEqual(parseHashRoute('#formulas-4'), { screen: 'formulas', trackId: 4, mode: 'sheet' });
  assert.deepEqual(parseHashRoute('#memorize'), { screen: 'formulas', mode: 'memorize' });
  assert.deepEqual(parseHashRoute('#memorize-5'), {
    screen: 'formulas',
    trackId: 5,
    mode: 'memorize',
  });
  assert.deepEqual(parseHashRoute('#units'), { screen: 'units' });
  assert.deepEqual(parseHashRoute('#check'), { screen: 'check' });
  assert.deepEqual(parseHashRoute('#progress'), { screen: 'progress' });
  assert.deepEqual(parseHashRoute('#mistakes'), { screen: 'mistakes' });
  assert.deepEqual(parseHashRoute('#creator'), { screen: 'creator' });
  assert.deepEqual(parseHashRoute('#lesson-49'), { screen: 'lesson', id: 49 });
  assert.deepEqual(parseHashRoute('#practice-4'), { screen: 'study', mode: 'practice', id: 4 });
  assert.deepEqual(parseHashRoute('#test-4'), { screen: 'study', mode: 'test', id: 4 });
  assert.deepEqual(parseHashRoute('#unit-9'), { screen: 'study', mode: 'unit', id: 9 });
  assert.deepEqual(parseHashRoute('#unknown-path'), { screen: 'home' });
});

test('formula calculators handle edge-case inputs safely without NaN or throwing', () => {
  for (const formula of POPULAR_FORMULAS) {
    if (!formula.calculator) continue;
    const zeros = Object.fromEntries(formula.calculator.fields.map((f) => [f.key, 0]));
    const resZero = formula.calculator.compute(zeros);
    assert.ok(resZero.result.length > 0 && !resZero.result.includes('NaN'));

    const negatives = Object.fromEntries(formula.calculator.fields.map((f) => [f.key, -3]));
    const resNeg = formula.calculator.compute(negatives);
    assert.ok(resNeg.result.length > 0 && !resNeg.result.includes('NaN'));
  }
});

test('evaluateMathExpression evaluates arithmetic, powers, implicit multiplication, trig, logs, and errors safely', () => {
  assert.deepEqual(evaluateMathExpression('6 × 7 + 8'), { ok: true, value: 50, formatted: '50' });
  assert.deepEqual(evaluateMathExpression('2^3^2'), { ok: true, value: 512, formatted: '512' });
  assert.deepEqual(evaluateMathExpression('2(3 + 4)'), { ok: true, value: 14, formatted: '14' });
  assert.deepEqual(evaluateMathExpression('√(144) + √25'), { ok: true, value: 17, formatted: '17' });
  assert.deepEqual(evaluateMathExpression('-5^2 + 30'), { ok: true, value: 55, formatted: '55' });
  assert.deepEqual(evaluateMathExpression('50% * 80'), { ok: true, value: 40, formatted: '40' });
  assert.deepEqual(evaluateMathExpression('log(1000)'), { ok: true, value: 3, formatted: '3' });
  assert.deepEqual(evaluateMathExpression('ln(e)'), { ok: true, value: 1, formatted: '1' });
  assert.equal(evaluateMathExpression('sin(30)', 'deg').ok, true);
  if (true) {
    const s = evaluateMathExpression('sin(30)', 'deg');
    assert.equal(s.ok && s.formatted, '0.5');
    const c = evaluateMathExpression('cos(pi)', 'rad');
    assert.equal(c.ok && c.formatted, '-1');
    const twoPi = evaluateMathExpression('2pi');
    assert.equal(twoPi.ok && Math.abs(twoPi.value - 2 * Math.PI) < 1e-12, true);
  }

  assert.equal(evaluateMathExpression('5 / 0').ok, false);
  assert.equal(evaluateMathExpression('sqrt(-9)').ok, false);
  assert.equal(evaluateMathExpression('log(0)').ok, false);
  assert.equal(evaluateMathExpression('(2 + 3').ok, false);
  assert.equal(evaluateMathExpression('').ok, false);
});

test('memorize deck helpers compute known/remaining counts and filter cards cleanly', () => {
  const sample = POPULAR_FORMULAS.slice(0, 4);
  const map = { [sample[0].id]: true, [sample[2].id]: true };
  assert.deepEqual(computeDeckProgress(sample, map), {
    knownCount: 2,
    remainingCount: 2,
    totalCount: 4,
  });
  assert.equal(filterDeckFormulas(sample, map, 'all').length, 4);
  const reviewOnly = filterDeckFormulas(sample, map, 'review');
  assert.deepEqual(
    reviewOnly.map((f) => f.id),
    [sample[1].id, sample[3].id]
  );
});

test('mergeProgressState combines non-overlapping stats, keeps best scores, and unions memorized formulas', () => {
  const local = createInitialState();
  local.stats[10] = { right: 5, try: 6, latest: true, run: 3 };
  local.stats[4] = { right: 2, try: 4, latest: false, run: 0 };
  local.course['test-10'] = { score: 8, best: 8, questions: [] };
  local.diagnostic = {
    time: '2026-02-01T10:00:00.000Z',
    results: [{ id: 10, ok: true, skipped: false }],
  };
  local.attempts['lesson-10'] = {
    questions: [{ id: 10, n: 0 }],
    answers: [{ ok: true, value: '3' }],
  };

  const remote = createInitialState();
  remote.stats[4] = { right: 4, try: 5, latest: true, run: 2 };
  remote.stats[37] = { right: 6, try: 6, latest: true, run: 4 };
  remote.course['test-10'] = { score: 9, best: 9, questions: [] };
  remote.course['unit-2'] = { score: 17, best: 17, questions: [] };
  remote.diagnostic = {
    time: '2026-01-15T08:00:00.000Z',
    results: [{ id: 10, ok: false, skipped: false }],
  };

  const merged = mergeProgressState(local, remote);
  assert.deepEqual(merged.stats[10], { right: 5, try: 6, latest: true, run: 3 });
  assert.deepEqual(merged.stats[4], { right: 4, try: 5, latest: true, run: 2 });
  assert.deepEqual(merged.stats[37], { right: 6, try: 6, latest: true, run: 4 });
  assert.equal(merged.course['test-10'].best, 9);
  assert.equal(merged.course['unit-2'].best, 17);
  assert.equal(merged.diagnostic?.time, '2026-02-01T10:00:00.000Z');
  assert.equal(merged.attempts['lesson-10'].answers.length, 1);

  const memorized = mergeMemorizedMaps({ 'f-ratio': true }, { 'f-slope': true, 'f-bad': false });
  assert.deepEqual(memorized, { 'f-ratio': true, 'f-slope': true });
});

test('payload sanitizers enforce blueprint string lengths and map bounds', () => {
  const profile = sanitizeUserProfilePayload({
    uid: 'u'.repeat(200),
    displayName: 'N'.repeat(150),
    photoURL: 'https://example.com/' + 'a'.repeat(600),
  });
  assert.equal(profile.uid.length, 128);
  assert.equal(profile.displayName.length, 100);
  assert.equal(profile.photoURL.length, 500);

  const state = createInitialState();
  for (let i = 0; i < 120; i++) {
    state.stats[i] = { right: 1, try: 1, latest: true, run: 1 };
  }
  const bigDiagnosticResults = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    ok: true,
    skipped: false,
  }));
  state.diagnostic = {
    time: 't'.repeat(80),
    results: bigDiagnosticResults,
  };

  const bigMemorized: Record<string, boolean> = {};
  for (let i = 0; i < 120; i++) {
    bigMemorized[`formula-${i}`] = true;
  }

  const progress = sanitizeLearnerProgressPayload('user-123', state, bigMemorized);
  assert.equal(progress.ownerId, 'user-123');
  assert.equal(Object.keys(progress.stats).length, 100);
  assert.equal(progress.diagnostic?.time.length, 64);
  assert.equal(progress.diagnostic?.results.length, 20);
  assert.equal(Object.keys(progress.memorized).length, 100);
  assert.deepEqual(progress.mistakes, []);
});

test('gradeLevels, age sanitization, creator guard, and Fix My Mistakes helpers work cleanly', () => {
  assert.equal(GRADE_LEVELS.length, 6);
  assert.deepEqual(getGradeLevelOption('9-10')?.trackIds, [3, 4]);
  assert.equal(getGradeLevelOption('unknown'), null);
  assert.equal(getAgeGroupLabel(12), '10–13');
  assert.equal(getAgeGroupLabel(null), 'Not shared');

  assert.equal(sanitizeAge(14), 14);
  assert.equal(sanitizeAge(4), null);
  assert.equal(sanitizeAge(121), null);
  assert.equal(sanitizeAge('14'), null);

  assert.equal(isCreatorAccount({ email: CREATOR_EMAIL, emailVerified: true }), true);
  assert.equal(isCreatorAccount({ email: CREATOR_EMAIL, emailVerified: false }), false);
  assert.equal(isCreatorAccount({ email: 'student@example.com', emailVerified: true }), false);

  let queue = recordMistake([], 10, 4, '2026-03-01T10:00:00.000Z');
  queue = recordMistake(queue, 22, 1, '2026-03-01T11:00:00.000Z');
  queue = recordMistake(queue, 10, 4, '2026-03-01T12:00:00.000Z');
  assert.equal(queue.length, 2);
  assert.equal(queue[0].lessonId, 10);

  const mergedQueue = mergeMistakes(queue, [
    { lessonId: 3, questionNumber: null, missedAt: '2026-03-01T09:00:00.000Z' },
  ]);
  assert.equal(mergedQueue.length, 3);

  const resolved = resolveMistake(mergedQueue, 10, 4);
  assert.equal(resolved.length, 2);
  assert.equal(resolved.some((m) => m.lessonId === 10 && m.questionNumber === 4), false);

  const prof = sanitizeUserProfilePayload({
    uid: 'u1',
    displayName: 'Pat',
    photoURL: '',
    gradeLevel: '6-8',
    age: 13,
  });
  assert.equal(prof.gradeLevel, '6-8');
  assert.equal(prof.age, 13);
});

test('socialLinks helpers normalize handles, allow https URLs, and reject unsafe schemes', () => {
  assert.equal(
    normalizeSocialInput('instagram', '@patrickscallon'),
    'https://www.instagram.com/patrickscallon'
  );
  assert.equal(
    normalizeSocialInput('instagram', 'instagram.com/patrick.scallon'),
    'https://instagram.com/patrick.scallon'
  );
  assert.equal(
    normalizeSocialInput('tiktok', 'https://www.tiktok.com/@pat'),
    'https://www.tiktok.com/@pat'
  );
  assert.equal(normalizeSocialInput('instagram', 'javascript:alert(1)'), '');
  assert.equal(normalizeSocialInput('website', 'data:text/html,<script>'), '');
  assert.equal(normalizeSocialInput('website', 'not-a-domain'), '');
  assert.equal(
    normalizeSocialInput('website', 'patrickscallon.com'),
    'https://patrickscallon.com'
  );

  const sanitized = sanitizeSocialLinksPayload({
    instagram: '@patrickscallon',
    youtube: '@mathwithpat',
    x: 'javascript:evil()',
  });
  assert.equal(sanitized.instagram, 'https://www.instagram.com/patrickscallon');
  assert.equal(sanitized.youtube, 'https://www.youtube.com/@mathwithpat');
  assert.equal(sanitized.x, '');
  assert.equal(
    formatSocialHandleLabel('instagram', sanitized.instagram),
    '@patrickscallon'
  );
  const items = getActiveSocialItems(sanitized);
  assert.equal(items.length, 2);
  assert.equal(items[0].id, 'instagram');
  assert.equal(items[1].id, 'youtube');

  assert.equal(
    DEFAULT_CREATOR_SOCIAL_LINKS.instagram,
    'https://www.instagram.com/patrickwscallon/'
  );
  assert.equal(
    formatSocialHandleLabel('instagram', DEFAULT_CREATOR_SOCIAL_LINKS.instagram),
    '@patrickwscallon'
  );

  // Older Firestore record should supersede Instagram while keeping other links
  const preCutoff = resolveCreatorSocialLinks(
    {
      instagram: 'https://www.instagram.com/oldhandle/',
      linkedin: 'https://www.linkedin.com/in/patrick-scallon-303199440/',
    },
    DEFAULT_INSTAGRAM_EFFECTIVE_AT_MS - 1000
  );
  assert.equal(preCutoff.instagram, 'https://www.instagram.com/patrickwscallon/');
  assert.equal(preCutoff.linkedin, 'https://www.linkedin.com/in/patrick-scallon-303199440/');

  // Newer Firestore save from Creator Insights should take precedence
  const postCutoff = resolveCreatorSocialLinks(
    {
      instagram: 'https://www.instagram.com/futurehandle/',
      linkedin: 'https://www.linkedin.com/in/patrick-scallon-303199440/',
    },
    DEFAULT_INSTAGRAM_EFFECTIVE_AT_MS + 1000
  );
  assert.equal(postCutoff.instagram, 'https://www.instagram.com/futurehandle/');
});

test('extras helpers, new routes, and Certificate of Completion unlock logic work cleanly', () => {
  assert.deepEqual(parseHashRoute('#warmup'), { screen: 'warmup' });
  assert.deepEqual(parseHashRoute('#sprint'), { screen: 'sprint' });
  assert.deepEqual(parseHashRoute('#certificates'), { screen: 'certificates' });

  assert.equal(formatDuration(125), '2:05');

  const today = new Date('2026-12-25T12:00:00');
  assert.equal(calculateStreakDays(['2026-12-23', '2026-12-24', '2026-12-25'], today), 3);
  assert.equal(calculateStreakDays(['2026-12-23', '2026-12-24'], today), 2);
  assert.equal(calculateStreakDays(['2026-12-20'], today), 0);

  let extras = createInitialExtras();
  const state = createInitialState();
  assert.equal(
    getCertificates(state, extras).filter((c) => c.unlocked).length,
    0
  );

  extras.warmup = recordWarmupCompletion(extras.warmup, 4, today);
  extras.sprints = recordSprintCompletion(extras.sprints, {
    completedAt: today.toISOString(),
    trackId: 'all',
    correct: 8,
    total: 10,
    seconds: 95,
  });
  extras.bookmarks = toggleBookmark(extras.bookmarks, 0);
  extras.bookmarks = toggleBookmark(extras.bookmarks, 1);
  extras.notes = setSkillNote(extras.notes, 2, 'Remember order of operations!');
  assert.equal(countOrganizedSkills(extras), 3);

  state.diagnostic = {
    time: today.toISOString(),
    results: [{ id: 0, ok: true, skipped: false }],
  };
  state.course['unit-0'] = { score: 17, best: 17, questions: [] };

  const certs = getCertificates(state, extras);
  assert.equal(certs.find((c) => c.id === 'warmup')?.unlocked, true);
  assert.equal(certs.find((c) => c.id === 'sprint')?.unlocked, true);
  assert.equal(certs.find((c) => c.id === 'organizer')?.unlocked, true);
  assert.equal(certs.find((c) => c.id === 'checkup')?.unlocked, true);
  assert.equal(certs.find((c) => c.id === 'unit-1')?.unlocked, true);
  assert.equal(certs.find((c) => c.id === 'graduate')?.unlocked, false);

  assert.equal(buildCertificateCode('unit-1', today.toISOString()), 'MC-UNIT1-20261225');
});

test('toolkit goals, backup round-trip, unit converter, search index, and new tool routes work cleanly', () => {
  // 5 new hash routes
  assert.deepEqual(parseHashRoute('#tables'), { screen: 'tables' });
  assert.deepEqual(parseHashRoute('#visuals'), { screen: 'visuals' });
  assert.deepEqual(parseHashRoute('#converter'), { screen: 'converter' });
  assert.deepEqual(parseHashRoute('#worksheets'), { screen: 'worksheets' });
  assert.deepEqual(parseHashRoute('#focus'), { screen: 'focus' });

  // Unit converter accuracy (length, temperature, weight, time, data)
  const feetToCm = convertUnitValue('length', 'ft', 'cm', 2);
  assert.ok(feetToCm && Math.abs(feetToCm.value - 60.96) < 0.001);
  const cToF = convertUnitValue('temperature', 'C', 'F', 100);
  assert.ok(cToF && Math.abs(cToF.value - 212) < 0.001);
  const fToK = convertUnitValue('temperature', 'F', 'K', 32);
  assert.ok(fToK && Math.abs(fToK.value - 273.15) < 0.001);
  const kgToG = convertUnitValue('weight', 'kg', 'g', 1.5);
  assert.ok(kgToG && kgToG.value === 1500);
  const mbToKb = convertUnitValue('data', 'MB', 'KB', 2);
  assert.ok(mbToKb && mbToKb.value === 2048);

  // Instant search across lessons, formulas, units, and tools
  assert.ok(searchApp('quadratic').some((r) => r.kind === 'lesson' || r.kind === 'formula'));
  assert.ok(searchApp('converter').some((r) => r.href === '#converter'));
  assert.ok(searchApp('unit 5').some((r) => r.href === '#unit-4'));
  assert.equal(searchApp('zzzznotarealmathword').length, 0);

  // Toolkit weekly goal, daily practice, focus session, and table mastery
  const today = new Date('2026-12-25T12:00:00');
  let tk = createInitialToolkit();
  tk = setWeeklyGoal(tk, 10);
  tk = recordDailyPractice(tk, 4, today);
  tk = recordDailyPractice(tk, 3, new Date('2026-12-24T12:00:00'));
  tk = recordFocusSession(tk, 15, today);
  tk = recordTableQuiz(tk, 7, 9, 10);
  const weekly = getWeeklyProgress(tk, today);
  assert.equal(weekly.completed, 7);
  assert.equal(weekly.goal, 10);
  assert.equal(weekly.pct, 70);
  assert.equal(weekly.totalFocusMinutes, 15);
  assert.equal(tk.tableMastery[7].bestCorrect, 9);
  assert.equal(formatTimerSeconds(125), '02:05');

  // Full backup round-trip + invalid backup rejection
  const backup = buildFullBackup(createInitialState(), createInitialExtras(), { q: true }, tk);
  const restored = parseFullBackup(JSON.stringify(backup));
  assert.equal(restored.ok, true);
  if (restored.ok) {
    assert.equal(restored.toolkit?.weeklyGoal, 10);
    assert.equal(restored.memorized?.q, true);
  }
  const bad = parseFullBackup('{"hello":"world"}');
  assert.equal(bad.ok, false);
});

test('all 50 lessons across all 10 courses include a complete start-to-finish lesson guide', () => {
  assert.equal(LESSONS.length, 50);
  for (const lesson of LESSONS) {
    const guide = getLessonGuide(lesson.id);
    assert.ok(guide, `Missing guide for lesson ${lesson.id} (${lesson.title})`);
    assert.ok(guide.overview.length >= 60, `Overview too short for lesson ${lesson.id}`);
    assert.ok(guide.vocabulary.length >= 2, `Need at least 2 terms for lesson ${lesson.id}`);
    assert.ok(guide.steps.length >= 3, `Need at least 3 steps for lesson ${lesson.id}`);
    assert.ok(guide.walkthrough.problem.length > 0, `Missing walkthrough problem for lesson ${lesson.id}`);
    assert.ok(guide.walkthrough.steps.length >= 2, `Need >=2 walkthrough steps for lesson ${lesson.id}`);
    assert.ok(guide.walkthrough.answer.length > 0, `Missing walkthrough answer for lesson ${lesson.id}`);
    assert.ok(guide.commonMistakes.length >= 1, `Missing common mistake for lesson ${lesson.id}`);
    assert.ok(guide.realWorld.length >= 20, `Missing real-world example for lesson ${lesson.id}`);
  }
});

test('math coach context builds tailored lesson info and starter prompts', () => {
  const ctx = buildCoachContext({ screen: 'lesson', id: 0 }, '3-5');
  assert.equal(ctx.screenLabel, 'Lesson');
  assert.equal(ctx.lessonId, 0);
  assert.ok(ctx.lessonTitle && ctx.lessonTitle.length > 0);
  assert.ok(ctx.trackName && ctx.trackName.length > 0);
  assert.ok(ctx.gradeLabel && ctx.gradeLabel.includes('3–5'));

  const starters = getCoachStarterPrompts(ctx);
  assert.equal(starters.length, 4);
  assert.ok(starters[0].includes(ctx.lessonTitle!));

  const homeCtx = buildCoachContext({ screen: 'home' }, null);
  assert.equal(homeCtx.screenLabel, 'Home');
  assert.equal(getCoachStarterPrompts(homeCtx).length, 4);
});

test('math coach validation enforces limits, roles, and clean prompts', () => {
  assert.equal(validateCoachRequest(null).ok, false);
  assert.equal(validateCoachRequest({ message: '   ' }).ok, false);
  assert.equal(validateCoachRequest({ message: 'a'.repeat(COACH_MAX_MESSAGE_LENGTH + 1) }).ok, false);

  const valid = validateCoachRequest({
    message: '  How do I add 1/2 + 1/4?  ',
    history: [
      { role: 'user', text: 'Hi coach' },
      { role: 'invalid', text: 'should be dropped' },
      { role: 'model', text: 'Hello! Ready to practice.' },
    ],
    context: {
      screenLabel: 'Lesson',
      lessonId: 5,
      lessonTitle: 'Adding fractions',
      trackName: 'Fractions & decimals',
    },
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.value.message, 'How do I add 1/2 + 1/4?');
    assert.equal(valid.value.history.length, 2);
    const sys = buildCoachSystemPrompt(valid.value.context);
    assert.ok(sys.includes('Teacher') || sys.includes('Coach'));
    assert.ok(sys.includes('Adding fractions'));
    assert.ok(sys.includes('Skip filler openers'));
    assert.ok(sys.includes('Do not use LaTeX'));
    const input = buildCoachInputPrompt(valid.value.message, valid.value.history);
    assert.ok(input.includes('Learner: Hi coach'));
    assert.ok(input.includes('Coach: Hello! Ready to practice.'));
  }

  // History caps at 8 recent valid entries for fast, focused replies
  const longHistory = Array.from({ length: 16 }, (_, i) => ({
    role: i % 2 === 0 ? 'user' : 'model',
    text: `msg ${i}`,
  }));
  const trimmed = sanitizeCoachHistory(longHistory);
  assert.equal(trimmed.length, 8);
  assert.equal(trimmed[0].text, 'msg 8');
});

test('audio MIME parser and speech text sanitizer handle edge cases safely', () => {
  assert.equal(parseAudioMimeType('audio/webm;codecs=opus'), 'audio/webm');
  assert.equal(parseAudioMimeType('audio/x-m4a'), 'audio/mp4');
  assert.equal(parseAudioMimeType('audio/mp3'), 'audio/mpeg');
  assert.equal(parseAudioMimeType('text/html'), null);
  assert.equal(parseAudioMimeType(''), null);

  assert.equal(
    stripMarkdownForSpeech('**Step 1:** Add `2 + 3` = **5**'),
    'Step 1: Add 2 + 3 equals 5'
  );
  assert.equal(
    stripMarkdownForSpeech('x^2 + √16 − 3/4 ≤ 2π'),
    'x squared + square root of 16 minus 3 over 4 is less than or equal to 2 pi'
  );
  assert.equal(
    stripMarkdownForSpeech('2 × 5 = 10'),
    '2 times 5 equals 10'
  );
});

