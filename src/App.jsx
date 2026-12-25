import React, { useMemo, useState } from 'react';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import PcTable from './components/PcTable';
import PcDetailsDrawer from './components/PcDetailsDrawer';
import PcEditDrawer from './components/PcEditDrawer';
import ServiceModal from './components/ServiceModal';
import { usePcStore } from './store/usePcStore';

export default function App() {
  const {
    computers,
    role,
    isAdmin,
    setRole,
    getComputerById,
    addServiceRecord,
    addComputer,
    updateComputer
  } = usePcStore();

  const [activeSection, setActiveSection] = useState('computers');
  const [detailsPcId, setDetailsPcId] = useState(null);
  const [editState, setEditState] = useState(null);
  const [servicePcId, setServicePcId] = useState(null);
  const [toast, setToast] = useState(null);

  const detailsPc = useMemo(
    () => (detailsPcId ? getComputerById(detailsPcId) : null),
    [detailsPcId, getComputerById]
  );

  const servicePc = useMemo(
    () => (servicePcId ? getComputerById(servicePcId) : null),
    [servicePcId, getComputerById]
  );

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleOpenDetails = (pc) => {
    if (!pc) return;
    setDetailsPcId(pc.id);
  };

  const handleAddComputer = () => {
    if (!isAdmin) return;
    setEditState({ mode: 'add', pc: null });
  };

  const handleEditComputer = (pc) => {
    if (!isAdmin) return;
    const target = pc || detailsPc;
    if (!target) return;
    setEditState({ mode: 'edit', pc: target });
  };

  const handleAddService = (pc) => {
    if (!isAdmin) return;
    const target = pc || detailsPc;
    if (!target) return;
    setServicePcId(target.id);
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] text-[#0F172A] font-sans">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        role={role}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          title={
            activeSection === 'computers'
              ? 'Компьютеры'
              : activeSection === 'maintenance'
              ? 'Обслуживание'
              : activeSection === 'problems'
              ? 'Проблемы'
              : activeSection === 'reports'
              ? 'Отчёты'
              : 'Настройки'
          }
          role={role}
          onRoleChange={setRole}
        />

        <main className="flex-1 p-6 overflow-auto">
          {activeSection === 'computers' ? (
            <PcTable
              computers={computers}
              role={role}
              isAdmin={isAdmin}
              onOpenDetails={handleOpenDetails}
              onAddComputer={handleAddComputer}
              onEditComputer={handleEditComputer}
              onAddService={handleAddService}
              onExport={() => showToast('Экспорт списка ПК выполнен (демо)', 'success')}
            />
          ) : (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center">
              <h2 className="text-lg font-semibold mb-2">Раздел «{activeSection}»</h2>
              <p className="text-sm text-[#64748B]">
                В прототипе основной рабочий экран — «Компьютеры». Перейдите в него для работы со списком и обслуживанием.
              </p>
              <button
                type="button"
                onClick={() => setActiveSection('computers')}
                className="mt-4 btn-primary"
              >
                Перейти к компьютерам
              </button>
            </div>
          )}
        </main>
      </div>

      {detailsPc && (
        <PcDetailsDrawer
          pc={detailsPc}
          isAdmin={isAdmin}
          onClose={() => setDetailsPcId(null)}
          onEdit={() => handleEditComputer(detailsPc)}
          onAddService={() => handleAddService(detailsPc)}
        />
      )}

      {editState && (
        <PcEditDrawer
          mode={editState.mode}
          pc={editState.pc}
          onClose={() => setEditState(null)}
          onSave={(formData) => {
            const res =
              editState.mode === 'add'
                ? addComputer(formData)
                : updateComputer(editState.pc.id, formData);

            if (!res.ok) return res;

            showToast(
              editState.mode === 'add'
                ? 'Компьютер добавлен'
                : 'Данные компьютера сохранены',
              'success'
            );
            setEditState(null);
            return res;
          }}
        />
      )}

      {servicePc && (
        <ServiceModal
          pc={servicePc}
          onClose={() => setServicePcId(null)}
          onSave={(payload) => {
            const res = addServiceRecord(servicePc.id, payload);
            if (res.ok) {
              showToast('Запись об обслуживании добавлена', 'success');
              setServicePcId(null);
            }
            return res;
          }}
        />
      )}

      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[60] px-4 py-3 rounded-lg shadow-lg text-sm font-medium ${
            toast.type === 'error'
              ? 'bg-[#DC2626] text-white'
              : 'bg-[#16A34A] text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
