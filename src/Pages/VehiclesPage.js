import { Text, TextInput, View } from 'react-native';
import { VehicleCard } from '../Components/Cards';
import Icon from '../Components/Icon';
import { styles } from '../styles';

export default function VehiclesPage({ vehicles, query, setQuery, filter, setFilter }) {
  const visible = vehicles.filter((vehicle) => `${vehicle.name} ${vehicle.group} ${vehicle.spec}`.toLocaleLowerCase('pl-PL').includes(query.toLocaleLowerCase('pl-PL')) && (filter === 'Wszystkie' || (filter === 'Gotowe' ? vehicle.ready : !vehicle.ready)));
  const serviceCount = vehicles.filter((vehicle) => !vehicle.ready).length;
  return <>
    <View style={styles.searchInput}><Icon name="search-outline" size={17} color="#8b94a1" /><TextInput style={styles.searchText} placeholder="Szukaj modelu lub kryptonimu" placeholderTextColor="#8b94a1" value={query} onChangeText={setQuery} /></View>
    <View style={[styles.filtersRow, { marginTop: 12 }]}>{['Wszystkie', 'Gotowe', 'Serwis'].map((item) => <Text key={item} onPress={() => setFilter(item)} style={[styles.filterChip, filter === item && styles.filterChipActive, styles.filterText, filter === item && styles.filterTextActive]}>{item}{item === 'Wszystkie' ? ` · ${vehicles.length}` : item === 'Gotowe' ? ` · ${vehicles.length - serviceCount}` : ` · ${serviceCount}`}</Text>)}</View>
    {visible.map((vehicle) => <View key={vehicle.name} style={styles.vehicleGroup}><View style={styles.groupHeading}><View><Text style={styles.groupTitle}>{vehicle.group}</Text><Text style={styles.eventType}>{vehicle.desc}</Text></View><Text style={styles.eventType}>01</Text></View><VehicleCard vehicle={vehicle} /></View>)}
    {visible.length === 0 && <Text style={styles.emptyText}>Nie znaleziono pojazdów.</Text>}
  </>;
}
