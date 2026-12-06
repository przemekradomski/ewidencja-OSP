import { Pressable, Text, View } from 'react-native';
import { TripCard } from '../Components/Cards';
import { PrimaryButton } from '../Components/Controls';
import { styles } from '../styles';

const filters = ['Wszystkie', 'Pożary', 'Zakończone'];

export default function TripsPage({ trips, filter, setFilter, onAddTrip, canView = true }) {
  if (!canView) return <Text style={styles.emptyText}>Twoja rola nie ma dostępu do ewidencji wyjazdów.</Text>;
  const filtered = filter === 'Wszystkie' ? trips : filter === 'Zakończone' ? trips.filter((trip) => trip.completed) : trips.filter((trip) => trip.kind === 'fire');
  return <>
    <View style={styles.statsTiles}>
      <View style={styles.summaryTile}><Text style={styles.summaryNumber}>{trips.length}</Text><Text style={styles.summaryLabel}>Wszystkie</Text></View>
      <View style={styles.summaryTile}><Text style={[styles.summaryNumber, { color: '#c93235' }]}>{trips.filter((trip) => trip.kind === 'fire').length}</Text><Text style={styles.summaryLabel}>Pożary</Text></View>
      <View style={styles.summaryTile}><Text style={styles.summaryNumber}>{trips.filter((trip) => trip.kind === 'medical').length}</Text><Text style={styles.summaryLabel}>MZ</Text></View>
      <View style={styles.summaryTile}><Text style={styles.summaryNumber}>{trips.filter((trip) => trip.kind === 'falseAlarm').length}</Text><Text style={styles.summaryLabel}>AF</Text></View>
    </View>
    {onAddTrip ? <PrimaryButton title="Dodaj wyjazd" onPress={onAddTrip} /> : null}
    <View style={styles.filtersRow}>{filters.map((item) => <Pressable key={item} onPress={() => setFilter(item)} style={[styles.filterChip, filter === item && styles.filterChipActive]}><Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}</Text></Pressable>)}</View>
    <Text style={styles.listHint}>Ostatnie wpisy · {filtered.length} z {trips.length}</Text>
    {filtered.map((trip) => <TripCard key={trip.id} item={trip} />)}
  </>;
}
