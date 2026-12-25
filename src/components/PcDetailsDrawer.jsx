import { useState } from 'react';
import { X, Pencil, Wrench, ClipboardList } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import ServiceModal, { ServiceStatusBadge } from './ServiceModal.jsx';
import { usePcStore } from '../store/usePcStore.js';

const TABS = [
  { id: 'overview', label: 'Обзор' },
  { id: 'history', label: 'История обслуживания' },
  { id: 'problems', label: 'Проблемы' },
];

function fmtDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('ru-RU');
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <span className="text-muted">{label}</span>
      <span className="text-right font-medium text-ink">{value || '—'}</span>
    </div>
  );
}

// Боковая панель деталей ПК (720px) с затемнённым оверлеем 40%.
export default function PcDetailsDrawer({ pc, onClose, onEditComputer }) {
  const { isAdmin, addServiceRecord } = usePcStore();
  const [activeTab, setActiveTab] = useState('history'); // по умолчанию активна «История обслуживания»
  const [showServiceModal, setShowServiceModal] = useState(false);

  if (!pc) return null;

  const history = pc.serviceHistory || [];

  return (
    <div
      className="fixed inset-0 z-40"
      role="dialog"
      aria-modal="true"
      aria-label={`Детали ${pc.inventory}`}
    >
      {/* затемнение фона 40% */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* Панель 720px справа */}
      <aside className="absolute right-0 top-0 flex h-full w-[720px] max-w-full flex-col border-l border-line bg-background shadow-2xl">
        {/* Шапка: хлебные крошки + крестик */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-line bg-surface px-6">
          <nav className="text-sm text-muted" aria-label="Хлебные крошки">
            <button type="button" onClick={onClose} className="hover:text-primary">
              Компьютеры
            </button>
            <span className="mx-2 text-line">/</span>
            <span className="font-medium text-ink">{pc.inventory}</span>
          </nav>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg p-2 text-muted transition-colors hover:bg-background hover:text-ink"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Заголовок + badge + кнопки действий */}
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-ink">
                {pc.inventory} · Аудитория {pc.room}
              </h2>
              <div className="mt-2">
                <StatusBadge status={pc.status} />
              </div>
            </div>
            {isAdmin && (
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onEditComputer && onEditComputer(pc)}
                >
                  <Pencil size={16} />
                  Редактировать
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setShowServiceModal(true)}
                >
                  <Wrench size={16} />
                  Добавить обслуживание
                </button>
              </div>
            )}
          </div>

          {/* Две колонки */}
          <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-4">
            {/* Левая колонка */}
            <div className="grid gap-4">
              <section className="rounded-xl border border-line bg-surface p-6">
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">
                  Оборудование
                </h3>
                <InfoRow label="Модель" value={pc.model} />
                <InfoRow label="Инв. №" value={pc.inventory} />
                <InfoRow label="Процессор" value={pc.cpu} />
                <InfoRow label="ОЗУ" value={pc.ram} />
                <InfoRow label="Накопитель" value={pc.storage} />
                <InfoRow label="Монитор" value={pc.monitor} />
                <InfoRow label="Серийный номер" value={pc.serialNumber} />
              </section>

              <section className="rounded-xl border border-line bg-surface p-6">
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">
                  Состояние
                </h3>
                <div className="flex items-start justify-between gap-4 py-2 text-sm">
                  <span className="text-muted">Статус</span>
                  <StatusBadge status={pc.status} />
                </div>
                <InfoRow label="Последнее обслуживание" value={fmtDate(pc.lastService)} />
                <InfoRow label="Ответственный" value={pc.responsible} />
                <InfoRow label="Примечание" value={pc.note} />
              </section>

              {/* Вкладки */}
              <section className="rounded-xl border border-line bg-surface">
                <div className="flex gap-2 border-b border-line px-6 pt-4">
                  {TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`-mb-px rounded-t-lg border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                        activeTab === tab.id
                          ? 'border-primary text-primary'
                          : 'border-transparent text-muted hover:text-ink'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="p-6">
                  {activeTab === 'overview' && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-lg border border-line bg-background p-4">
                        <div className="text-xs text-muted">Аудитория</div>
                        <div className="mt-1 text-lg font-semibold text-ink">{pc.room}</div>
                      </div>
                      <div className="rounded-lg border border-line bg-background p-4">
                        <div className="text-xs text-muted">Записей об обслуживании</div>
                        <div className="mt-1 text-lg font-semibold text-ink">{history.length}</div>
                      </div>
                      <div className="rounded-lg border border-line bg-background p-4 sm:col-span-2">
                        <div className="text-xs text-muted">Краткая сводка</div>
                        <p className="mt-1 text-sm text-ink">
                          {pc.model}, {pc.cpu}, {pc.ram}. Ответственный: {pc.responsible || '—'}.
                        </p>
                      </div>
                    </div>
                  )}

                  {activeTab === 'history' &&
                    (history.length === 0 ? (
                      <div className="flex flex-col items-center gap-2 py-8 text-center">
                        <ClipboardList size={32} className="text-muted" />
                        <p className="text-sm text-muted">Записей об обслуживании пока нет</p>
                      </div>
                    ) : (
                      <div className="-mx-6 overflow-x-auto">
                        <table className="w-full min-w-[560px] text-left text-sm">
                          <thead>
                            <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                              <th className="px-6 py-2 font-medium">Дата</th>
                              <th className="px-4 py-2 font-medium">Тип работ</th>
                              <th className="px-4 py-2 font-medium">Исполнитель</th>
                              <th className="px-4 py-2 font-medium">Описание</th>
                              <th className="px-6 py-2 font-medium">Статус</th>
                            </tr>
                          </thead>
                          <tbody>
                            {[...history]
                              .sort((a, b) => (a.date < b.date ? 1 : -1))
                              .map((rec) => (
                                <tr key={rec.id} className="border-b border-line last:border-0">
                                  <td className="px-6 py-3 align-top whitespace-nowrap text-ink">
                                    {fmtDate(rec.date)}
                                  </td>
                                  <td className="px-4 py-3 align-top text-ink">{rec.type}</td>
                                  <td className="px-4 py-3 align-top text-ink">
                                    {rec.performer || '—'}
                                  </td>
                                  <td className="px-4 py-3 align-top text-muted">
                                    {rec.description || '—'}
                                  </td>
                                  <td className="px-6 py-3 align-top">
                                    <ServiceStatusBadge status={rec.status || 'Выполнено'} />
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    ))}

                  {activeTab === 'problems' && (
                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                      <ClipboardList size={32} className="text-muted" />
                      <p className="text-sm text-muted">
                        Активных проблем не зафиксировано. Раздел будет дополнен в следующих
                        итерациях.
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Правая колонка: Сводка (320px) */}
            <aside className="rounded-xl border border-line bg-surface p-6">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">
                Сводка
              </h3>
              <InfoRow label="Дата ввода в эксплуатацию" value={fmtDate(pc.purchaseDate)} />
              <InfoRow label="Гарантия" value={pc.warranty ? fmtDate(pc.warranty) : '—'} />
              <InfoRow
                label="Стоимость ремонта"
                value={
                  typeof pc.repairCost === 'number'
                    ? `${pc.repairCost.toLocaleString('ru-RU')} ₽`
                    : '—'
                }
              />
            </aside>
          </div>
        </div>
      </aside>

      {/* Вложенное модальное окно добавления обслуживания */}
      {showServiceModal && (
        <ServiceModal
          pc={pc}
          onClose={() => setShowServiceModal(false)}
          onSave={(pcId, record) => addServiceRecord(pcId, record)}
        />
      )}
    </div>
  );
}
