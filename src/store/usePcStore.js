import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  mockComputers,
  STATUS,
  STATUS_TRANSITIONS,
  SERVICE_TYPES
} from '../data/mockComputers.js';

const STORAGE_KEY = 'uchet-pk-state-v1';

export const ALLOWED_TRANSITIONS = {
  [STATUS?.IN_WORK || 'В работе']: [
    STATUS?.NEEDS_REPAIR || 'Требует ремонта',
    STATUS?.DECOMMISSIONED || 'Списано'
  ],
  [STATUS?.NEEDS_REPAIR || 'Требует ремонта']: [
    STATUS?.IN_SERVICE || 'На обслуживании',
    STATUS?.DECOMMISSIONED || 'Списано'
  ],
  [STATUS?.IN_SERVICE || 'На обслуживании']: [
    STATUS?.IN_WORK || 'В работе',
    STATUS?.NEEDS_REPAIR || 'Требует ремонта'
  ],
  [STATUS?.DECOMMISSIONED || 'Списано']: []
};

function normalizePc(pc, index = 0) {
  const history =
    pc.serviceHistory ||
    pc.maintenanceHistory ||
    pc.history ||
    [];

  return {
    ...pc,
    id: pc.id || pc.invNumber || `pc-${index + 1}`,
    invNumber: pc.invNumber || pc.inventoryNumber || `ПК-${1040 + index}`,
    room: String(pc.room || pc.classroom || pc.audience || '203'),
    model: pc.model || 'Не указана',
    processor: pc.processor || pc.cpu || 'Не указан',
    cpu: pc.cpu || pc.processor || 'Не указан',
    ram: String(pc.ram || pc.memory || '16 ГБ'),
    storage: pc.storage || '512 ГБ SSD',
    monitor: pc.monitor || '24" IPS',
    serialNumber: pc.serialNumber || pc.serial || `SN-${1000 + index}`,
    status: pc.status || 'В работе',
    lastMaintenance:
      pc.lastMaintenance ||
      pc.lastMaintenanceDate ||
      pc.lastService ||
      '—',
    lastMaintenanceDate:
      pc.lastMaintenanceDate ||
      pc.lastMaintenance ||
      pc.lastService ||
      '—',
    responsible: pc.responsible || 'Системный администратор',
    note: pc.note || '',
    commissionDate: pc.commissionDate || '01.09.2023',
    warranty: pc.warranty || 'до 01.09.2026',
    repairCost: pc.repairCost ?? 0,
    problems: Array.isArray(pc.problems) ? pc.problems : [],
    serviceHistory: Array.isArray(history) ? history : [],
    maintenanceHistory: Array.isArray(history) ? history : []
  };
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.computers) && parsed.computers.length > 0) {
        return {
          computers: parsed.computers.map(normalizePc),
          role: parsed.role === 'staff' ? 'staff' : 'admin'
        };
      }
    }
  } catch (e) {
    console.warn('Не удалось прочитать состояние из localStorage, используем моковые данные.', e);
  }

  return {
    computers: (Array.isArray(mockComputers) ? mockComputers : []).map(normalizePc),
    role: 'admin'
  };
}

function persist(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (e) {
    console.warn('Ошибка записи в localStorage:', e);
    return { ok: false };
  }
}

export function usePcStore() {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    persist(state);
  }, [state]);

  const isAdmin = state.role === 'admin';

  const setRole = useCallback((role) => {
    setState((prev) => ({
      ...prev,
      role: role === 'staff' ? 'staff' : 'admin'
    }));
  }, []);

  const getComputerById = useCallback(
    (pcId) => state.computers.find((c) => c.id === pcId) || null,
    [state.computers]
  );

  const changePcStatus = useCallback((pcId, newStatus) => {
    let result = { ok: true };

    setState((prev) => {
      const idx = prev.computers.findIndex((c) => c.id === pcId);
      if (idx === -1) {
        result = { ok: false, code: 404, error: 'Компьютер не найден' };
        return prev;
      }

      const pc = prev.computers[idx];
      if (pc.status === newStatus) {
        return prev;
      }

      const allowed = ALLOWED_TRANSITIONS[pc.status] || [];
      if (pc.status === 'Списано') {
        result = {
          ok: false,
          code: 400,
          error: 'Из статуса «Списано» возврат в другие статусы запрещён'
        };
        return prev;
      }
      if (!allowed.includes(newStatus)) {
        result = {
          ok: false,
          code: 400,
          error: `Переход «${pc.status} → ${newStatus}» недопустим`
        };
        return prev;
      }

      const nextComputers = prev.computers.map((item) =>
        item.id === pcId ? { ...item, status: newStatus } : item
      );
      const nextState = { ...prev, computers: nextComputers };
      const saved = persist(nextState);
      if (!saved.ok) {
        result = {
          ok: false,
          code: 500,
          error: 'Не удалось сохранить изменения. Попробуйте позже'
        };
        return prev;
      }

      return nextState;
    });

    return result;
  }, []);

  const addServiceRecord = useCallback((pcId, payload) => {
    const date = (payload?.date || '').trim();
    const workType = (payload?.workType || payload?.type || '').trim();
    const executor = (payload?.executor || '').trim();
    const description = (payload?.description || '').trim();
    const rawCost = payload?.cost;
    const cost = rawCost === '' || rawCost === undefined || rawCost === null
      ? 0
      : Number(rawCost);
    const recordStatus = payload?.status || 'Запланировано';

    if (!date || !workType || !executor || !description || Number.isNaN(cost) || cost < 0) {
      return {
        ok: false,
        code: 400,
        error: 'Проверьте заполнение обязательных полей и корректность стоимости'
      };
    }

    let result = { ok: true, code: 201 };

    setState((prev) => {
      const idx = prev.computers.findIndex((c) => c.id === pcId);
      if (idx === -1) {
        result = { ok: false, code: 404, error: 'Компьютер не найден' };
        return prev;
      }

      const pc = prev.computers[idx];
      const newRecord = {
        id: `srv-${Date.now()}`,
        date,
        workType,
        executor,
        description,
        cost,
        status: recordStatus
      };

      const nextHistory = [newRecord, ...(pc.serviceHistory || [])];

      let nextStatus = pc.status;
      if (pc.status !== 'Списано') {
        const wt = workType.toLowerCase();
        if (
          recordStatus === 'Выполнено' &&
          pc.status === 'На обслуживании'
        ) {
          nextStatus = 'В работе';
        } else if (
          (wt.includes('ремонт') || wt.includes('замена')) &&
          (pc.status === 'В работе' || pc.status === 'Требует ремонта') &&
          recordStatus !== 'Выполнено'
        ) {
          nextStatus = 'На обслуживании';
        } else if (pc.status === 'Требует ремонта' && recordStatus !== 'Выполнено') {
          nextStatus = 'На обслуживании';
        }
      }

      const updatedPc = {
        ...pc,
        status: nextStatus,
        lastMaintenance: date,
        lastMaintenanceDate: date,
        lastService: date,
        repairCost: (pc.repairCost || 0) + cost,
        serviceHistory: nextHistory,
        maintenanceHistory: nextHistory
      };

      const nextComputers = prev.computers.map((item) =>
        item.id === pcId ? updatedPc : item
      );
      const nextState = { ...prev, computers: nextComputers };
      const saved = persist(nextState);

      if (!saved.ok) {
        result = {
          ok: false,
          code: 500,
          error: 'Не удалось сохранить запись. Попробуйте позже'
        };
        return prev;
      }

      return nextState;
    });

    return result;
  }, []);

  const addComputer = useCallback((pcData) => {
    const invNumber = (pcData?.invNumber || '').trim();
    const room = String(pcData?.room || '').trim();
    const model = (pcData?.model || '').trim();

    if (!invNumber || !room || !model) {
      return {
        ok: false,
        code: 400,
        error: 'Обязательны поля: Инвентарный номер, Аудитория и Модель'
      };
    }

    let result = { ok: true };

    setState((prev) => {
      if (prev.computers.some((c) => c.invNumber.toLowerCase() === invNumber.toLowerCase())) {
        result = { ok: false, code: 400, error: 'ПК с таким инвентарным номером уже существует' };
        return prev;
      }

      const newPc = normalizePc(
        {
          ...pcData,
          id: `pc-${Date.now()}`,
          invNumber,
          room,
          model,
          status: 'В работе',
          serviceHistory: [],
          maintenanceHistory: [],
          problems: []
        },
        prev.computers.length
      );

      const nextState = {
        ...prev,
        computers: [newPc, ...prev.computers]
      };
      const saved = persist(nextState);
      if (!saved.ok) {
        result = { ok: false, code: 500, error: 'Не удалось сохранить компьютер. Попробуйте позже' };
        return prev;
      }
      return nextState;
    });

    return result;
  }, []);

  const updateComputer = useCallback((pcId, pcData) => {
    const invNumber = (pcData?.invNumber || '').trim();
    const room = String(pcData?.room || '').trim();
    const model = (pcData?.model || '').trim();

    if (!invNumber || !room || !model) {
      return {
        ok: false,
        code: 400,
        error: 'Обязательны поля: Инвентарный номер, Аудитория и Модель'
      };
    }

    let result = { ok: true };

    setState((prev) => {
      const idx = prev.computers.findIndex((c) => c.id === pcId);
      if (idx === -1) {
        result = { ok: false, code: 404, error: 'Компьютер не найден' };
        return prev;
      }

      const current = prev.computers[idx];
      const newStatus = pcData?.status || current.status;

      if (newStatus !== current.status) {
        const allowed = ALLOWED_TRANSITIONS[current.status] || [];
        if (current.status === 'Списано') {
          result = {
            ok: false,
            code: 400,
            error: 'Из статуса «Списано» возврат в другие статусы запрещён'
          };
          return prev;
        }
        if (!allowed.includes(newStatus)) {
          result = {
            ok: false,
            code: 400,
            error: `Переход «${current.status} → ${newStatus}» недопустим`
          };
          return prev;
        }
      }

      const updated = normalizePc(
        {
          ...current,
          ...pcData,
          invNumber,
          room,
          model,
          status: newStatus,
          lastMaintenance:
            pcData?.lastMaintenance || current.lastMaintenance || '—',
          lastMaintenanceDate:
            pcData?.lastMaintenance || current.lastMaintenanceDate || '—'
        },
        idx
      );

      const nextComputers = prev.computers.map((item) =>
        item.id === pcId ? updated : item
      );
      const nextState = { ...prev, computers: nextComputers };
      const saved = persist(nextState);
      if (!saved.ok) {
        result = { ok: false, code: 500, error: 'Не удалось сохранить изменения. Попробуйте позже' };
        return prev;
      }
      return nextState;
    });

    return result;
  }, []);

  const removeComputer = useCallback((pcId) => {
    setState((prev) => ({
      ...prev,
      computers: prev.computers.filter((c) => c.id !== pcId)
    }));
  }, []);

  const resetMock = useCallback(() => {
    const next = {
      computers: (Array.isArray(mockComputers) ? mockComputers : []).map(normalizePc),
      role: state.role
    };
    setState(next);
    persist(next);
  }, [state.role]);

  return useMemo(
    () => ({
      computers: state.computers,
      role: state.role,
      isAdmin,
      setRole,
      getComputerById,
      changePcStatus,
      addServiceRecord,
      saveMaintenance: addServiceRecord,
      addComputer,
      updateComputer,
      removeComputer,
      resetMock,
      STATUS,
      STATUS_TRANSITIONS: ALLOWED_TRANSITIONS,
      SERVICE_TYPES
    }),
    [
      state.computers,
      state.role,
      isAdmin,
      setRole,
      getComputerById,
      changePcStatus,
      addServiceRecord,
      addComputer,
      updateComputer,
      removeComputer,
      resetMock
    ]
  );
}
