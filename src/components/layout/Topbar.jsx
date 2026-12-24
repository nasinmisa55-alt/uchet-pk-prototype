import { Search, Bell, SlidersHorizontal, UserRound } from 'lucide-react';

const SECTION_TITLES = {
  computers: 'Компьютеры',
  service: 'Обслуживание',
  problems: 'Проблемы',
  reports: 'Отчеты',
  settings: 'Настройки',
};

export default function Topbar({ activeSection, search, onSearchChange, roomFilter, onRoomFilterChange, role, onRoleChange }) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b border-line bg-surface px-6">
      <h1 className="text-lg font-semibold text-ink">{SECTION_TITLES[activeSection] || 'УчетПК'}</h1>

      {/* Поиск */}
      <div className="relative ml-4 w-72 max-w-full">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Поиск по инв. № или модели"
          aria-label="Поиск"
          className="input-base w-full pl-9"
        />
      </div>

      {/* Фильтр по аудитории */}
      <label className="hidden items-center gap-2 text-sm text-muted md:flex">
        Аудитория:
        <select
          value={roomFilter}
          onChange={(e) => onRoomFilterChange(e.target.value)}
          aria-label="Фильтр по аудитории"
          className="input-base w-28"
        >
          <option value="all">все</option>
          <option value="101">101</option>
          <option value="102">102</option>
          <option value="203">203</option>
          <option value="305">305</option>
        </select>
      </label>

      <button type="button" className="btn-secondary hidden lg:inline-flex" aria-haspopup="dialog">
        <SlidersHorizontal size={16} aria-hidden="true" />
        Фильтры
      </button>

      <div className="ml-auto flex items-center gap-3">
        {/* Уведомления */}
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-slate-50 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          aria-label="Уведомления"
        >
          <Bell size={18} aria-hidden="true" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" aria-hidden="true" />
        </button>

        {/* Переключатель роли */}
        <label className="flex items-center gap-2 text-sm text-muted">
          Роль:
          <select
            value={role}
            onChange={(e) => onRoleChange(e.target.value)}
            aria-label="Переключатель роли"
            className="input-base w-44"
          >
            <option value="admin">Администратор</option>
            <option value="staff">Сотрудник кафедры</option>
          </select>
        </label>

        {/* Аватар */}
        <span
          className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-primary"
          aria-hidden="true"
        >
          <UserRound size={18} />
        </span>
      </div>
    </header>
  );
}
