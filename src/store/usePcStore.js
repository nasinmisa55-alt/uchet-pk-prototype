import { useCallback, useEffect, useMemo, useState } from 'react';
import { mockComputers, STATUS, STATUS_TRANSITIONS } from '../data/mockComputers.js';

const STORAGE_KEY = 'uchet-pk-state-v1';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.computers) && parsed.computers.length > 0) {
        return {
          computers: parsed.computers,
          role: parsed.role === 'staff' ? 'staff' : 'admin',
        };
      }
    }
  } catch (e) {
    console.warn('Не удалось прочитать состояние из localStorage, используем моковые данные.', e);
  }
  return { computers: mockComputers, role: 'admin' };
}

function persist(state) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ computers: state.computers, role: state.role }),
    );
  } catch (e) {
    console.warn('Не удалось сохранить состояние в localStorage.', e);
  }
}

let idCounter = Date.now();
function nextId(prefix) {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

// Простой стор на React hooks + контекст-подписчики (без внешних библиотек).
// Хранит список ПК и историю обслуживания; синхронизируется с localStorage.
const listeners = new Set();

let storeState = null;

function getStoreState() {
  if (!storeState) {
    storeState = loadInitialState();
  }
  return storeState;
}

function setStoreState(partial) {
  storeState = { ...getStoreState(), ...partial };
  persist(storeState);
  listeners.forEach((fn) => fn());
}

export function usePcStore() {
  const [, forceRender] = useState(0);

  useEffect(() => {
    const listener = () => forceRender((n) => n + 1);
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, []);

  const state = getStoreState();

  const addComputer = useCallback((data) => {
    const pc = {
      id: nextId('pc'),
      serviceHistory: [],
      lastService: null,
      ...data,
      status: data.status || STATUS.IN_WORK,
    };
    setStoreState({ computers: [...getStoreState().computers, pc] });
    return pc;
  }, []);

  const updateComputer = useCallback((id, patch) => {
    if (patch.status && !isValidTransition(getComputerById(id)?.status, patch.status)) {
      return { ok: false, error: 'Недопустимый переход статуса' };
    }
    setStoreState({
      computers: getStoreState().computers.map((pc) => (pc.id === id ? { ...pc, ...patch } : pc)),
    });
    return { ok: true };
  }, []);

  const removeComputer = useCallback((id) => {
    setStoreState({ computers: getStoreState().computers.filter((pc) => pc.id !== id) });
  }, []);

  // Добавление записи об обслуживании: история ПК + поле «Последнее обслуживание».
  const addServiceRecord = useCallback((pcId, record) => {
    const computers = getStoreState().computers.map((pc) => {
      if (pc.id !== pcId) return pc;
      const rec = { id: nextId('svc'), pcId, ...record };
      const history = [rec, ...(pc.serviceHistory || [])];
      const lastService =
        !pc.lastService || rec.date > pc.lastService ? rec.date : pc.lastService;
      return { ...pc, serviceHistory: history, lastService };
    });
    setStoreState({ computers });
    return { ok: true };
  }, []);

  const setRole = useCallback((role) => {
    setStoreState({ role: role === 'staff' ? 'staff' : 'admin' });
  }, []);

  const resetToMock = useCallback(() => {
    setStoreState({ computers: mockComputers });
  }, []);

  const serviceHistory = useMemo(
    () =>
      state.computers
        .flatMap((pc) =>
          (pc.serviceHistory || []).map((rec) => ({ ...rec, pcId: pc.id, inventory: pc.inventory })),
        )
        .sort((a, b) => (a.date < b.date ? 1 : -1)),
    [state.computers],
  );

  return {
    computers: state.computers,
    role: state.role,
    isAdmin: state.role === 'admin',
    serviceHistory,
    addComputer,
    updateComputer,
    removeComputer,
    addServiceRecord,
    setRole,
    resetToMock,
  };
}

export function getComputerById(id) {
  return getStoreState().computers.find((pc) => pc.id === id) || null;
}

export function isValidTransition(fromStatus, toStatus) {
  if (!fromStatus || !toStatus) return false;
  if (fromStatus === toStatus) return true;
  return (STATUS_TRANSITIONS[fromStatus] || []).includes(toStatus);
}
