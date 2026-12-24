// Статусы ПК согласно ТЗ (Задание 12)
export const STATUS = {
  IN_WORK: 'В работе',
  NEEDS_REPAIR: 'Требует ремонта',
  UNDER_SERVICE: 'На обслуживании',
  WRITTEN_OFF: 'Списано',
};

export const STATUS_LIST = [
  STATUS.IN_WORK,
  STATUS.NEEDS_REPAIR,
  STATUS.UNDER_SERVICE,
  STATUS.WRITTEN_OFF,
];

// Допустимые переходы состояний (Задание 12). Из «Списано» возврат запрещён.
export const STATUS_TRANSITIONS = {
  [STATUS.IN_WORK]: [STATUS.NEEDS_REPAIR, STATUS.WRITTEN_OFF],
  [STATUS.NEEDS_REPAIR]: [STATUS.UNDER_SERVICE, STATUS.WRITTEN_OFF],
  [STATUS.UNDER_SERVICE]: [STATUS.IN_WORK, STATUS.NEEDS_REPAIR],
  [STATUS.WRITTEN_OFF]: [],
};

export const ROOMS = ['101', '102', '203', '305'];

// Типы работ по обслуживанию
export const SERVICE_TYPES = [
  'Плановое ТО',
  'Диагностика',
  'Ремонт',
  'Замена комплектующих',
  'Установка ПО',
  'Чистка от пыли',
];

// 12 моковых ПК. Обязательно: ПК-1042, аудитория 203, статус «В работе».
export const mockComputers = [
  {
    id: 'pc-1011',
    inventory: 'ПК-1011',
    room: '101',
    model: 'Dell OptiPlex 3080',
    cpu: 'Intel Core i5-10500',
    ram: '16 ГБ',
    status: STATUS.IN_WORK,
    lastService: '2026-09-14',
    responsible: 'Иванов И. И.',
    serviceHistory: [
      {
        id: 'svc-1011-1',
        date: '2026-09-14',
        type: 'Плановое ТО',
        performer: 'Иванов И. И.',
        description: 'Плановая диагностика, обновление антивируса.',
        cost: 0,
      },
    ],
  },
  {
    id: 'pc-1012',
    inventory: 'ПК-1012',
    room: '101',
    model: 'Dell OptiPlex 3080',
    cpu: 'Intel Core i5-10500',
    ram: '16 ГБ',
    status: STATUS.UNDER_SERVICE,
    lastService: '2026-11-20',
    responsible: 'Иванов И. И.',
    serviceHistory: [
      {
        id: 'svc-1012-1',
        date: '2026-06-10',
        type: 'Чистка от пыли',
        performer: 'Петров П. П.',
        description: 'Чистка системы охлаждения, замена термопасты.',
        cost: 500,
      },
      {
        id: 'svc-1012-2',
        date: '2026-11-20',
        type: 'Ремонт',
        performer: 'Иванов И. И.',
        description: 'Не включается, диагностируется блок питания.',
        cost: 0,
      },
    ],
  },
  {
    id: 'pc-1013',
    inventory: 'ПК-1013',
    room: '101',
    model: 'HP ProDesk 400 G7',
    cpu: 'Intel Core i3-10100',
    ram: '8 ГБ',
    status: STATUS.IN_WORK,
    lastService: '2026-08-03',
    responsible: 'Сидорова А. В.',
    serviceHistory: [
      {
        id: 'svc-1013-1',
        date: '2026-08-03',
        type: 'Установка ПО',
        performer: 'Сидорова А. В.',
        description: 'Переустановлена ОС Windows 10, установлен Office.',
        cost: 0,
      },
    ],
  },
  {
    id: 'pc-1021',
    inventory: 'ПК-1021',
    room: '102',
    model: 'Lenovo ThinkCentre M70q',
    cpu: 'Intel Core i5-1135G7',
    ram: '16 ГБ',
    status: STATUS.NEEDS_REPAIR,
    lastService: '2026-10-05',
    responsible: 'Петров П. П.',
    serviceHistory: [
      {
        id: 'svc-1021-1',
        date: '2026-10-05',
        type: 'Диагностика',
        performer: 'Петров П. П.',
        description: 'Выявлены сбои памяти, требуется замена модуля ОЗУ.',
        cost: 0,
      },
    ],
  },
  {
    id: 'pc-1022',
    inventory: 'ПК-1022',
    room: '102',
    model: 'Lenovo ThinkCentre M70q',
    cpu: 'Intel Core i5-1135G7',
    ram: '16 ГБ',
    status: STATUS.IN_WORK,
    lastService: '2026-11-11',
    responsible: 'Петров П. П.',
    serviceHistory: [
      {
        id: 'svc-1022-1',
        date: '2026-11-11',
        type: 'Плановое ТО',
        performer: 'Петров П. П.',
        description: 'Плановое обслуживание, замечаний нет.',
        cost: 0,
      },
    ],
  },
  {
    id: 'pc-1023',
    inventory: 'ПК-1023',
    room: '102',
    model: 'ASUS ExpertCenter D5',
    cpu: 'Intel Core i7-11700',
    ram: '32 ГБ',
    status: STATUS.WRITTEN_OFF,
    lastService: '2026-04-18',
    responsible: 'Иванов И. И.',
    serviceHistory: [
      {
        id: 'svc-1023-1',
        date: '2026-04-18',
        type: 'Ремонт',
        performer: 'Иванов И. И.',
        description: 'Материнская плата не подлежит ремонту, ПК списан.',
        cost: 1200,
      },
    ],
  },
  {
    id: 'pc-2031',
    inventory: 'ПК-2031',
    room: '203',
    model: 'Acer Veriton X4660G',
    cpu: 'Intel Core i5-9400',
    ram: '8 ГБ',
    status: STATUS.IN_WORK,
    lastService: '2026-07-22',
    responsible: 'Кузнецов Д. М.',
    serviceHistory: [
      {
        id: 'svc-2031-1',
        date: '2026-07-22',
        type: 'Чистка от пыли',
        performer: 'Кузнецов Д. М.',
        description: 'Профилактическая чистка корпуса и кулеров.',
        cost: 300,
      },
    ],
  },
  {
    id: 'pc-1042',
    inventory: 'ПК-1042',
    room: '203',
    model: 'Dell Vostro 3888',
    cpu: 'Intel Core i5-10400',
    ram: '16 ГБ',
    status: STATUS.IN_WORK,
    lastService: '2026-10-28',
    responsible: 'Кузнецов Д. М.',
    serviceHistory: [
      {
        id: 'svc-1042-1',
        date: '2026-05-16',
        type: 'Установка ПО',
        performer: 'Сидорова А. В.',
        description: 'Установлен пакет программ для лабораторных работ.',
        cost: 0,
      },
      {
        id: 'svc-1042-2',
        date: '2026-10-28',
        type: 'Плановое ТО',
        performer: 'Кузнецов Д. М.',
        description: 'Диагностика исправна, обновления установлены.',
        cost: 0,
      },
    ],
  },
  {
    id: 'pc-2033',
    inventory: 'ПК-2033',
    room: '203',
    model: 'HP ProDesk 600 G6',
    cpu: 'Intel Core i5-10500',
    ram: '16 ГБ',
    status: STATUS.NEEDS_REPAIR,
    lastService: '2026-09-30',
    responsible: 'Кузнецов Д. М.',
    serviceHistory: [
      {
        id: 'svc-2033-1',
        date: '2026-09-30',
        type: 'Диагностика',
        performer: 'Кузнецов Д. М.',
        description: 'Перегрев процессора, требуется замена кулера.',
        cost: 0,
      },
    ],
  },
  {
    id: 'pc-3051',
    inventory: 'ПК-3051',
    room: '305',
    model: 'Apple Mac mini M1',
    cpu: 'Apple M1',
    ram: '16 ГБ',
    status: STATUS.IN_WORK,
    lastService: '2026-06-25',
    responsible: 'Смирнова Е. А.',
    serviceHistory: [
      {
        id: 'svc-3051-1',
        date: '2026-06-25',
        type: 'Плановое ТО',
        performer: 'Смирнова Е. А.',
        description: 'Обновление macOS и программного обеспечения.',
        cost: 0,
      },
    ],
  },
  {
    id: 'pc-3052',
    inventory: 'ПК-3052',
    room: '305',
    model: 'Monolith DX Max',
    cpu: 'AMD Ryzen 7 5700X',
    ram: '32 ГБ',
    status: STATUS.UNDER_SERVICE,
    lastService: '2026-12-01',
    responsible: 'Смирнова Е. А.',
    serviceHistory: [
      {
        id: 'svc-3052-1',
        date: '2026-12-01',
        type: 'Замена комплектующих',
        performer: 'Смирнова Е. А.',
        description: 'Замена видеокарты для работы CAD-систем.',
        cost: 45000,
      },
    ],
  },
  {
    id: 'pc-3053',
    inventory: 'ПК-3053',
    room: '305',
    model: 'Gigabyte Aero BS5',
    cpu: 'Intel Core i7-12700',
    ram: '32 ГБ',
    status: STATUS.IN_WORK,
    lastService: '2026-11-07',
    responsible: 'Иванов И. И.',
    serviceHistory: [
      {
        id: 'svc-3053-1',
        date: '2026-11-07',
        type: 'Плановое ТО',
        performer: 'Иванов И. И.',
        description: 'Плановая проверка, замена фильтров пылевых.',
        cost: 0,
      },
    ],
  },
];

// Моковая история обслуживания (плоский список, сортировка по дате)
export const mockServiceRecords = mockComputers
  .flatMap((pc) => pc.serviceHistory.map((rec) => ({ ...rec, pcId: pc.id, inventory: pc.inventory })))
  .sort((a, b) => (a.date < b.date ? 1 : -1));
