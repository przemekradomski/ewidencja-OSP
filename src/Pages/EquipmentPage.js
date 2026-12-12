import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { EquipmentCard, VehicleCard } from '../Components/Cards';
import { Filters, ScreenHeader } from '../Components/Controls';
import { equipment } from '../constants';
import { styles } from '../styles';

const FILTERS = ['Wszystko', 'Wozy', 'Pilarki', 'Agregaty', 'Motopompy'];

const matches = {
  Pilarki: ['pilarka'],
  Agregaty: ['agregat'],
  Motopompy: ['motopompa', 'pompa'],
};

export default function EquipmentPage({ vehicles, onMenu }) {
  const [filter, setFilter] = useState('Wszystko');

  const showVehicles = filter === 'Wszystko' || filter === 'Wozy';
  const tools = useMemo(() => {
    if (filter === 'Wszystko' || filter === 'Wozy') return equipment;
    const words = matches[filter] || [];
    return equipment.filter((item) => {
      const text = `${item.name} ${item.details}`.toLocaleLowerCase('pl-PL');
      return words.some((word) => text.includes(word));
    });
  }, [filter]);

  return <>
    <ScreenHeader eyebrow="FLOTA JEDNOSTKI" title="Sprzęt" onMenu={onMenu} />

    <Filters options={FILTERS} value={filter} onChange={setFilter} />

    {showVehicles ? (
      <>
        <Text style={[styles.listHint, { marginBottom: 10 }]}>Pojazdy · {vehicles.length}</Text>
        {vehicles.map((vehicle) => <VehicleCard key={vehicle.id} vehicle={vehicle} />)}
      </>
    ) : null}

    {tools.length ? (
      <>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>{showVehicles ? 'Pozostały sprzęt' : 'Wyposażenie'}</Text>
          <Text style={styles.monthCount}>{tools.length} pozycji</Text>
        </View>
        {tools.map((item) => <EquipmentCard key={item.id} item={item} />)}
      </>
    ) : (
      <Text style={styles.emptyText}>Brak sprzętu w tej kategorii.</Text>
    )}

    {showVehicles && vehicles.length === 0 ? <Text style={styles.emptyText}>Brak pojazdów w ewidencji.</Text> : null}
  </>;
}
