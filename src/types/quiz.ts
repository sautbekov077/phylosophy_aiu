export type OptionKey = 'А' | 'Б' | 'В' | 'Г' | 'Д';

export interface QuestionOption {
  key: OptionKey;
  text: string;
}

export interface Question {
  id: number;
  sectionId: number;
  question: string;
  options: QuestionOption[];
  correctKey: OptionKey;
  explanation: string;
}

export interface Section {
  id: number;
  title: string;
  subtitle: string;
  questions: Question[];
}

export type QuizMode = 'section' | 'mistakes' | 'exam';

export interface SectionProgress {
  bestScore: number;
  attempts: number;
  lastScore: number;
  lastCompletedAt: number;
}

export interface ActiveSession {
  mode: QuizMode;
  sectionId?: number;
  title: string;
  questionIds: number[];
  currentIndex: number;
  answers: Record<number, OptionKey>;
  shuffleOptions: boolean;
  instantFeedback: boolean;
  optionOrderMap: Record<number, OptionKey[]>;
}

export interface UserProgress {
  masteredIds: number[];
  mistakeIds: number[];
  sectionStats: Record<number, SectionProgress>;
  shuffleOptions: boolean;
  instantFeedback: boolean;
  activeSession: ActiveSession | null;
}
