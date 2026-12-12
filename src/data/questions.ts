import rawData from './philosophy.json';
import type { Question, Section } from '../types/quiz';

interface PhilosophyDataset {
  sections: Section[];
}

const dataset = rawData as PhilosophyDataset;

export const SECTIONS: Section[] = dataset.sections;

export const ALL_QUESTIONS: Question[] = SECTIONS.flatMap((s) => s.questions);

export const QUESTIONS_BY_ID: Record<number, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export function getRandomExamQuestionIds(count = 30): number[] {
  // Stratified sample: 3 random questions from each of the 10 sections = 30 total
  if (count === 30 && SECTIONS.length === 10) {
    const picked: number[] = [];
    for (const section of SECTIONS) {
      const ids = section.questions.map((q) => q.id);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      picked.push(...ids.slice(0, 3));
    }
    for (let i = picked.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [picked[i], picked[j]] = [picked[j], picked[i]];
    }
    return picked;
  }

  const allIds = ALL_QUESTIONS.map((q) => q.id);
  for (let i = allIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allIds[i], allIds[j]] = [allIds[j], allIds[i]];
  }
  return allIds.slice(0, count);
}
