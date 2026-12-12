import { useState } from 'react';
import { Text, View } from 'react-native';
import { FuelCard } from '../Components/Cards';
import { Filters, PrimaryButton, ScreenHeader, Summary } from '../Components/Controls';
import { fuelCards } from '../constants';
import { styles } from '../styles';

const FILTERS = ['Wszystkie', 'Aktywne', 'Do rozliczenia'];

export default function FuelCardsPage({ onMenu, onAdd }) {
  const [filter, setFilter] = useState('Wszystkie');
  const visible = filter === 'Do rozliczenia'
    ? fuelCards.filter((card) => card.status === 'Do rozliczenia')
    : fuelCards;

  return <>
    <ScreenHeader eyebrow="GOSPODARKA PALIWOWA" title="Karty paliwowe" onMenu={onMenu} />

    <Summary items={[
      { value: fuelCards.length, label: 'aktywne karty' },
      { value: '428 l', label: 'w maju' },
      { value: fuelCards.filter((card) => card.status === 'Do rozliczenia').length, label: 'do rozliczenia' },
    ]} />

    <PrimaryButton title="Dodaj tankowanie" onPress={onAdd} />

    <Filters options={FILTERS} value={filter} onChange={setFilter} />

    <View style={styles.monthHead}>
      <Text style={styles.monthTitle}>Maj 2026</Text>
      <Text style={styles.monthCount}>{visible.length} karty</Text>
    </View>

    {visible.map((card) => <FuelCard key={card.id} item={card} />)}
    {visible.length === 0 ? <Text style={styles.emptyText}>Brak kart do rozliczenia.</Text> : null}
  </>;
}
