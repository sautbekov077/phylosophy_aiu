import { useMemo, useState } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
import type { Question, Section } from '../types/quiz';

interface SearchViewProps {
  sections: Section[];
  allQuestions: Question[];
}

export function SearchView({ sections, allQuestions }: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState<number | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allQuestions.filter((item) => {
      if (selectedSection !== 'all' && item.sectionId !== selectedSection) {
        return false;
      }
      if (!q) return true;
      if (String(item.id) === q) return true;
      if (item.question.toLowerCase().includes(q)) return true;
      if (item.explanation.toLowerCase().includes(q)) return true;
      return item.options.some((o) => o.text.toLowerCase().includes(q));
    });
  }, [allQuestions, query, selectedSection]);

  return (
    <main className="main-content">
      <div className="search-box-wrap">
        <div className="search-input-row">
          <Search size={17} className="search-input-icon" />
          <input
            type="search"
            className="search-input"
            placeholder="Поиск по 300 вопросам, авторам или номеру..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Поиск по вопросам"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Очистить поиск"
              style={{
                position: 'absolute',
                right: 10,
                background: 'none',
                border: 'none',
                color: 'var(--ink-500)',
                cursor: 'pointer',
                display: 'flex',
                padding: 4,
              }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="filter-chips" role="tablist" aria-label="Фильтр по разделам">
          <button
            type="button"
            className={`filter-chip ${selectedSection === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedSection('all')}
          >
            Все (300)
          </button>
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`filter-chip ${selectedSection === s.id ? 'active' : ''}`}
              onClick={() => setSelectedSection(s.id)}
            >
              Раздел {s.id}
            </button>
          ))}
        </div>
      </div>

      <div className="section-heading-row" style={{ marginTop: 4 }}>
        <h2>Найдено вопросов</h2>
        <span className="section-heading-badge">{filtered.length}</span>
      </div>

      {filtered.length === 0 ? (
        <div className="question-card" style={{ textAlign: 'center', color: 'var(--ink-500)' }}>
          Ничего не найдено по запросу «{query}». Попробуйте другое слово.
        </div>
      ) : (
        filtered.map((q) => {
          const correctOpt = q.options.find((o) => o.key === q.correctKey);
          return (
            <article key={q.id} className="review-item is-correct">
              <div className="question-meta" style={{ marginBottom: 6 }}>
                <span className="q-id-badge">№ {q.id}</span>
                <span className="q-section-tag">Раздел {q.sectionId}</span>
              </div>
              <p className="review-q">{q.question}</p>
              <p className="review-ans good">
                <CheckCircle2
                  size={14}
                  style={{ verticalAlign: 'middle', marginRight: 5 }}
                />
                {q.correctKey}) {correctOpt?.text}
              </p>
              <p className="review-expl">{q.explanation}</p>
            </article>
          );
        })
      )}
    </main>
  );
}
