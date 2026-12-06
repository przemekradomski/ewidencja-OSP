import { Text, View } from 'react-native';
import { EventCard } from '../Components/Cards';
import { PrimaryButton } from '../Components/Controls';
import { styles } from '../styles';

export default function EventsPage({ events, onAddEvent }) {
  const firstDate = events[0]?.startsAt ? new Date(events[0].startsAt) : new Date();
  const monthTitle = new Intl.DateTimeFormat('pl-PL', { month: 'long', year: 'numeric' }).format(firstDate);
  return <>
    {onAddEvent ? <PrimaryButton title="Dodaj wydarzenie" onPress={onAddEvent} /> : null}
    <View style={styles.listHeading}><Text style={styles.monthTitle}>{monthTitle}</Text><Text style={styles.eventType}>{events.length} wydarzeń</Text></View>
    {events.map((event) => <EventCard key={event.id} item={event} />)}
    {events.length === 0 ? <Text style={styles.emptyText}>Brak wydarzeń do wyświetlenia.</Text> : null}
  </>;
}
