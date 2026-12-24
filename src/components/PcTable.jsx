import { useEffect, useMemo, useRef, useState } from 'react';
import { MoreHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import { usePcStore } from '../store/usePcStore.js';
import { STATUS, STATUS_LIST, ROOMS } from '../data/mockComputers.js';

const PAGE_SIZE = 10;

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' });
}

function isWithinLastMonth(iso) {
  if (!iso) return false;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  const monthAgo = new Date();
  monthAgo.setMonth(monthAgo.getMonth() - 1);
  return d >= monthAgo;
}

function RowActionsMenu({ pc, onOpenDetails, onEdit, onAddService }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={`Действия для ${pc.inventory}`}
        className="btn h-8 w-8 border-transparent bg-transparent px-0 text-muted hover:bg-slate-100 hover:text-ink"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <div
          className="absolute right-0 top-9 z-20 w-48 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="flex w-full items-center px-3 py-2 text-left text-sm text-ink hover:bg-slate-50"
            onClick={() => {
              setOpen(false);
              onOpenDetails(pc);
            }}
          >
            Открыть
          </button>
          {onEdit && (
            <button
              type="button"
              className="flex w-full items-center px-3 py-2 text-left text-sm text-ink hover:bg-slate-50"
              onClick={() => {
                setOpen(false);
                onEdit(pc);
              }}
            >
              Редактировать
            </button>
          )}
          {onAddService && (
            <button
              type="button"
              className="flex w-full items-center px-3 py-2 text-left text-sm text-ink hover:bg-slate-50"
              onClick={() => {
                setOpen(false);
                onAddService(pc);
              }}
            >
              Добавить обслуживание
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function PcTable({
  onOpenDetails,
  onAddComputer,
  onEditComputer,
  onAddService,
}) {
  const { computers, isAdmin } = usePcStore();

  const [search, setSearch] = useState('');
  const [roomFilter, setRoomFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [page, setPage] = useState(1);

  // Статус «Списано» доступен только администратору.
  const visibleStatuses = useMemo(
    () => (isAdmin ? STATUS_LIST : STATUS_LIST.filter((s) => s !== STATUS.WRITTEN_OFF)),
    [isAdmin],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return computers.filter((pc) => {
      if (q) {
        const haystack = [pc.inventory, pc.model, pc.responsible]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (roomFilter !== 'all' && pc.room !== roomFilter) return false;
      if (statusFilter !== 'all') {
        if (statusFilter === STATUS.WRITTEN_OFF && !isAdmin) return false;
        if (pc.status !== statusFilter) return false;
      }
      if (serviceFilter === 'recent' && !isWithinLastMonth(pc.lastService)) return false;
      if (serviceFilter === 'old' && isWithinLastMonth(pc.lastService)) return false;
      return true;
    });
  }, [computers, search, roomFilter, statusFilter, serviceFilter, isAdmin]);

  // При изменении фильтров возвращаемся на первую страницу.
  useEffect(() => {
    setPage(1);
  }, [search, roomFilter, statusFilter, serviceFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(start, start + PAGE_SIZE);
  const rangeFrom = filtered.length === 0 ? 0 : start + 1;
  const rangeTo = Math.min(start + PAGE_SIZE, filtered.length);

  const resetFilters = () => {
    setSearch('');
    setRoomFilter('all');
    setStatusFilter('all');
    setServiceFilter('all');
  };

  const selectedPc = computers.find((pc) => pc.id === selectedId) || null;

  return (
    <div className="flex flex-col gap-4">
      {/* Панель инструментов */}
      <div className="flex flex-wrap items-center gap-2">
        {isAdmin && (
          <>
            <button type="button" className="btn-primary" onClick={onAddComputer}>
              Добавить ПК
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={!selectedPc}
              onClick={() => selectedPc && onEditComputer?.(selectedPc)}
            >
              Редактировать
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={!selectedPc}
              onClick={() => selectedPc && onAddService?.(selectedPc)}
            >
              Добавить обслуживание
            </button>
          </>
        )}
        <button
          type="button"
          className="btn-secondary ml-auto"
          onClick={() => {
            const header = ['Инв. №', 'Аудитория', 'Модель', 'Процессор', 'ОЗУ', 'Статус', 'Последнее обслуживание', 'Ответственный'];
            const rows = filtered.map((pc) => [
              pc.inventory,
              pc.room,
              pc.model,
              pc.cpu,
              pc.ram,
              pc.status,
              pc.lastService || '',
              pc.responsible,
            ]);
            const csv = [header, ...rows]
              .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';'))
              .join('\n');
            const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'computerz.csv';
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          Экспорт
        </button>
      </div>

      {/* Панель фильтров */}
      <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            className="input-base w-64"
            placeholder="Поиск по инв. №, модели, ответственному"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Поиск"
          />
          <select
            className="input-base"
            value={roomFilter}
            onChange={(e) => setRoomFilter(e.target.value)}
            aria-label="Компьютерный класс"
          >
            <option value="all">Компьютерный класс: все</option>
            {ROOMS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <select
            className="input-base"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Статус"
          >
            <option value="all">Статус: все</option>
            {visibleStatuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            className="input-base"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            aria-label="Последнее обслуживание"
          >
            <option value="all">Последнее обслуживание: все</option>
            <option value="recent">За последний месяц</option>
            <option value="old">Старше месяца</option>
          </select>
          <button type="button" className="btn-secondary" onClick={resetFilters}>
            Сбросить
          </button>
        </div>
      </div>

      {/* Таблица */}
      <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-card">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-slate-50 text-xs uppercase tracking-wide text-muted">
              <th className="px-4 py-3 font-medium">Инв. №</th>
              <th className="px-4 py-3 font-medium">Аудитория</th>
              <th className="px-4 py-3 font-medium">Модель</th>
              <th className="px-4 py-3 font-medium">Процессор</th>
              <th className="px-4 py-3 font-medium">ОЗУ</th>
              <th className="px-4 py-3 font-medium">Статус</th>
              <th className="px-4 py-3 font-medium">Последнее обслуживание</th>
              <th className="px-4 py-3 font-medium">Ответственный</th>
              <th className="w-12 px-4 py-3" aria-label="Действия" />
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-sm text-muted">
                  Компьютеры не найдены. Измените условия поиска или фильтры.
                </td>
              </tr>
            ) : (
              pageRows.map((pc) => {
                const active = pc.id === selectedId;
                return (
                  <tr
                    key={pc.id}
                    onClick={() => setSelectedId(pc.id)}
                    onDoubleClick={() => onOpenDetails?.(pc)}
                    className={`cursor-pointer border-b border-line last:border-b-0 transition-colors ${
                      active ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-ink">{pc.inventory}</td>
                    <td className="px-4 py-3 text-ink">{pc.room}</td>
                    <td className="px-4 py-3 text-ink">{pc.model}</td>
                    <td className="px-4 py-3 text-muted">{pc.cpu}</td>
                    <td className="px-4 py-3 text-muted">{pc.ram}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={pc.status} />
                    </td>
                    <td className="px-4 py-3 text-muted">{formatDate(pc.lastService)}</td>
                    <td className="px-4 py-3 text-ink">{pc.responsible}</td>
                    <td className="px-2 py-3 text-right">
                      <RowActionsMenu
                        pc={pc}
                        onOpenDetails={(p) => onOpenDetails?.(p)}
                        onEdit={isAdmin ? (p) => onEditComputer?.(p) : null}
                        onAddService={isAdmin ? (p) => onAddService?.(p) : null}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Пагинация */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3">
          <span className="text-sm text-muted">
            Показано {rangeFrom}–{rangeTo} из {filtered.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="btn-secondary h-8 w-8 px-0"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Предыдущая страница"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                className={`h-8 min-w-8 rounded-lg border px-2 text-sm font-medium transition-colors ${
                  p === safePage
                    ? 'border-primary bg-primary text-white'
                    : 'border-line bg-surface text-ink hover:bg-slate-50'
                }`}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              className="btn-secondary h-8 w-8 px-0"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Следующая страница"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
