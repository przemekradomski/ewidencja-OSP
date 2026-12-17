const monthFormatter = new Intl.DateTimeFormat('pl-PL', { month: 'short' });
const timeFormatter = new Intl.DateTimeFormat('pl-PL', { hour: '2-digit', minute: '2-digit' });

function safeDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function normalizeEvent(event) {
  const startsAt = safeDate(event.startsAt);
  const endsAt = event.endsAt ? safeDate(event.endsAt) : null;
  const statusLabels = { PLANNED: 'Planowane', COMPLETED: 'Zakończone', CANCELLED: 'Odwołane' };

  return {
    id: event.id,
    title: event.title,
    type: event.eventType,
    startsAt: event.startsAt,
    day: startsAt ? new Intl.DateTimeFormat('pl-PL', { day: '2-digit' }).format(startsAt) : '-',
    month: startsAt ? monthFormatter.format(startsAt).replace('.', '').toLocaleUpperCase('pl-PL') : '',
    time: startsAt ? `${timeFormatter.format(startsAt)}${endsAt ? `–${timeFormatter.format(endsAt)}` : ''}` : '',
    place: event.location,
    crew: '-',
    status: statusLabels[event.status] || event.status,
    tone: event.status === 'COMPLETED' ? 'green' : 'amber',
  };
}

export function normalizeTrip(trip) {
  const occurredAt = safeDate(trip.occurredAt);
  const incidentType = trip.incidentType || 'Wyjazd alarmowy';
  const type = incidentType.toLocaleLowerCase('pl-PL');
  const kind = type.includes('pożar') ? 'fire'
    : type.includes('medycz') || type.includes('zachor') ? 'medical'
      : type.includes('fałszy') ? 'falseAlarm'
        : type.includes('drzew') || type.includes('wiatr') ? 'wind'
          : type.includes('koliz') || type.includes('wypad') ? 'car' : 'other';
  const status = trip.status === 'COMPLETED' ? 'Zakończony' : trip.status === 'CANCELLED' ? 'Odwołany' : 'W toku';

  return {
    id: trip.id,
    incidentNo: trip.incidentNo,
    title: incidentType,
    kind,
    time: occurredAt
      ? new Intl.DateTimeFormat('pl-PL', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(occurredAt)
      : '',
    details: [trip.address, trip.details, status].filter(Boolean).join(' · '),
    completed: trip.status === 'COMPLETED' || trip.status === 'CANCELLED',
  };
}

export function normalizeVehicle(vehicle) {
  return {
    id: vehicle.id,
    group: vehicle.callSign,
    desc: vehicle.category,
    name: vehicle.name,
    spec: [vehicle.category, vehicle.registration].filter(Boolean).join(' · '),
    water: vehicle.seats ? `${vehicle.seats} miejsc` : 'Brak danych o liczbie miejsc',
    ready: vehicle.status === 'READY',
  };
}

export function normalizeFuelCard(card) {
  const statusLabels = { AKTYWNA: 'Aktywna', DO_ROZLICZENIA: 'Do rozliczenia', ROZLICZONA: 'Rozliczona' };
  const tone = card.status === 'ROZLICZONA' ? 'green' : card.status === 'DO_ROZLICZENIA' ? 'amber' : 'blue';
  const limit = card.monthlyLimitLiters != null ? `${Number(card.monthlyLimitLiters)} l` : '-';
  const used = `${Number(card.usedLiters ?? 0)} l`;
  return {
    id: card.id,
    vehicle: card.vehicleName,
    card: card.cardNumber,
    limit,
    used,
    month: card.monthLabel,
    status: statusLabels[card.status] || card.status,
    tone,
  };
}

export function normalizeWorkDay(day) {
  const statusLabels = { DO_ZATWIERDZENIA: 'Do zatwierdzenia', ZATWIERDZONY: 'Zatwierdzony' };
  const tone = day.status === 'ZATWIERDZONY' ? 'green' : 'amber';
  const date = safeDate(day.workDate);
  const dateLabel = date ? new Intl.DateTimeFormat('pl-PL', { day: '2-digit', month: 'long', year: 'numeric' }).format(date) : String(day.workDate || '');
  return {
    id: day.id,
    title: day.title,
    date: dateLabel,
    hours: `${Number(day.hours)} h`,
    people: `${day.peopleCount} os.`,
    status: statusLabels[day.status] || day.status,
    tone,
  };
}

export function normalizeSettlement(item) {
  const statusLabels = { DO_ROZLICZENIA: 'Do rozliczenia', WYSLANY: 'Wysłany', ROZLICZONY: 'Rozliczony' };
  const tone = item.status === 'ROZLICZONY' ? 'green' : item.status === 'WYSLANY' ? 'blue' : 'amber';
  const amount = `${Number(item.amountPln ?? 0).toFixed(2)} zł`;
  return {
    id: item.id,
    title: item.title,
    details: item.details || '',
    amount,
    amountValue: Number(item.amountPln ?? 0),
    status: statusLabels[item.status] || item.status,
    tone,
  };
}
