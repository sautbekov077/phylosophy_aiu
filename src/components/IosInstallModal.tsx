import { Share, PlusSquare, CheckCircle2 } from 'lucide-react';

interface IosInstallModalProps {
  open: boolean;
  onClose: () => void;
}

export function IosInstallModal({ open, onClose }: IosInstallModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <h3>Добавить на экран «Домой» iOS</h3>
        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-500)' }}>
          Тренажёр поддерживает полноценный режим приложения (PWA) на iPhone и iPad с оффлайн-доступом.
        </p>

        <ol className="modal-steps">
          <li>
            Откройте сайт в браузере <strong>Safari</strong> и нажмите кнопку{' '}
            <Share size={14} style={{ verticalAlign: 'middle', color: 'var(--red-600)' }} />{' '}
            <strong>«Поделиться»</strong> в нижней панели.
          </li>
          <li>
            Пролистайте меню вниз и выберите{' '}
            <PlusSquare size={14} style={{ verticalAlign: 'middle', color: 'var(--red-600)' }} />{' '}
            <strong>«На экран «Домой»</strong>.
          </li>
          <li>
            Нажмите <strong>«Добавить»</strong> — иконка с символом Φ появится на домашнем экране.
          </li>
        </ol>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '9px 12px',
            borderRadius: 10,
            background: 'var(--green-50)',
            border: '1px solid var(--green-200)',
            color: 'var(--green-700)',
            fontSize: '0.8rem',
            fontWeight: 600,
            marginBottom: 14,
          }}
        >
          <CheckCircle2 size={16} />
          <span>Прогресс и ошибки сохраняются локально на устройстве</span>
        </div>

        <button type="button" className="btn btn-red" style={{ width: '100%' }} onClick={onClose}>
          Понятно
        </button>
      </div>
    </div>
  );
}
