import React, { useState } from 'react';
import { X, Edit3, Wrench } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function PcDetailsDrawer({
  pc,
  isAdmin,
  onClose,
  onEdit,
  onAddService
}) {
  const [activeTab, setActiveTab] = useState('history');

  if (!pc) return null;

  const history = pc.serviceHistory || pc.maintenanceHistory || [];
  const problems = pc.problems || [];

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/40">
      <aside className="w-full max-w-[760px] bg-[#F5F7FA] h-full overflow-y-auto shadow-2xl border-l border-[#E2E8F0]">
        <div className="sticky top-0 z-10 bg-white border-b border-[#E2E8F0] px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs text-[#64748B]">
              Компьютеры / <span className="text-[#0F172A] font-medium">{pc.invNumber}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9]"
              aria-label="Закрыть"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-semibold text-[#0F172A]">
                {pc.invNumber} · Аудитория {pc.room}
              </h2>
              <StatusBadge status={pc.status} />
            </div>

            {isAdmin && (
              <div className="flex items-center gap-2">
                <button type="button" onClick={onEdit} className="btn-secondary">
                  <Edit3 className="w-4 h-4" />
                  Редактировать
                </button>
                <button type="button" onClick={onAddService} className="btn-primary">
                  <Wrench className="w-4 h-4" />
                  Добавить обслуживание
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
            <section className="bg-white rounded-xl border border-[#E2E8F0] p-5">
              <h3 className="text-base font-semibold text-[#0F172A] mb-4">
                Оборудование
              </h3>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div>
                  <dt className="text-[#64748B]">Инвентарный номер</dt>
                  <dd className="font-medium">{pc.invNumber}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Модель</dt>
                  <dd className="font-medium">{pc.model}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Процессор</dt>
                  <dd className="font-medium">{pc.processor || pc.cpu || '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">ОЗУ</dt>
                  <dd className="font-medium">{pc.ram || '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Накопитель</dt>
                  <dd className="font-medium">{pc.storage || '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Монитор</dt>
                  <dd className="font-medium">{pc.monitor || '—'}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[#64748B]">Серийный номер</dt>
                  <dd className="font-medium">{pc.serialNumber || '—'}</dd>
                </div>
              </dl>
            </section>

            <section className="bg-white rounded-xl border border-[#E2E8F0] p-5">
              <h3 className="text-base font-semibold text-[#0F172A] mb-4">
                Состояние
              </h3>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div>
                  <dt className="text-[#64748B]">Статус</dt>
                  <dd className="mt-1">
                    <StatusBadge status={pc.status} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Последнее обслуживание</dt>
                  <dd className="font-medium">
                    {pc.lastMaintenance || pc.lastMaintenanceDate || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Ответственный</dt>
                  <dd className="font-medium">{pc.responsible || '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Примечание</dt>
                  <dd className="font-medium">{pc.note || '—'}</dd>
                </div>
              </dl>
            </section>

            <section className="bg-white rounded-xl border border-[#E2E8F0]">
              <div className="flex border-b border-[#E2E8F0] px-4">
                {[
                  { id: 'overview', label: 'Обзор' },
                  { id: 'history', label: 'История обслуживания' },
                  { id: 'problems', label: 'Проблемы' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                      activeTab === tab.id
                        ? 'border-[#2563EB] text-[#2563EB]'
                        : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-5">
                {activeTab === 'overview' && (
                  <p className="text-sm text-[#64748B]">
                    Компьютер {pc.invNumber} установлен в аудитории {pc.room}. Текущий статус: {pc.status}.
                  </p>
                )}

                {activeTab === 'history' && (
                  history.length === 0 ? (
                    <div className="text-sm text-[#64748B] text-center py-6">
                      Записей об обслуживании пока нет
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-xs text-[#64748B] border-b border-[#E2E8F0]">
                            <th className="pb-2 pr-3">Дата</th>
                            <th className="pb-2 pr-3">Тип работ</th>
                            <th className="pb-2 pr-3">Исполнитель</th>
                            <th className="pb-2 pr-3">Описание</th>
                            <th className="pb-2">Статус</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {history.map((item, idx) => (
                            <tr key={item.id || `${item.date}-${idx}`}>
                              <td className="py-2.5 pr-3 whitespace-nowrap">{item.date}</td>
                              <td className="py-2.5 pr-3">{item.workType || item.type}</td>
                              <td className="py-2.5 pr-3">{item.executor}</td>
                              <td className="py-2.5 pr-3 text-[#475569]">{item.description}</td>
                              <td className="py-2.5">
                                <span className="inline-flex px-2 py-0.5 rounded-full text-xs bg-[#F1F5F9] text-[#334155]">
                                  {item.status || 'Выполнено'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                )}

                {activeTab === 'problems' && (
                  problems.length === 0 ? (
                    <div className="text-sm text-[#64748B] text-center py-6">
                      Активных проблем не зафиксировано
                    </div>
                  ) : (
                    <ul className="space-y-2 text-sm">
                      {problems.map((pr, idx) => (
                        <li key={idx} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                          {typeof pr === 'string' ? pr : pr.description || pr.title}
                        </li>
                      ))}
                    </ul>
                  )
                )}
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="bg-white rounded-xl border border-[#E2E8F0] p-5">
              <h3 className="text-base font-semibold text-[#0F172A] mb-4">
                Сводка
              </h3>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-[#64748B]">Дата ввода</dt>
                  <dd className="font-medium">{pc.commissionDate || '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Гарантия</dt>
                  <dd className="font-medium">{pc.warranty || '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Стоимость ремонта</dt>
                  <dd className="font-medium">
                    {pc.repairCost ? `${pc.repairCost.toLocaleString('ru-RU')} ₽` : '0 ₽'}
                  </dd>
                </div>
              </dl>
            </section>
          </aside>
        </div>
      </aside>
    </div>
  );
}
