import { useState } from 'react';
import Sidebar from './components/layout/Sidebar.jsx';
import Topbar from './components/layout/Topbar.jsx';
import PcTable from './components/PcTable.jsx';
import PcDetailsDrawer from './components/PcDetailsDrawer.jsx';
import { usePcStore, getComputerById } from './store/usePcStore.js';

export default function App() {
  const { role, setRole } = usePcStore();
  const [detailsPcId, setDetailsPcId] = useState(null);

  // Держим id, а не объект — панель всегда показывает актуальные данные
  // (например, обновлённую историю после добавления обслуживания).
  const detailsPc = detailsPcId ? getComputerById(detailsPcId) : null;

  const handleOpenDetails = (pc) => {
    setDetailsPcId(pc.id);
  };
  const handleAddComputer = () => {
    console.info('Форма добавления ПК будет на следующем шаге');
  };
  const handleEditComputer = (pc) => {
    console.info('Редактирование ПК:', pc.inventory);
  };
  const handleAddService = (pc) => {
    console.info('Добавление обслуживания для ПК:', pc.inventory);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background font-sans text-ink">
      <Sidebar activeSection="computers" onNavigate={() => {}} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarHolder role={role} onRoleChange={setRole} />

        {/* Главный экран «Компьютеры» */}
        <main className="flex-1 overflow-y-auto p-6">
          <PcTable
            onOpenDetails={handleOpenDetails}
            onAddComputer={handleAddComputer}
            onEditComputer={handleEditComputer}
            onAddService={handleAddService}
          />
        </main>
      </div>

      {/* Панель деталей ПК (720px) */}
      {detailsPc && (
        <PcDetailsDrawer
          pc={detailsPc}
          onClose={() => setDetailsPcId(null)}
          onEditComputer={handleEditComputer}
        />
      )}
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
