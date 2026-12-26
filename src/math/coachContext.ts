import { LESSONS, MATH_UNITS, TRACKS } from './curriculum';
import { getGradeLevelOption } from './gradeLevels';
import type { CoachContext } from './coachValidation';
import type { AppRoute } from './types';

export function buildCoachContext(route: AppRoute, gradeLevel?: string | null): CoachContext {
  const grade = getGradeLevelOption(gradeLevel);
  const gradeLabel = grade ? grade.label : undefined;

  switch (route.screen) {
    case 'lesson': {
      const lesson = LESSONS[route.id];
      if (lesson) {
        const track = TRACKS[lesson.trackId];
        return {
          screenLabel: 'Lesson',
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          lessonIdea: lesson.idea,
          trackName: track?.name,
          gradeLabel,
        };
      }
      return { screenLabel: 'Lessons', gradeLabel };
    }
    case 'study': {
      if (route.mode === 'unit') {
        const unitTitle = MATH_UNITS[route.id];
        return {
          screenLabel: 'Unit review',
          trackName: unitTitle,
          gradeLabel,
        };
      }
      const lesson = LESSONS[route.id];
      if (lesson) {
        const track = TRACKS[lesson.trackId];
        return {
          screenLabel: route.mode === 'test' ? 'Lesson test' : 'Practice set',
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          lessonIdea: lesson.idea,
          trackName: track?.name,
          gradeLabel,
        };
      }
      return { screenLabel: 'Study session', gradeLabel };
    }
    case 'learn': {
      const track = typeof route.trackId === 'number' ? TRACKS[route.trackId] : null;
      return {
        screenLabel: 'Lessons overview',
        trackName: track?.name,
        gradeLabel,
      };
    }
    case 'formulas': {
      const track = typeof route.trackId === 'number' ? TRACKS[route.trackId] : null;
      return {
        screenLabel: route.mode === 'memorize' ? 'Formula flashcards' : 'Formula sheet',
        trackName: track?.name,
        gradeLabel,
      };
    }
    case 'units':
      return { screenLabel: 'Course units', gradeLabel };
    case 'check':
      return { screenLabel: 'Quick checkup', gradeLabel };
    case 'mistakes':
      return { screenLabel: 'Mistakes review', gradeLabel };
    case 'warmup':
      return { screenLabel: 'Daily warmup', gradeLabel };
    case 'sprint':
      return { screenLabel: 'Practice sprint', gradeLabel };
    case 'certificates':
      return { screenLabel: 'Certificates', gradeLabel };
    case 'tables':
      return { screenLabel: 'Times tables lab', gradeLabel };
    case 'visuals':
      return { screenLabel: 'Visual math lab', gradeLabel };
    case 'converter':
      return { screenLabel: 'Unit converter', gradeLabel };
    case 'worksheets':
      return { screenLabel: 'Printable worksheets', gradeLabel };
    case 'focus':
      return { screenLabel: 'Focus study timer', gradeLabel };
    case 'progress':
      return { screenLabel: 'Progress dashboard', gradeLabel };
    case 'creator':
      return { screenLabel: 'Creator insights', gradeLabel };
    case 'home':
    default:
      return { screenLabel: 'Home', gradeLabel };
  }
}

export function getCoachStarterPrompts(context: CoachContext): string[] {
  if (context.lessonTitle) {
    const title = context.lessonTitle;
    return [
      `Explain ${title} in plain words`,
      `Give me a gentle hint on how to start`,
      `Walk me through one example step by step`,
      `Quiz me with an easy ${title.toLowerCase()} question`,
    ];
  }
  if (context.screenLabel === 'Formula sheet' || context.screenLabel === 'Formula flashcards') {
    return [
      'Help me remember when to use this formula',
      'Show a real-life example using a formula',
      'Why does the area of a triangle divide by 2?',
      'Quiz me on one quick formula',
    ];
  }
  if (context.screenLabel === 'Mistakes review') {
    return [
      'How do I avoid careless sign mistakes?',
      'Teach me a quick way to double-check answers',
      'Help me stay confident after missing a question',
      'Walk me through checking fractions step by step',
    ];
  }
  if (context.screenLabel === 'Times tables lab') {
    return [
      'Share an easy trick for the 7s and 8s tables',
      'Why is multiplying by 9 so easy to check?',
      'Quiz me on a tricky multiplication fact',
      'How can I build speed without stressing?',
    ];
  }
  return [
    'Help me decide what to learn first',
    'Explain fractions like I am seeing them for the first time',
    'Give me one warm-up problem to try',
    'Why do negative times negative equal positive?',
  ];
}
