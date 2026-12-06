export const COLORS = {
  RED: '#c93235', INK: '#1c2736', MUTED: '#7d8795', BG: '#f3f5f8', LINE: '#e9edf1',
};

export const initialEvents = [
  { id: 'e1', day: '06', month: 'GRU', title: 'Rozświetlenie choinki', type: 'Zabezpieczenie imprezy masowej', time: '15:00–18:00', place: 'Plac 3 maja', crew: '4 z 6', status: 'Brakuje 2 osób', tone: 'amber' },
  { id: 'e2', day: '13', month: 'GRU', title: 'Ćwiczenia PPOŻ', type: 'Ćwiczenia OSP', time: '15:00–21:00', place: 'JRG Wołomin', crew: '6 z 6', status: 'Komplet', tone: 'green' },
  { id: 'e3', day: '19', month: 'GRU', title: 'Wigilia', type: 'Impreza', time: '19:00–01:00', place: 'Remiza OSP Wołomin', crew: '138 z 138', status: 'Komplet', tone: 'green' },
];

export const initialTrips = [
  { id: 't1', title: 'Pożar mieszkania', time: '03 gru, 18:42', details: 'GBA-Rt · 6 osób, GCBA · 3 osoby · 48 min', kind: 'fire', completed: true },
  { id: 't2', title: 'Powalone drzewo', time: '03 gru, 07:18', details: 'GBA-Rt · 5 osób · 1 h 12 min', kind: 'wind', completed: true },
  { id: 't3', title: 'Kolizja drogowa', time: '02 gru, 21:05', details: 'GBA-Rt · 4 osoby · 56 min', kind: 'car', completed: true },
];

export const vehicles = [
  { group: 'GCBA', desc: 'Ciężki gaśniczy', name: 'RENAULT K440', spec: 'GCBA 10/60 · 689[M]64', water: '10 000 l wody · 3 miejsca', ready: true },
  { group: 'GLBM', desc: 'Lekki gaśniczy', name: 'ISUZU D-MAX', spec: 'GLBM · 689[M]67', water: '700 l wody · 5 miejsc', ready: true },
  { group: 'GBA-Rt', desc: 'Średni gaśniczy ratowniczo techniczny', name: 'MAN TGM 13.290', spec: 'GBA-Rt 3/25 · 689[M]65', water: '3 000 l wody · 6 miejsc', ready: true },
];

export const tabs = [
  { id: 'home', label: 'Pulpit', icon: 'home-outline' },
  { id: 'events', label: 'Wydarzenia', icon: 'calendar-outline' },
  { id: 'trips', label: 'Wyjazdy', icon: 'flame-outline' },
  { id: 'vehicles', label: 'Wozy', icon: 'car-outline' },
  { id: 'help', label: 'Pomoc', icon: 'help-circle-outline' },
];
