import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Home,
  RotateCcw,
} from 'lucide-react';
import type { OptionKey, Question } from '../types/quiz';

interface ResultViewProps {
  title: string;
  sectionId?: number;
  questionIds: number[];
  answers: Record<number, OptionKey>;
  questionsById: Record<number, Question>;
  onRetry: () => void;
  onRetryMistakes: (wrongIds: number[]) => void;
  onNextSection?: (nextSectionId: number) => void;
  onGoHome: () => void;
}

export function ResultView({
  title,
  sectionId,
  questionIds,
  answers,
  questionsById,
  onRetry,
  onRetryMistakes,
  onNextSection,
  onGoHome,
}: ResultViewProps) {
  const [filter, setFilter] = useState<'wrong' | 'all'>('wrong');

  const items = questionIds
    .map((id) => {
      const q = questionsById[id];
      const userKey = answers[id];
      const isCorrect = userKey === q.correctKey;
      return { q, userKey, isCorrect };
    })
    .filter((x) => Boolean(x.q));

  const correctCount = items.filter((i) => i.isCorrect).length;
  const total = items.length;
  const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const wrongIds = items.filter((i) => !i.isCorrect).map((i) => i.q.id);
  const passed = pct >= 80;

  const displayedItems =
    filter === 'wrong' && wrongIds.length > 0
      ? items.filter((i) => !i.isCorrect)
      : items;

  const hasNextSection = sectionId !== undefined && sectionId < 10 && onNextSection;

  return (
    <main className="main-content">
      <section className="result-card">
        <div className={`result-ring ${passed ? 'passed' : ''}`}>
          <span className="result-pct">{pct}%</span>
          <span className="result-ratio">
            {correctCount}/{total}
          </span>
        </div>

        <h2>
          {pct === 100
            ? 'Идеальный результат!'
            : passed
            ? 'Раздел успешно освоен!'
            : 'Хорошая тренировка!'}
        </h2>
        <p>
          {title} • {wrongIds.length === 0 ? 'Без единой ошибки' : `Ошибок: ${wrongIds.length}`}
        </p>

        <div className="result-actions-grid">
          {wrongIds.length > 0 && (
            <button
              type="button"
              className="btn btn-red"
              onClick={() => onRetryMistakes(wrongIds)}
            >
              <AlertCircle size={17} />
              <span>Отработать ошибки ({wrongIds.length})</span>
            </button>
          )}

          {hasNextSection && (
            <button
              type="button"
              className="btn btn-green"
              onClick={() => onNextSection(sectionId + 1)}
            >
              <span>Раздел {sectionId + 1}</span>
              <ArrowRight size={17} />
            </button>
          )}

          <button type="button" className="btn btn-outline" onClick={onRetry}>
            <RotateCcw size={16} />
            <span>Пройти заново</span>
          </button>

          <button type="button" className="btn btn-ghost" onClick={onGoHome}>
            <Home size={16} />
            <span>К разделам</span>
          </button>
        </div>
      </section>

      <div className="section-heading-row">
        <h2>Разбор ответов</h2>
        <div className="toggle-pills">
          {wrongIds.length > 0 && (
            <button
              type="button"
              className={`toggle-pill ${filter === 'wrong' ? 'active-red' : ''}`}
              onClick={() => setFilter('wrong')}
            >
              Ошибки ({wrongIds.length})
            </button>
          )}
          <button
            type="button"
            className={`toggle-pill ${
              filter === 'all' || wrongIds.length === 0 ? 'active-green' : ''
            }`}
            onClick={() => setFilter('all')}
          >
            Все ({total})
          </button>
        </div>
      </div>

      <section aria-label="Разбор вопросов">
        {displayedItems.map(({ q, userKey, isCorrect }) => {
          const correctText =
            q.options.find((o) => o.key === q.correctKey)?.text ?? '';
          const userText = userKey
            ? q.options.find((o) => o.key === userKey)?.text ?? ''
            : 'Ответ не выбран';

          return (
            <article
              key={q.id}
              className={`review-item ${isCorrect ? 'is-correct' : 'is-wrong'}`}
            >
              <p className="review-q">
                {q.id}. {q.question}
              </p>

              {!isCorrect && (
                <p className="review-ans bad">
                  Ваш ответ: {userKey ? `${userKey}) ${userText}` : userText}
                </p>
              )}

              <p className="review-ans good">
                <CheckCircle2
                  size={13}
                  style={{ verticalAlign: 'middle', marginRight: 5 }}
                />
                Верно: {q.correctKey}) {correctText}
              </p>

              <p className="review-expl">{q.explanation}</p>
            </article>
          );
        })}
      </section>
    </main>
  );
}
