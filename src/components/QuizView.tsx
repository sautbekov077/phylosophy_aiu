import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Flag,
  Shuffle,
  XCircle,
} from 'lucide-react';
import type { ActiveSession, OptionKey, Question } from '../types/quiz';

const DISPLAY_LETTERS: OptionKey[] = ['А', 'Б', 'В', 'Г', 'Д'];

interface QuizViewProps {
  session: ActiveSession;
  questionsById: Record<number, Question>;
  onSelectOption: (questionId: number, key: OptionKey) => void;
  onNavigate: (nextIndex: number) => void;
  onFinish: () => void;
  onToggleShuffle: () => void;
  onToggleInstantFeedback: () => void;
}

export function QuizView({
  session,
  questionsById,
  onSelectOption,
  onNavigate,
  onFinish,
  onToggleShuffle,
  onToggleInstantFeedback,
}: QuizViewProps) {
  const total = session.questionIds.length;
  const currentQId = session.questionIds[session.currentIndex];
  const question = questionsById[currentQId];

  if (!question) return null;

  const selectedKey = session.answers[question.id];
  const hasAnswered = Boolean(selectedKey);
  const showFeedback = session.instantFeedback && hasAnswered;
  const isCorrect = selectedKey === question.correctKey;
  const isLast = session.currentIndex === total - 1;
  const answeredCount = Object.keys(session.answers).length;
  const progressPct = Math.round(((session.currentIndex + (hasAnswered ? 1 : 0)) / total) * 100);

  const orderedKeys =
    session.optionOrderMap[question.id] ?? question.options.map((o) => o.key);
  const orderedOptions = orderedKeys
    .map((k) => question.options.find((o) => o.key === k))
    .filter((o): o is NonNullable<typeof o> => Boolean(o));

  return (
    <>
      <div className="quiz-wrapper">
        <div className="quiz-controls-bar">
          <span className="quiz-counter">
            Вопрос {session.currentIndex + 1} / {total}
          </span>

          <div className="toggle-pills">
            <button
              type="button"
              className={`toggle-pill ${session.shuffleOptions ? 'active-red' : ''}`}
              onClick={onToggleShuffle}
              title="Перемешивать порядок вариантов"
            >
              <Shuffle size={12} />
              <span>Мешать</span>
            </button>
            <button
              type="button"
              className={`toggle-pill ${session.instantFeedback ? 'active-green' : ''}`}
              onClick={onToggleInstantFeedback}
              title="Показывать ответ и пояснение сразу после выбора"
            >
              <Eye size={12} />
              <span>{session.instantFeedback ? 'Сразу' : 'Экзамен'}</span>
            </button>
          </div>
        </div>

        <div className="quiz-progress-strip">
          <div className="progress-track">
            <div className="progress-fill-green" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <article className="question-card">
          <div className="question-meta">
            <span className="q-id-badge">Вопрос № {question.id}</span>
            <span className="q-section-tag">Раздел {question.sectionId}</span>
          </div>

          <h2 className="question-text">{question.question}</h2>

          <div className="options-list" role="radiogroup" aria-label="Варианты ответа">
            {orderedOptions.map((opt, idx) => {
              const isSelected = selectedKey === opt.key;
              const isRightOption = opt.key === question.correctKey;

              let stateClass = '';
              if (showFeedback) {
                if (isRightOption) {
                  stateClass = 'correct';
                } else if (isSelected && !isRightOption) {
                  stateClass = 'wrong';
                }
              } else if (isSelected) {
                stateClass = 'selected';
              }

              const displayLetter = session.shuffleOptions
                ? DISPLAY_LETTERS[idx] ?? opt.key
                : opt.key;

              return (
                <button
                  key={opt.key}
                  type="button"
                  className={`option-btn ${stateClass}`}
                  disabled={showFeedback}
                  onClick={() => onSelectOption(question.id, opt.key)}
                  aria-pressed={isSelected}
                >
                  <span className="option-letter">{displayLetter}</span>
                  <span className="option-text">{opt.text}</span>
                  {showFeedback && isRightOption && (
                    <CheckCircle2 size={20} className="option-status-icon" />
                  )}
                  {showFeedback && isSelected && !isRightOption && (
                    <XCircle size={20} className="option-status-icon" />
                  )}
                </button>
              );
            })}
          </div>
        </article>

        {showFeedback && (
          <section
            className={`explanation-box ${isCorrect ? '' : 'wrong-state'}`}
            aria-live="polite"
          >
            <div className="explanation-head">
              {isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
              <span>{isCorrect ? 'Верно!' : 'Неверно — обратите внимание на пояснение'}</span>
            </div>
            <p className="explanation-body">{question.explanation}</p>
          </section>
        )}
      </div>

      <div className="sticky-bottom-bar">
        <div className="sticky-bottom-inner">
          <button
            type="button"
            className="btn btn-outline"
            disabled={session.currentIndex === 0}
            onClick={() => onNavigate(session.currentIndex - 1)}
            aria-label="Предыдущий вопрос"
          >
            <ChevronLeft size={18} />
          </button>

          {!isLast ? (
            <button
              type="button"
              className={`btn btn-flex ${
                hasAnswered ? 'btn-green' : session.instantFeedback ? 'btn-ghost' : 'btn-red'
              }`}
              onClick={() => onNavigate(session.currentIndex + 1)}
            >
              <span>{hasAnswered ? 'Следующий вопрос' : 'Пропустить'}</span>
              <ChevronRight size={18} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-flex btn-green"
              onClick={onFinish}
            >
              <Flag size={16} />
              <span>
                Завершить ({answeredCount}/{total})
              </span>
            </button>
          )}
        </div>
      </div>
    </>
  );
}
