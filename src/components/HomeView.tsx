import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  ChevronRight,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { Section, UserProgress } from '../types/quiz';
import { isIosSafari } from '../utils/storage';

interface HomeViewProps {
  sections: Section[];
  progress: UserProgress;
  onStartSection: (sectionId: number) => void;
  onStartExam: () => void;
  onStartMistakes: () => void;
  onOpenSearch: () => void;
  onResumeSession: () => void;
  onDiscardSession: () => void;
  onResetProgress: () => void;
  onOpenIosHelp: () => void;
}

export function HomeView({
  sections,
  progress,
  onStartSection,
  onStartExam,
  onStartMistakes,
  onOpenSearch,
  onResumeSession,
  onDiscardSession,
  onResetProgress,
  onOpenIosHelp,
}: HomeViewProps) {
  const totalQuestions = 300;
  const masteredCount = progress.masteredIds.length;
  const mistakeCount = progress.mistakeIds.length;
  const masteredPct = Math.round((masteredCount / totalQuestions) * 100);
  const completedSections = Object.values(progress.sectionStats).filter(
    (s) => s.bestScore >= 24
  ).length;
  const showIosBanner = isIosSafari();

  return (
    <main className="main-content">
      {/* Overall Mastery Card */}
      <section className="hero-card" aria-label="Общий прогресс">
        <div className="hero-top">
          <div>
            <h2 className="hero-title">Тренажёр по философии</h2>
            <p className="hero-sub">10 разделов по 30 вопросов • 1 верный ответ</p>
          </div>
          <div className="hero-stat-pill">
            <Sparkles size={15} />
            <span>{masteredPct}%</span>
          </div>
        </div>

        <div className="progress-track" role="progressbar" aria-valuenow={masteredPct} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill-green" style={{ width: `${masteredPct}%` }} />
        </div>

        <div className="hero-metrics">
          <div className="metric-box">
            <div className="metric-value green">{masteredCount}</div>
            <div className="metric-label">Изучено из 300</div>
          </div>
          <div className="metric-box">
            <div className="metric-value">{completedSections} / 10</div>
            <div className="metric-label">Разделов ≥ 80%</div>
          </div>
          <div className="metric-box">
            <div className={`metric-value ${mistakeCount > 0 ? 'red' : 'green'}`}>
              {mistakeCount}
            </div>
            <div className="metric-label">В ошибках</div>
          </div>
        </div>
      </section>

      {/* Active Session Resume Banner */}
      {progress.activeSession && (
        <section className="resume-banner" aria-label="Незавершённый тест">
          <div className="resume-info">
            <h3>Незавершённая тренировка</h3>
            <p>
              {progress.activeSession.title} • вопрос{' '}
              {progress.activeSession.currentIndex + 1} из{' '}
              {progress.activeSession.questionIds.length}
            </p>
          </div>
          <div className="resume-actions">
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={onDiscardSession}
              aria-label="Сбросить текущую сессию"
            >
              Сброс
            </button>
            <button
              type="button"
              className="btn btn-sm btn-green"
              onClick={onResumeSession}
            >
              <Play size={14} />
              <span>Продолжить</span>
            </button>
          </div>
        </section>
      )}

      {/* Quick Modes */}
      <section className="quick-modes" aria-label="Быстрые режимы">
        <button type="button" className="mode-btn primary" onClick={onStartExam}>
          <div className="mode-btn-icon">
            <Shuffle size={18} />
          </div>
          <div>
            <div className="mode-btn-title">Экзамен: 30</div>
            <div className="mode-btn-sub">По 3 из каждого раздела</div>
          </div>
        </button>

        <button
          type="button"
          className={`mode-btn ${mistakeCount === 0 ? 'accent-green' : ''}`}
          onClick={onStartMistakes}
          disabled={mistakeCount === 0}
        >
          <div className="mode-btn-icon">
            {mistakeCount > 0 ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          </div>
          <div>
            <div className="mode-btn-title">
              {mistakeCount > 0 ? `Ошибки: ${mistakeCount}` : 'Ошибок нет'}
            </div>
            <div className="mode-btn-sub">
              {mistakeCount > 0 ? 'Повторить сложные' : 'Все ответы верны'}
            </div>
          </div>
        </button>

        <button type="button" className="mode-btn" onClick={onOpenSearch}>
          <div className="mode-btn-icon">
            <Search size={18} />
          </div>
          <div>
            <div className="mode-btn-title">База и поиск</div>
            <div className="mode-btn-sub">Все 300 ответов</div>
          </div>
        </button>
      </section>

      {/* 10 Sections */}
      <div className="section-heading-row">
        <h2>Разделы курса</h2>
        <span className="section-heading-badge">10 × 30 вопросов</span>
      </div>

      <section className="sections-grid" aria-label="Список разделов">
        {sections.map((section) => {
          const stat = progress.sectionStats[section.id];
          const sectionMastered = section.questions.filter((q) =>
            progress.masteredIds.includes(q.id)
          ).length;
          const pct = Math.round((sectionMastered / section.questions.length) * 100);
          const isPassed = stat && stat.bestScore >= 24;
          const firstId = section.questions[0]?.id ?? 1;
          const lastId = section.questions[section.questions.length - 1]?.id ?? 30;

          return (
            <button
              key={section.id}
              type="button"
              className="section-card"
              onClick={() => onStartSection(section.id)}
            >
              <div className="section-card-top">
                <span className="section-num-pill">
                  Раздел {String(section.id).padStart(2, '0')}
                </span>
                <span className="section-range">
                  № {firstId}–{lastId}
                </span>
                {stat ? (
                  <span
                    className={`section-score-pill ${isPassed ? 'passed' : 'attempted'}`}
                  >
                    {isPassed && <BookOpenCheck size={12} />}
                    {stat.bestScore}/30
                  </span>
                ) : null}
              </div>

              <div>
                <h3>{section.title}</h3>
                <p>{section.subtitle}</p>
              </div>

              <div className="section-card-footer">
                <div className="section-mini-bar">
                  <div
                    className={pct > 0 ? 'progress-fill-green' : 'progress-fill-red'}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className={`section-cta ${isPassed ? 'done' : ''}`}>
                  {stat ? 'Повторить' : 'Начать'}
                  <ChevronRight size={15} />
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {showIosBanner && (
        <section className="ios-tip-card" aria-label="Установка на iOS">
          <div className="ios-tip-text">
            <h4>Установить на экран «Домой» iPhone</h4>
            <p>Откройте тренажёр как полноэкранное приложение без адресной строки</p>
          </div>
          <button type="button" className="btn btn-sm btn-red" onClick={onOpenIosHelp}>
            <Smartphone size={14} />
            <span>Как?</span>
          </button>
        </section>
      )}

      <footer className="app-footer">
        <span>Проверено по первоисточникам • 300/300</span>
        <button
          type="button"
          className="text-link-btn"
          onClick={() => {
            if (window.confirm('Сбросить весь сохранённый прогресс и статистику?')) {
              onResetProgress();
            }
          }}
        >
          <RotateCcw size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Сбросить прогресс
        </button>
      </footer>
    </main>
  );
}
