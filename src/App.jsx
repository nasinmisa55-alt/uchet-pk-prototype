import Sidebar from './components/layout/Sidebar.jsx';
import Topbar from './components/layout/Topbar.jsx';
import { usePcStore } from './store/usePcStore.js';

export default function App() {
  const { role, setRole, computers } = usePcStore();

  return (
    <div className="flex h-screen overflow-hidden bg-background font-sans text-ink">
      <Sidebar activeSection="computers" onNavigate={() => {}} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarHolder role={role} onRoleChange={setRole} />

        {/* Основная область — заглушка до следующего шага */}
        <main className="flex-1 overflow-y-auto p-6">
          <section className="rounded-xl border border-line bg-surface p-8 shadow-card">
            <h2 className="text-base font-semibold text-ink">Раздел «Компьютеры»</h2>
            <p className="mt-2 text-sm text-muted">
              Таблица компьютеров, панель инструментов и фильтры будут добавлены на следующем шаге.
            </p>
            <p className="mt-4 text-sm text-ink">
              Всего ПК в базе: <span className="font-semibold">{computers.length}</span>
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}

function TopbarHolder({ role, onRoleChange }) {
  // Локальное состояние поиска/фильтра аудитории — живёт в верхней панели.
  // На следующих шагах будет поднято в страницу списка ПК.
  return (
    <Topbar
      activeSection="computers"
      search=""
      onSearchChange={() => {}}
      roomFilter="all"
      onRoomFilterChange={() => {}}
      role={role}
      onRoleChange={onRoleChange}
    />
  );
}
