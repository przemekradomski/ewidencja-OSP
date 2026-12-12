import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { EventCard } from '../Components/Cards';
import { Filters, PrimaryButton, ScreenHeader } from '../Components/Controls';
import { styles } from '../styles';

const FILTERS = ['Wszystkie', 'Zabezpieczenia', 'Szkolenia'];

function monthTitle(events) {
  const startsAt = events[0]?.startsAt;
  if (startsAt) {
    const date = new Date(startsAt);
    if (!Number.isNaN(date.getTime())) {
      const label = new Intl.DateTimeFormat('pl-PL', { month: 'long', year: 'numeric' }).format(date);
      return label.charAt(0).toLocaleUpperCase('pl-PL') + label.slice(1);
    }
  }
  return 'Grudzień 2026';
}

function countLabel(count) {
  if (count === 1) return '1 wydarzenie';
  const rest = count % 10;
  const tens = count % 100;
  if (rest >= 2 && rest <= 4 && (tens < 12 || tens > 14)) return `${count} wydarzenia`;
  return `${count} wydarzeń`;
}

export default function EventsPage({ events, onAddEvent, onMenu }) {
  const [filter, setFilter] = useState('Wszystkie');

  const visible = useMemo(() => {
    if (filter === 'Wszystkie') return events;
    const needle = filter === 'Szkolenia' ? ['szkolen', 'ćwicz'] : ['zabezpiecz', 'imprez'];
    return events.filter((event) => {
      const text = `${event.type || ''} ${event.title || ''} ${event.name || ''}`.toLocaleLowerCase('pl-PL');
      return needle.some((word) => text.includes(word));
    });
  }, [events, filter]);

  return <>
    <ScreenHeader eyebrow="PLAN JEDNOSTKI" title="Wydarzenia" onMenu={onMenu} />

    {onAddEvent ? <PrimaryButton title="Dodaj wydarzenie" onPress={onAddEvent} /> : null}

    <Filters options={FILTERS} value={filter} onChange={setFilter} />

    <View style={styles.monthHead}>
      <Text style={styles.monthTitle}>{monthTitle(visible.length ? visible : events)}</Text>
      <Text style={styles.monthCount}>{countLabel(visible.length)}</Text>
    </View>

    {visible.map((event) => <EventCard key={event.id} item={event} />)}
    {visible.length === 0 ? <Text style={styles.emptyText}>Brak wydarzeń w tej kategorii.</Text> : null}
  </>;
}
