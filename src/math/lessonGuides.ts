import { LESSON_GUIDES_PART_1 } from './lessonGuidesPart1';
import { LESSON_GUIDES_PART_2 } from './lessonGuidesPart2';

export interface GuideTerm {
  term: string;
  definition: string;
}

export interface GuideWalkthrough {
  problem: string;
  steps: string[];
  answer: string;
}

export interface LessonGuide {
  overview: string;
  vocabulary: GuideTerm[];
  steps: string[];
  walkthrough: GuideWalkthrough;
  commonMistakes: string[];
  realWorld: string;
}

export const LESSON_GUIDES: Record<number, LessonGuide> = {
  ...LESSON_GUIDES_PART_1,
  ...LESSON_GUIDES_PART_2,
};

export function getLessonGuide(lessonId: number): LessonGuide | null {
  return LESSON_GUIDES[lessonId] || null;
}
