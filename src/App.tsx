import { useEffect, useState } from 'react';
import {
  ALL_QUESTIONS,
  QUESTIONS_BY_ID,
  SECTIONS,
  getRandomExamQuestionIds,
} from './data/questions';
import type { ActiveSession, OptionKey, QuizMode, UserProgress } from './types/quiz';
import {
  buildOptionOrderMap,
  clearProgress,
  loadProgress,
  saveProgress,
} from './utils/storage';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { QuizView } from './components/QuizView';
import { ResultView } from './components/ResultView';
import { SearchView } from './components/SearchView';
import { IosInstallModal } from './components/IosInstallModal';

type AppView = 'home' | 'quiz' | 'result' | 'search';

interface CompletedResult {
  mode: QuizMode;
  sectionId?: number;
  title: string;
  questionIds: number[];
  answers: Record<number, OptionKey>;
}

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [view, setView] = useState<AppView>('home');
  const [completedResult, setCompletedResult] = useState<CompletedResult | null>(null);
  const [iosModalOpen, setIosModalOpen] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const launchSession = (
    mode: QuizMode,
    title: string,
    questionIds: number[],
    sectionId?: number
  ) => {
    const questions = questionIds.map((id) => QUESTIONS_BY_ID[id]).filter(Boolean);
    const optionOrderMap = buildOptionOrderMap(questions, progress.shuffleOptions);
    const session: ActiveSession = {
      mode,
      sectionId,
      title,
      questionIds,
      currentIndex: 0,
      answers: {},
      shuffleOptions: progress.shuffleOptions,
      instantFeedback: progress.instantFeedback,
      optionOrderMap,
    };
    setProgress((prev) => ({ ...prev, activeSession: session }));
    setCompletedResult(null);
    setView('quiz');
    scrollToTop();
  };

  const handleStartSection = (sectionId: number) => {
    const section = SECTIONS.find((s) => s.id === sectionId);
    if (!section) return;
    launchSession(
      'section',
      `Раздел ${section.id}: ${section.title}`,
      section.questions.map((q) => q.id),
      section.id
    );
  };

  const handleStartExam = () => {
    launchSession('exam', 'Экзамен: 30 вопросов', getRandomExamQuestionIds(30));
  };

  const handleStartMistakes = (customIds?: number[]) => {
    const ids = customIds && customIds.length > 0 ? customIds : progress.mistakeIds;
    if (ids.length === 0) return;
    launchSession('mistakes', `Работа над ошибками (${ids.length})`, [...ids]);
  };

  const handleSelectOption = (questionId: number, key: OptionKey) => {
    setProgress((prev) => {
      if (!prev.activeSession) return prev;
      const question = QUESTIONS_BY_ID[questionId];
      if (!question) return prev;

      const nextAnswers = { ...prev.activeSession.answers, [questionId]: key };
      const nextSession: ActiveSession = {
        ...prev.activeSession,
        answers: nextAnswers,
      };

      if (!prev.activeSession.instantFeedback) {
        return { ...prev, activeSession: nextSession };
      }

      const isCorrect = key === question.correctKey;
      const masteredSet = new Set(prev.masteredIds);
      const mistakeSet = new Set(prev.mistakeIds);

      if (isCorrect) {
        masteredSet.add(questionId);
        mistakeSet.delete(questionId);
      } else {
        mistakeSet.add(questionId);
      }

      return {
        ...prev,
        masteredIds: Array.from(masteredSet),
        mistakeIds: Array.from(mistakeSet),
        activeSession: nextSession,
      };
    });
  };

  const handleNavigateQuestion = (nextIndex: number) => {
    setProgress((prev) => {
      if (!prev.activeSession) return prev;
      const bounded = Math.max(
        0,
        Math.min(prev.activeSession.questionIds.length - 1, nextIndex)
      );
      return {
        ...prev,
        activeSession: { ...prev.activeSession, currentIndex: bounded },
      };
    });
    scrollToTop();
  };

  const handleToggleShuffle = () => {
    setProgress((prev) => {
      const nextShuffle = !prev.shuffleOptions;
      if (!prev.activeSession) {
        return { ...prev, shuffleOptions: nextShuffle };
      }

      const nextOrderMap = { ...prev.activeSession.optionOrderMap };
      for (const qId of prev.activeSession.questionIds) {
        if (!prev.activeSession.answers[qId]) {
          const q = QUESTIONS_BY_ID[qId];
          if (q) {
            Object.assign(nextOrderMap, buildOptionOrderMap([q], nextShuffle));
          }
        }
      }

      return {
        ...prev,
        shuffleOptions: nextShuffle,
        activeSession: {
          ...prev.activeSession,
          shuffleOptions: nextShuffle,
          optionOrderMap: nextOrderMap,
        },
      };
    });
  };

  const handleToggleInstantFeedback = () => {
    setProgress((prev) => {
      const nextInstant = !prev.instantFeedback;
      return {
        ...prev,
        instantFeedback: nextInstant,
        activeSession: prev.activeSession
          ? { ...prev.activeSession, instantFeedback: nextInstant }
          : null,
      };
    });
  };

  const handleFinishQuiz = () => {
    const session = progress.activeSession;
    if (!session) return;

    let score = 0;
    const masteredSet = new Set(progress.masteredIds);
    const mistakeSet = new Set(progress.mistakeIds);

    for (const qId of session.questionIds) {
      const q = QUESTIONS_BY_ID[qId];
      if (!q) continue;
      const ans = session.answers[qId];
      if (ans === q.correctKey) {
        score += 1;
        masteredSet.add(qId);
        mistakeSet.delete(qId);
      } else {
        mistakeSet.add(qId);
      }
    }

    const nextSectionStats = { ...progress.sectionStats };
    if (session.mode === 'section' && session.sectionId !== undefined) {
      const prevStat = nextSectionStats[session.sectionId];
      nextSectionStats[session.sectionId] = {
        bestScore: Math.max(prevStat?.bestScore ?? 0, score),
        attempts: (prevStat?.attempts ?? 0) + 1,
        lastScore: score,
        lastCompletedAt: Date.now(),
      };
    }

    setCompletedResult({
      mode: session.mode,
      sectionId: session.sectionId,
      title: session.title,
      questionIds: session.questionIds,
      answers: session.answers,
    });

    setProgress((prev) => ({
      ...prev,
      masteredIds: Array.from(masteredSet),
      mistakeIds: Array.from(mistakeSet),
      sectionStats: nextSectionStats,
      activeSession: null,
    }));

    setView('result');
    scrollToTop();
  };

  const handleRetryResult = () => {
    if (!completedResult) return;
    if (completedResult.mode === 'section' && completedResult.sectionId) {
      handleStartSection(completedResult.sectionId);
    } else if (completedResult.mode === 'exam') {
      handleStartExam();
    } else {
      handleStartMistakes(completedResult.questionIds);
    }
  };

  const headerMeta = (() => {
    if (view === 'quiz' && progress.activeSession) {
      return {
        title: progress.activeSession.title,
        subtitle: `${progress.activeSession.questionIds.length} вопросов`,
        canGoBack: true,
      };
    }
    if (view === 'result' && completedResult) {
      return {
        title: 'Результаты',
        subtitle: completedResult.title,
        canGoBack: true,
      };
    }
    if (view === 'search') {
      return {
        title: 'База знаний',
        subtitle: 'Все 300 вопросов и ответов',
        canGoBack: true,
      };
    }
    return {
      title: 'Философия',
      subtitle: 'Тренажёр • 300 вопросов',
      canGoBack: false,
    };
  })();

  return (
    <div className="app-shell">
      <Header
        title={headerMeta.title}
        subtitle={headerMeta.subtitle}
        canGoBack={headerMeta.canGoBack}
        onBack={() => {
          setView('home');
          scrollToTop();
        }}
        onOpenSearch={view === 'home' ? () => { setView('search'); scrollToTop(); } : undefined}
        onOpenIosHelp={view === 'home' ? () => setIosModalOpen(true) : undefined}
      />

      {view === 'home' && (
        <HomeView
          sections={SECTIONS}
          progress={progress}
          onStartSection={handleStartSection}
          onStartExam={handleStartExam}
          onStartMistakes={() => handleStartMistakes()}
          onOpenSearch={() => {
            setView('search');
            scrollToTop();
          }}
          onResumeSession={() => {
            if (progress.activeSession) {
              setView('quiz');
              scrollToTop();
            }
          }}
          onDiscardSession={() =>
            setProgress((prev) => ({ ...prev, activeSession: null }))
          }
          onResetProgress={() => {
            setProgress(clearProgress());
          }}
          onOpenIosHelp={() => setIosModalOpen(true)}
        />
      )}

      {view === 'quiz' && progress.activeSession && (
        <QuizView
          session={progress.activeSession}
          questionsById={QUESTIONS_BY_ID}
          onSelectOption={handleSelectOption}
          onNavigate={handleNavigateQuestion}
          onFinish={handleFinishQuiz}
          onToggleShuffle={handleToggleShuffle}
          onToggleInstantFeedback={handleToggleInstantFeedback}
        />
      )}

      {view === 'result' && completedResult && (
        <ResultView
          title={completedResult.title}
          sectionId={completedResult.sectionId}
          questionIds={completedResult.questionIds}
          answers={completedResult.answers}
          questionsById={QUESTIONS_BY_ID}
          onRetry={handleRetryResult}
          onRetryMistakes={(wrongIds) => handleStartMistakes(wrongIds)}
          onNextSection={handleStartSection}
          onGoHome={() => {
            setView('home');
            scrollToTop();
          }}
        />
      )}

      {view === 'search' && (
        <SearchView sections={SECTIONS} allQuestions={ALL_QUESTIONS} />
      )}

      <IosInstallModal open={iosModalOpen} onClose={() => setIosModalOpen(false)} />
    </div>
  );
}

export default App;
