import React, { useState } from 'react';
import { X } from 'lucide-react';

const DEFAULT_TYPES = [
  'профилактика',
  'замена комплектующего',
  'ремонт',
  'обновление ПО'
];

const RECORD_STATUSES = [
  'Запланировано',
  'Выполнено',
  'Требует запчастей'
];

export default function ServiceModal({ pc, onClose, onSave }) {
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    date: today,
    workType: 'профилактика',
    executor: '',
    description: '',
    cost: '',
    status: 'Выполнено'
  });
  const [error, setError] = useState('');

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      date: form.date.trim(),
      workType: form.workType,
      executor: form.executor.trim(),
      description: form.description.trim(),
      cost: form.cost === '' ? 0 : Number(form.cost),
      status: form.status
    };

    if (
      !payload.date ||
      !payload.workType ||
      !payload.executor ||
      !payload.description ||
      Number.isNaN(payload.cost) ||
      payload.cost < 0
    ) {
      setError('Проверьте заполнение обязательных полей и корректность стоимости');
      return;
    }

    const result = onSave(payload);
    if (result && result.ok === false) {
      setError(result.error || 'Не удалось сохранить запись. Попробуйте позже');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-[560px] border border-[#E2E8F0]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
          <div>
            <h3 className="text-lg font-semibold text-[#0F172A]">
              Добавить обслуживание
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              {pc?.invNumber} · Аудитория {pc?.room}
            </p>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-[#DC2626]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1">
              Дата *
            </label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => updateField('date', e.target.value)}
              className="input-base"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1">
              Тип работ *
            </label>
            <select
              value={form.workType}
              onChange={(e) => updateField('workType', e.target.value)}
              className="input-base"
            >
              {DEFAULT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1">
              Исполнитель *
            </label>
            <input
              type="text"
              value={form.executor}
              onChange={(e) => updateField('executor', e.target.value)}
              placeholder="ФИО исполнителя"
              className="input-base"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1">
              Описание *
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Что было сделано или запланировано"
              className="input-base resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1">
                Стоимость, ₽
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.cost}
                onChange={(e) => updateField('cost', e.target.value)}
                placeholder="0"
                className="input-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1">
                Статус
              </label>
              <select
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                className="input-base"
              >
                {RECORD_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Отмена
            </button>
            <button type="submit" className="btn-primary">
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
