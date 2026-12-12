import { Pressable, Text, View } from 'react-native';
import { styles } from '../styles';
import { COLORS } from '../constants';
import { Pill } from './Controls';
import Icon from './Icon';

export function EventCard({ item, onPress, showDate = true, compact = false }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[styles.card, { flexDirection: 'row' }]}>
      {showDate ? (
        <View style={styles.eventDate}>
          <Text style={styles.eventDay}>{item.day}</Text>
          <Text style={styles.eventMonth}>{item.month}</Text>
        </View>
      ) : null}
      <View style={styles.eventBody}>
        <View style={styles.eventHeadRow}>
          <Text style={[styles.cardTitle, { flex: 1 }]}>{item.title}</Text>
          <Icon name="chevron-forward" size={18} color={COLORS.MUTED_LIGHT} />
        </View>
        <Text style={styles.cardMeta}>{item.type}</Text>
        <View style={styles.metaRow}>
          <Icon name="location-outline" size={14} color={COLORS.MUTED} />
          <Text style={styles.metaText}>{item.time} · {item.place}</Text>
        </View>
        {compact ? null : (
          <View style={styles.cardFooter}>
            <View style={[styles.metaRow, { marginTop: 0 }]}>
              <Icon name="people-outline" size={14} color={COLORS.MUTED} />
              <Text style={styles.metaText}>Obsada: {item.crew}</Text>
            </View>
            <Pill label={item.status} tone={item.tone} />
          </View>
        )}
      </View>
    </Pressable>
  );
}

export function TripCard({ item, onPress }) {
  const icon = item.kind === 'fire' ? 'flame-outline'
    : item.kind === 'wind' ? 'thunderstorm-outline'
      : item.kind === 'medical' ? 'medkit-outline'
        : item.kind === 'car' ? 'car-outline' : 'alert-circle-outline';
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[styles.card, { flexDirection: 'row' }]}>
      <View style={styles.tripIcon}><Icon name={icon} size={21} color={COLORS.RED} /></View>
      <View style={styles.tripBody}>
        <View style={styles.tripHead}>
          <Text style={[styles.cardTitle, { flex: 1 }]}>{item.title}</Text>
          <Icon name="chevron-forward" size={18} color={COLORS.MUTED_LIGHT} />
        </View>
        <Text style={styles.tripNumber}>WYJAZD {item.incidentNo || item.id} · {item.time}</Text>
        <Text style={styles.cardMeta}>{item.details}</Text>
      </View>
    </Pressable>
  );
}

export function VehicleCard({ vehicle, onPress }) {
  const capacity = vehicle.fuelCapacity || 0;
  const fuel = vehicle.fuel ?? 0;
  const level = capacity > 0 ? Math.max(0, Math.min(100, Math.round((fuel / capacity) * 100))) : 0;
  const color = level >= 50 ? COLORS.GREEN : level >= 25 ? '#c08a2a' : COLORS.RED;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.vehicleIcon}><Icon name="car-outline" size={24} color={COLORS.RED} /></View>
        <View style={styles.vehicleBody}>
          <View style={styles.tripHead}>
            <Text style={[styles.cardTitle, { flex: 1 }]}>{vehicle.name}</Text>
            <Icon name="chevron-forward" size={18} color={COLORS.MUTED_LIGHT} />
          </View>
          <Text style={styles.cardMeta}>{vehicle.spec || vehicle.desc}</Text>
        </View>
      </View>
      <View style={styles.fuelRow}>
        <Text style={styles.fuelLabel}>Paliwo</Text>
        <Text style={styles.fuelValue}>{vehicle.fuel != null ? `${vehicle.fuel} l` : '—'} / {vehicle.fuelCapacity ? `${vehicle.fuelCapacity} l` : '—'}</Text>
      </View>
      <View style={styles.fuelTrack}>
        <View style={[styles.fuelFill, { width: `${level}%`, backgroundColor: color }]} />
      </View>
    </Pressable>
  );
}

export function EquipmentCard({ item }) {
  return (
    <View style={[styles.card, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
      <View style={styles.menuIcon}><Icon name={item.icon || 'construct-outline'} size={20} color={COLORS.RED} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle}>{item.name}</Text>
        <Text style={styles.cardMeta}>{item.details}</Text>
      </View>
      <Pill label={item.status} tone={item.tone} />
    </View>
  );
}

export function FuelCard({ item }) {
  return (
    <View style={styles.card}>
      <View style={styles.tripHead}>
        <Text style={[styles.cardTitle, { flex: 1 }]}>{item.vehicle}</Text>
        <Pill label={item.status} tone={item.tone} />
      </View>
      <View style={styles.metaRow}>
        <Icon name="card-outline" size={14} color={COLORS.MUTED} />
        <Text style={styles.metaText}>Karta {item.card} · limit {item.limit}</Text>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.cardMeta}>{item.month}</Text>
        <Text style={styles.fuelValue}>Wykorzystano {item.used}</Text>
      </View>
    </View>
  );
}

export function WorkDayCard({ item }) {
  return (
    <View style={styles.card}>
      <View style={styles.tripHead}>
        <Text style={[styles.cardTitle, { flex: 1 }]}>{item.title}</Text>
        <Pill label={item.status} tone={item.tone} />
      </View>
      <View style={styles.metaRow}>
        <Icon name="calendar-outline" size={14} color={COLORS.MUTED} />
        <Text style={styles.metaText}>{item.date}</Text>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.cardMeta}>{item.hours} · {item.people}</Text>
      </View>
    </View>
  );
}

export function FailureCard({ item }) {
  return (
    <View style={styles.card}>
      <View style={styles.tripHead}>
        <Text style={[styles.cardTitle, { flex: 1 }]}>{item.title}</Text>
        <Pill label={item.status} tone={item.tone} />
      </View>
      <View style={styles.metaRow}>
        <Icon name="construct-outline" size={14} color={COLORS.MUTED} />
        <Text style={styles.metaText}>{item.details}</Text>
      </View>
    </View>
  );
}

export function SettlementCard({ item }) {
  return (
    <View style={styles.card}>
      <View style={styles.tripHead}>
        <Text style={[styles.cardTitle, { flex: 1 }]}>{item.title}</Text>
        <Text style={styles.summaryValue}>{item.amount}</Text>
      </View>
      <Text style={styles.cardMeta}>{item.details}</Text>
      <View style={styles.cardFooter}>
        <View />
        <Pill label={item.status} tone={item.tone} />
      </View>
    </View>
  );
}

export function MenuCard({ item, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[styles.card, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
      <View style={styles.menuIcon}><Icon name={item.icon} size={20} color={COLORS.RED} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.menuTitle}>{item.label}</Text>
        <Text style={styles.menuDesc}>{item.description}</Text>
      </View>
      <Icon name="chevron-forward" size={18} color={COLORS.MUTED_LIGHT} />
    </Pressable>
  );
}
