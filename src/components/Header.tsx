import { ArrowLeft, BookOpen, Search, Smartphone } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
  canGoBack: boolean;
  onBack: () => void;
  onOpenSearch?: () => void;
  onOpenIosHelp?: () => void;
}

export function Header({
  title,
  subtitle,
  canGoBack,
  onBack,
  onOpenSearch,
  onOpenIosHelp,
}: HeaderProps) {
  return (
    <header className="top-header">
      <div className="top-header-inner">
        <div className="brand-group">
          {canGoBack ? (
            <button
              type="button"
              className="icon-btn-header square"
              onClick={onBack}
              aria-label="Назад"
            >
              <ArrowLeft size={18} />
            </button>
          ) : (
            <div className="brand-emblem" aria-hidden="true">
              Φ
              <span className="brand-emblem-dot" />
            </div>
          )}
          <div className="brand-text">
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
        </div>

        <div className="header-actions">
          {onOpenSearch && (
            <button
              type="button"
              className="icon-btn-header"
              onClick={onOpenSearch}
              aria-label="База вопросов"
            >
              <Search size={15} />
              <span>300</span>
            </button>
          )}
          {onOpenIosHelp && (
            <button
              type="button"
              className="icon-btn-header square"
              onClick={onOpenIosHelp}
              aria-label="Установить на iPhone"
              title="Добавить на экран «Домой» iOS"
            >
              <Smartphone size={17} />
            </button>
          )}
          {!onOpenSearch && !canGoBack && (
            <span className="icon-btn-header" aria-hidden="true">
              <BookOpen size={15} />
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
