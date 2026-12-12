import { Pressable, Text, View } from 'react-native';
import { EventCard, TripCard } from '../Components/Cards';
import { MenuButton, PrimaryButton, SectionTitle } from '../Components/Controls';
import Icon from '../Components/Icon';
import { COLORS } from '../constants';
import { styles } from '../styles';

export default function DashboardPage({
  events, trips, vehicles = [], unitName, userName,
  onMenu, onAddTrip, onShowEvents, onShowTrips, onNotice,
}) {
  const ready = vehicles.length > 0 && vehicles.every((vehicle) => vehicle.ready);
  const nextEvent = events[0];
  const lastTrip = trips[0];
  const firstName = (userName || '').split(' ')[0];
  const pad = (value) => String(value).padStart(2, '0');

  return <>
    <View style={styles.navRow}>
      <MenuButton onPress={onMenu} />
      <Pressable onPress={onNotice} accessibilityRole="button" accessibilityLabel="Powiadomienia" style={styles.iconButton}>
        <Icon name="notifications-outline" size={22} color={COLORS.INK} />
      </Pressable>
    </View>

    <View style={styles.headerBlock}>
      <Text style={styles.eyebrow}>{(unitName || 'JEDNOSTKA OSP').toLocaleUpperCase('pl-PL')}</Text>
      <Text style={styles.screenTitle}>Cześć, {firstName || 'druhu'}!</Text>
    </View>

    <View style={styles.hero}>
      <View style={styles.heroTop}>
        <Text style={styles.heroEyebrow}>GOTOWOŚĆ OPERACYJNA</Text>
        <View style={[styles.heroBadge, ready ? styles.heroBadgeOk : styles.heroBadgeWarn]}>
          <Text style={[styles.heroBadgeText, !ready && styles.heroBadgeTextWarn]}>{ready ? 'Gotowa' : 'Sprawdź'}</Text>
        </View>
      </View>
      <View style={styles.heroStats}>
        <View style={styles.heroStat}>
          <Text style={styles.heroStatValue}>{pad(vehicles.length)}</Text>
          <Text style={styles.heroStatLabel}>wozy w podziale</Text>
        </View>
        <View style={styles.heroStat}>
          <Text style={styles.heroStatValue}>138</Text>
          <Text style={styles.heroStatLabel}>druhów</Text>
        </View>
        <View style={styles.heroStat}>
          <Text style={styles.heroStatValue}>{trips.length}</Text>
          <Text style={styles.heroStatLabel}>wyjazdy w roku</Text>
        </View>
      </View>
    </View>

    {onAddTrip ? <PrimaryButton title="Dodaj wyjazd alarmowy" onPress={onAddTrip} /> : null}

    <SectionTitle title="Najbliższe wydarzenie" action="Wszystkie" onAction={onShowEvents} />
    {nextEvent
      ? <EventCard item={nextEvent} onPress={onShowEvents} compact />
      : <Text style={styles.emptyText}>Brak zaplanowanych wydarzeń.</Text>}

    <SectionTitle title="Ostatni wyjazd" action="Ewidencja" onAction={onShowTrips} />
    {lastTrip
      ? <TripCard item={lastTrip} onPress={onShowTrips} />
      : <Text style={styles.emptyText}>Brak wyjazdów w ewidencji.</Text>}
  </>;
}
