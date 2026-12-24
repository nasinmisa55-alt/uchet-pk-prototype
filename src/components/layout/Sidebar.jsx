import { MonitorCog, Wrench, AlertTriangle, BarChart3, Settings, UserCircle2 } from 'lucide-react';

const NAV_ITEMS = [
  { key: 'computers', label: 'Компьютеры', icon: MonitorCog },
  { key: 'service', label: 'Обслуживание', icon: Wrench },
  { key: 'problems', label: 'Проблемы', icon: AlertTriangle },
  { key: 'reports', label: 'Отчеты', icon: BarChart3 },
  { key: 'settings', label: 'Настройки', icon: Settings },
];

export default function Sidebar({ activeSection, onNavigate }) {
  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-surface">
      {/* Логотип */}
      <div className="flex h-16 items-center gap-2 border-b border-line px-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
          <MonitorCog size={18} aria-hidden="true" />
        </span>
        <span className="text-base font-bold text-ink">УчетПК</span>
      </div>

      {/* Навигация */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-2" aria-label="Главное меню">
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
          const isActive = key === activeSection;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onNavigate(key)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-primary'
                  : 'text-muted hover:bg-slate-50 hover:text-ink'
              }`}
            >
              <Icon size={18} aria-hidden="true" className={isActive ? 'text-primary' : ''} />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Профиль */}
      <div className="border-t border-line p-4">
        <div className="flex items-center gap-3">
          <UserCircle2 size={32} className="shrink-0 text-muted" aria-hidden="true" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">Смирнов А. А.</p>
            <p className="truncate text-xs text-muted">Системный администратор</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
