import React, { useState } from 'react';
import { X } from 'lucide-react';

const ROOMS = ['101', '102', '203', '305'];

const ALLOWED_TRANSITIONS = {
  'В работе': ['В работе', 'Требует ремонта', 'Списано'],
  'Требует ремонта': ['Требует ремонта', 'На обслуживании', 'Списано'],
  'На обслуживании': ['На обслуживании', 'В работе', 'Требует ремонта'],
  'Списано': ['Списано']
};

export default function PcEditDrawer({ mode, pc, onClose, onSave }) {
  const isEdit = mode === 'edit';

  const [form, setForm] = useState({
    invNumber: pc?.invNumber || '',
    room: pc?.room || '203',
    model: pc?.model || '',
    processor: pc?.processor || pc?.cpu || '',
    ram: pc?.ram || '16 ГБ',
    storage: pc?.storage || '512 ГБ SSD',
    status: pc?.status || 'В работе',
    responsible: pc?.responsible || 'Системный администратор',
    lastMaintenance: pc?.lastMaintenance || pc?.lastMaintenanceDate || '',
    note: pc?.note || ''
  });
  const [error, setError] = useState('');

  const availableStatuses = isEdit
    ? ALLOWED_TRANSITIONS[pc?.status || 'В работе'] || ['В работе']
    : ['В работе'];

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const invNumber = form.invNumber.trim();
    const model = form.model.trim();

    if (!invNumber || !form.room || !model) {
      setError('Обязательны поля: Инвентарный номер, Аудитория и Модель');
      return;
    }

    if (isEdit && pc?.status === 'Списано' && form.status !== 'Списано') {
      setError('Из статуса «Списано» возврат в другие статусы запрещён');
      return;
    }

    const payload = {
      ...form,
      invNumber,
      model,
      processor: form.processor.trim(),
      cpu: form.processor.trim(),
      responsible: form.responsible.trim(),
      lastMaintenance: form.lastMaintenance || '—',
      lastMaintenanceDate: form.lastMaintenance || '—'
    };

    const res = onSave(payload);
    if (res && res.ok === false) {
      setError(res.error || 'Не удалось сохранить данные');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <aside className="w-full max-w-[480px] bg-white h-full overflow-y-auto shadow-2xl border-l border-[#E2E8F0]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
          <h3 className="text-lg font-semibold text-[#0F172A]">
            {isEdit ? `Редактировать ${pc?.invNumber}` : 'Добавить ПК'}
          </h3>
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
            <label className="block text-sm font-medium mb-1">Инвентарный номер *</label>
            <input
              type="text"
              value={form.invNumber}
              onChange={(e) => updateField('invNumber', e.target.value)}
              placeholder="ПК-1042"
              className="input-base"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Аудитория *</label>
            <select
              value={form.room}
              onChange={(e) => updateField('room', e.target.value)}
              className="input-base"
            >
              {ROOMS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Модель *</label>
            <input
              type="text"
              value={form.model}
              onChange={(e) => updateField('model', e.target.value)}
              placeholder="Dell OptiPlex 7090"
              className="input-base"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Процессор</label>
              <input
                type="text"
                value={form.processor}
                onChange={(e) => updateField('processor', e.target.value)}
                placeholder="Intel Core i5"
                className="input-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">ОЗУ, ГБ</label>
              <input
                type="text"
                value={form.ram}
                onChange={(e) => updateField('ram', e.target.value)}
                placeholder="16 ГБ"
                className="input-base"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Накопитель</label>
            <input
              type="text"
              value={form.storage}
              onChange={(e) => updateField('storage', e.target.value)}
              placeholder="512 ГБ SSD"
              className="input-base"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Статус</label>
            <select
              value={form.status}
              onChange={(e) => updateField('status', e.target.value)}
              className="input-base"
            >
              {availableStatuses.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            {isEdit && pc?.status === 'Списано' && (
              <p className="mt-1 text-xs text-[#DC2626]">
                Из статуса «Списано» возврат в другие статусы запрещён
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Ответственный</label>
            <input
              type="text"
              value={form.responsible}
              onChange={(e) => updateField('responsible', e.target.value)}
              placeholder="ФИО ответственного"
              className="input-base"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Дата последнего обслуживания</label>
            <input
              type="date"
              value={form.lastMaintenance === '—' ? '' : form.lastMaintenance}
              onChange={(e) => updateField('lastMaintenance', e.target.value)}
              className="input-base"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Примечание</label>
            <textarea
              rows={3}
              value={form.note}
              onChange={(e) => updateField('note', e.target.value)}
              placeholder="Дополнительная информация"
              className="input-base resize-none"
            />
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
      </aside>
    </div>
  );
}
