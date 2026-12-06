import { Pressable, Text, View } from 'react-native';
import { styles } from '../styles';
import Icon from './Icon';

export function EventCard({ item, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.eventCard}>
      <View style={styles.eventDate}><Text style={styles.eventDay}>{item.day}</Text><Text style={styles.eventMonth}>{item.month}</Text></View>
      <View style={styles.eventBody}>
        <View style={styles.eventTitleRow}><Text style={styles.eventTitle}>{item.title}</Text><Icon name="chevron-forward" size={17} color="#7d8795" /></View>
        <Text style={styles.eventType}>{item.type}</Text>
        <View style={styles.metaRow}><Icon name="location-outline" size={13} color="#697585" /><Text style={styles.metaLine}>{item.time} · {item.place}</Text></View>
        <View style={styles.eventFooter}>
          <View style={styles.metaRow}><Icon name="people-outline" size={13} color="#697585" /><Text style={styles.metaLine}>Obsada: {item.crew}</Text></View>
          <Text style={[styles.statusPill, item.tone === 'green' ? styles.pillGreen : styles.pillAmber]}>{item.status}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export function TripCard({ item }) {
  const icon = item.kind === 'fire' ? 'flame-outline'
    : item.kind === 'wind' ? 'thunderstorm-outline'
      : item.kind === 'medical' ? 'medkit-outline'
        : item.kind === 'car' ? 'car-outline' : 'alert-circle-outline';
  const number = item.incidentNo || item.id;
  return (
    <Pressable style={styles.tripCard}>
      <View style={styles.tripIcon}><Icon name={icon} size={18} color="#c93235" /></View>
      <View style={{ flex: 1 }}>
        <View style={styles.eventTitleRow}><Text style={styles.eventTitle}>{item.title}</Text><Icon name="chevron-forward" size={17} color="#7d8795" /></View>
        <Text style={styles.eventType}>{item.time}  ·  #{number}</Text>
        <Text style={styles.metaLine}>{item.details}</Text>
      </View>
    </Pressable>
  );
}

export function VehicleCard({ vehicle }) {
  return (
    <View style={styles.vehicleCard}>
      <View style={styles.vehicleTop}>
        <View style={styles.vehicleIcon}><Icon name="car-outline" size={21} color="#c93235" /></View>
        <View style={{ flex: 1 }}><Text style={styles.vehicleName}>{vehicle.name}</Text><Text style={styles.eventType}>{vehicle.spec}</Text></View>
        <Icon name="chevron-forward" size={17} color="#7d8795" />
      </View>
      <View style={styles.vehicleFooter}><Text style={styles.metaLine}>{vehicle.water}</Text><View style={styles.metaRow}><Icon name={vehicle.ready ? 'checkmark-circle' : 'warning-outline'} size={13} color={vehicle.ready ? '#397756' : '#b4232c'} /><Text style={[styles.ready, !vehicle.ready && { color: '#b4232c' }]}>{vehicle.ready ? 'Gotowy' : 'Serwis'}</Text></View></View>
    </View>
  );
}
