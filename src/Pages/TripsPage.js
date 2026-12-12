import { Pressable, Text, View } from 'react-native';
import { TripCard } from '../Components/Cards';
import { Filters, PrimaryButton, ScreenHeader, SectionTitle, Summary } from '../Components/Controls';
import Icon from '../Components/Icon';
import { COLORS } from '../constants';
import { styles } from '../styles';

const FILTERS = ['Wszystkie', 'Zakończone'];

export default function TripsPage({ trips, filter, setFilter, onAddTrip, canView = true, onMenu }) {
  const header = <ScreenHeader eyebrow="EWIDENCJA OPERACYJNA" title="Wyjazdy alarmowe" onMenu={onMenu} />;

  if (!canView) {
    return <>
      {header}
      <Text style={styles.emptyText}>Twoja rola nie ma dostępu do ewidencji wyjazdów.</Text>
    </>;
  }

  const fires = trips.filter((trip) => trip.kind === 'fire').length;
  const falseAlarms = trips.filter((trip) => trip.kind === 'falseAlarm').length;
  const others = trips.length - fires - falseAlarms;
  const visible = filter === 'Zakończone' ? trips.filter((trip) => trip.completed) : trips;

  return <>
    {header}

    <Summary items={[
      { value: trips.length, label: 'Wszystkie' },
      { value: fires, label: 'Pożary' },
      { value: others, label: 'MZ' },
      { value: falseAlarms, label: 'AF' },
    ]} />

    {onAddTrip ? <PrimaryButton title="Dodaj wyjazd" onPress={onAddTrip} /> : null}

    <View style={[styles.filterRow, { alignItems: 'center' }]}>
      <Pressable style={styles.chip} accessibilityRole="button" accessibilityLabel="Rok 2026">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={styles.chipText}>2026</Text>
          <Icon name="chevron-down" size={14} color={COLORS.MUTED} />
        </View>
      </Pressable>
      <Filters options={FILTERS} value={filter} onChange={setFilter} />
    </View>

    <SectionTitle title="Ostatnie wyjazdy" />
    <Text style={[styles.listHint, { marginBottom: 10 }]}>Ostatnie wpisy · {visible.length} z {trips.length}</Text>

    {visible.map((trip) => <TripCard key={trip.id} item={trip} />)}
    {visible.length === 0 ? <Text style={styles.emptyText}>Brak wyjazdów w tym zakresie.</Text> : null}
  </>;
}
