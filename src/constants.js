export const COLORS = {
  RED: '#ca3231',
  RED_DARK: '#a82827',
  RED_SOFT: '#fbeae9',
  INK: '#172234',
  INK_SOFT: '#243349',
  MUTED: '#6c7889',
  MUTED_LIGHT: '#98a2b0',
  BG: '#f5f6f8',
  CARD: '#ffffff',
  LINE: '#e7ebf0',
  GREEN: '#2f7d5b',
  GREEN_SOFT: '#e6f4ec',
  AMBER: '#8a5b12',
  AMBER_SOFT: '#fdf1da',
  BLUE: '#22629f',
  BLUE_SOFT: '#e8f1fa',
};

export const initialEvents = [
  {
    id: 'e1', day: '06', month: 'GRU', title: 'Bieg Mikołajkowy', name: 'Rozświetlenie choinki',
    type: 'Zabezpieczenie imprezy masowej', time: '15:00–18:00', place: 'Plac 3 maja',
    crew: '4 z 6', status: 'Brakuje 2 osób', tone: 'amber',
  },
  {
    id: 'e2', day: '13', month: 'GRU', title: 'Jarmark świąteczny', name: 'Ćwiczenia PPOŻ',
    type: 'Ćwiczenia OSP', time: '15:00–21:00', place: 'JRG Wołomin',
    crew: '6 z 6', status: 'Komplet', tone: 'green',
  },
  {
    id: 'e3', day: '19', month: 'GRU', title: 'Ćwiczenia jednostki', name: 'Wigilia',
    type: 'Impreza', time: '19:00–01:00', place: 'Remiza OSP Wołomin',
    crew: '138 z 138', status: 'Komplet', tone: 'green',
  },
];

export const initialTrips = [
  {
    id: 't1', incidentNo: '024', title: 'Pożar trawy', kind: 'fire',
    time: '02 gru, 16:42', details: 'GBA-Rt · 6 osób, GCBA · 3 osoby · 48 min', completed: true,
  },
  {
    id: 't2', incidentNo: '023', title: 'Powalone drzewo', kind: 'wind',
    time: '03 gru, 07:18', details: 'GBA-Rt · 5 osób · 1 h 12 min', completed: true,
  },
  {
    id: 't3', incidentNo: '022', title: 'Kolizja drogowa', kind: 'car',
    time: '02 gru, 21:05', details: 'GBA-Rt · 4 osoby · 56 min', completed: true,
  },
];

export const initialVehicles = [
  {
    id: 'v1', name: 'MAN TGM 13.290', group: 'GBA-Rt', desc: 'Średni gaśniczy ratowniczo-techniczny',
    spec: 'GBA-Rt 3/25 · 689[M]65', seats: 6, fuelType: 'Diesel', fuel: 138, fuelCapacity: 200, ready: true,
  },
  {
    id: 'v2', name: 'RENAULT K440', group: 'GCBA', desc: 'Ciężki gaśniczy',
    spec: 'GCBA 10/60 · 689[M]64', seats: 3, fuelType: 'Diesel', fuel: 172, fuelCapacity: 300, ready: true,
  },
  {
    id: 'v3', name: 'ISUZU D-MAX', group: 'GLBM', desc: 'Lekki samochód ratownictwa technicznego',
    spec: 'GLBM · 689[M]67', seats: 5, fuelType: 'Diesel', fuel: 68, fuelCapacity: 76, ready: true,
  },
];

export const equipment = [
  { id: 'q1', name: 'Pilarka STIHL MS 261', details: 'Pilarka spalinowa · 2021', status: 'Sprawny', tone: 'green', icon: 'cut-outline' },
  { id: 'q2', name: 'Agregat Honda EU30is', details: 'Agregat prądotwórczy · 3 kW', status: 'Sprawny', tone: 'green', icon: 'flash-outline' },
  { id: 'q3', name: 'Motopompa Honda WT30', details: 'Motopompa szlamowa · 2019', status: 'Serwis', tone: 'amber', icon: 'water-outline' },
  { id: 'q4', name: 'Megafon ręczny Bosch', details: 'Megafon · 25 W', status: 'Naprawa', tone: 'blue', icon: 'volume-high-outline' },
];

export const fuelCards = [
  { id: 'f1', vehicle: 'MAN TGM 13.290', card: '•••• 4471', limit: '420 l', used: '186 l', month: 'Maj 2026', status: 'Rozliczona', tone: 'green' },
  { id: 'f2', vehicle: 'RENAULT K440', card: '•••• 8120', limit: '560 l', used: '198 l', month: 'Maj 2026', status: 'Do rozliczenia', tone: 'amber' },
  { id: 'f3', vehicle: 'ISUZU D-MAX', card: '•••• 3394', limit: '260 l', used: '44 l', month: 'Maj 2026', status: 'Rozliczona', tone: 'green' },
];

export const workDays = [
  { id: 'w1', title: 'Porządkowanie remizy', date: '12 maja 2026', hours: '6 h', people: '9 osób', status: 'Do zatwierdzenia', tone: 'amber' },
  { id: 'w2', title: 'Konserwacja sprzętu', date: '04 maja 2026', hours: '8 h', people: '12 osób', status: 'Zatwierdzony', tone: 'green' },
  { id: 'w3', title: 'Prace przy placu', date: '27 kwietnia 2026', hours: '5 h', people: '7 osób', status: 'Zatwierdzony', tone: 'green' },
];

export const failures = [
  { id: 'a1', title: 'Motopompa Honda WT30', details: 'Zgłoszono 08 maja · brak ciśnienia', status: 'Otwarte', tone: 'amber' },
  { id: 'a2', title: 'Megafon ręczny Bosch', details: 'Zgłoszono 28 kwietnia · uszkodzony głośnik', status: 'W naprawie', tone: 'blue' },
  { id: 'a3', title: 'Pilarka STIHL MS 261', details: 'Zamknięto 19 kwietnia · wymiana łańcucha', status: 'Naprawiona', tone: 'green' },
];

export const settlements = [
  { id: 's1', title: 'Wyjazd 024 · Pożar mieszkania', details: '02 gru 2026 · 6 godzin · 3 ratowników', amount: '96 zł', status: 'Do rozliczenia', tone: 'amber' },
  { id: 's2', title: 'Wyjazd 023 · Powalone drzewo', details: '03 gru 2026 · 4 godziny · 2 ratowników', amount: '64 zł', status: 'Wysłany', tone: 'blue' },
  { id: 's3', title: 'Zabezpieczenie biegu', details: '06 grudnia 2026 · 5 godzin · 4 ratowników', amount: '160 zł', status: 'Do rozliczenia', tone: 'amber' },
];

export const menuItems = [
  { id: 'home', label: 'Pulpit', icon: 'home-outline', description: 'Gotowość i najważniejsze informacje.' },
  { id: 'events', label: 'Wydarzenia', icon: 'calendar-outline', description: 'Plan zabezpieczeń oraz szkoleń.' },
  { id: 'trips', label: 'Wyjazdy alarmowe', icon: 'flame-outline', description: 'Historia interwencji jednostki.' },
  { id: 'equipment', label: 'Sprzęt', icon: 'cube-outline', description: 'Wozy, pilarki, agregaty i motopompy.' },
  { id: 'more', label: 'Więcej', icon: 'grid-outline', description: 'Karty paliwowe, dni gospodarcze, awarie i ekwiwalent.' },
];

export const moreMenuItems = [
  { id: 'fuel', label: 'Karty paliwowe', icon: 'card-outline', description: 'Limity, tankowania i rozliczenia kart.' },
  { id: 'workdays', label: 'Dni gospodarcze', icon: 'hammer-outline', description: 'Prace na rzecz jednostki i ich rozliczenie.' },
  { id: 'failures', label: 'Awarie', icon: 'construct-outline', description: 'Zgłoszenia usterek i serwis sprzętu.' },
  { id: 'settlements', label: 'Meldunki ekwiwalentu', icon: 'document-text-outline', description: 'Rozliczenia wyjazdów i wypłat.' },
  { id: 'help', label: 'Pomoc i instrukcja', icon: 'help-circle-outline', description: 'Krótki przewodnik po aplikacji.' },
];

export const navigationItems = [...menuItems, ...moreMenuItems.filter((item) => item.id !== 'help'),
  { id: 'help', label: 'Pomoc', icon: 'help-circle-outline', description: 'Krótki przewodnik po aplikacji.' }];

export const tabGuide = [
  { label: 'Pulpit', description: 'Gotowość i najważniejsze informacje.' },
  { label: 'Wydarzenia', description: 'Plan zabezpieczeń oraz szkoleń.' },
  { label: 'Wyjazdy', description: 'Historia interwencji jednostki.' },
  { label: 'Sprzęt', description: 'Wozy, pilarki, agregaty i motopompy.' },
  { label: 'Więcej', description: 'Karty paliwowe, dni gospodarcze, awarie i ekwiwalent.' },
];

export const buttonGuide = [
  { icon: 'log-in-outline', title: 'Zaloguj się', description: 'Sprawdza dane konta i przenosi do pulpitu jednostki.' },
  { icon: 'flame-outline', title: 'Dodaj wyjazd', description: 'Otwiera formularz zdarzenia, czasu wyjazdu, pojazdu i załogi.' },
  { icon: 'calendar-outline', title: 'Dodaj wydarzenie', description: 'Pozwala zaplanować termin, miejsce i obsadę zabezpieczenia lub szkolenia.' },
];

