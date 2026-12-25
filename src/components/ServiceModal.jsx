import { useState } from 'react';
import { X } from 'lucide-react';
import { SERVICE_TYPES } from '../data/mockComputers.js';

// Статусы записи об обслуживании (для вкладки «История обслуживания»)
export const SERVICE_STATUSES = ['Запланировано', 'Выполнено', 'Требует запчастей'];

const SERVICE_STATUS_STYLES = {
  'Запланировано': 'bg-blue-50 text-primary border-blue-200',
  'Выполнено': 'bg-green-50 text-success border-green-200',
  'Требует запчастей': 'bg-amber-50 text-warning border-amber-200',
};

export function ServiceStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${
        SERVICE_STATUS_STYLES[status] || 'bg-slate-100 text-muted border-line'
      }`}
    >
      {status || '—'}
    </span>
  );
}

// Модальное окно добавления обслуживания (560px).
// Полная валидация — на следующей итерации; здесь сохранение через addServiceRecord.
export default function ServiceModal({ pc, onClose, onSave }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    type: SERVICE_TYPES[0],
    performer: '',
    description: '',
    cost: '',
    status: 'Запланировано',
  });

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = () => {
    const record = {
      date: form.date,
      type: form.type,
      performer: form.performer.trim(),
      description: form.description.trim(),
      cost: Number(form.cost) || 0,
      status: form.status,
    };
    onSave(pc.id, record);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Добавить обслуживание"
    >
      {/* затемнение фона 40% */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative w-[560px] max-w-full rounded-xl border border-line bg-surface shadow-xl">
        <div className="flex h-16 items-center justify-between border-b border-line px-6">
          <h3 className="text-base font-semibold text-ink">Добавить обслуживание</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg p-2 text-muted transition-colors hover:bg-background hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-4 p-6">
          <div className="grid grid-cols-2 gap-4">
            <label className="grid gap-2 text-sm">
              <span className="font-medium text-ink">Дата *</span>
              <input
                type="date"
                value={form.date}
                onChange={setField('date')}
                className="input-base"
              />
            </label>
            <label className="grid gap-2 text-sm">
              <span className="font-medium text-ink">Тип работ *</span>
              <select value={form.type} onChange={setField('type')} className="input-base bg-surface">
                {SERVICE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="grid gap-2 text-sm">
            <span className="font-medium text-ink">Исполнитель *</span>
            <input
              type="text"
              value={form.performer}
              onChange={setField('performer')}
              placeholder="ФИО исполнителя"
              className="input-base"
            />
          </label>

          <label className="grid gap-2 text-sm">
            <span className="font-medium text-ink">Описание *</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={setField('description')}
              placeholder="Что было выполнено"
              className="input-base resize-y"
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="grid gap-2 text-sm">
              <span className="font-medium text-ink">Стоимость, ₽</span>
              <input
                type="number"
                min={0}
                value={form.cost}
                onChange={setField('cost')}
                placeholder="0"
                className="input-base"
              />
            </label>
            <label className="grid gap-2 text-sm">
              <span className="font-medium text-ink">Статус</span>
              <select
                value={form.status}
                onChange={setField('status')}
                className="input-base bg-surface"
              >
                {SERVICE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <button type="button" onClick={onClose} className="btn-secondary">
            Отмена
          </button>
          <button type="button" onClick={handleSubmit} className="btn-primary">
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
}
