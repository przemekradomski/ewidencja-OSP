import { Text, View } from 'react-native';
import { EventCard, TripCard } from '../Components/Cards';
import { PrimaryButton, SectionTitle, Eyebrow } from '../Components/Controls';
import { styles } from '../styles';

export default function DashboardPage({ events, trips, vehicles = [], onAddTrip, onShowEvents, onShowTrips }) {
  return <>
    <View style={styles.readiness}>
      <View style={styles.readinessHeader}><Eyebrow>GOTOWOŚĆ OPERACYJNA</Eyebrow><Text style={styles.readyBadge}>{vehicles.length && vehicles.every((vehicle) => vehicle.ready) ? 'Gotowa' : 'Sprawdź'}</Text></View>
      <View style={styles.statsRow}>
        <View style={styles.stat}><Text style={styles.statValue}>{String(vehicles.length).padStart(2, '0')}</Text><Text style={styles.statLabel}>wozy w podziale</Text></View>
        <View style={styles.stat}><Text style={styles.statValue}>-</Text><Text style={styles.statLabel}>druhów</Text></View>
        <View style={styles.stat}><Text style={styles.statValue}>{trips.length}</Text><Text style={styles.statLabel}>wyjazdy w ewidencji</Text></View>
      </View>
    </View>
    {onAddTrip ? <PrimaryButton title="Dodaj wyjazd alarmowy" onPress={onAddTrip} /> : null}
    <SectionTitle title="Najbliższe wydarzenie" action="Wszystkie" onAction={onShowEvents} />
    {events.slice(0, 1).map((event) => <EventCard key={event.id} item={event} onPress={onShowEvents} />)}
    <SectionTitle title="Ostatni wyjazd" action="Ewidencja" onAction={onShowTrips} />
    {trips.slice(0, 1).map((trip) => <TripCard key={trip.id} item={trip} />)}
  </>;
}
