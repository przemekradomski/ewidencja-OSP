import { useState } from 'react';
import { Text, View } from 'react-native';
import { FuelCard } from '../Components/Cards';
import { Filters, PrimaryButton, ScreenHeader, Summary } from '../Components/Controls';
import { styles } from '../styles';

const FILTERS = ['Wszystkie', 'Do rozliczenia', 'Rozliczone'];

export default function FuelCardsPage({ fuelCards = [], onMenu, onAdd }) {
  const [filter, setFilter] = useState('Wszystkie');
  const visible = filter === 'Wszystkie'
    ? fuelCards
    : fuelCards.filter((card) => filter === 'Do rozliczenia' ? card.status === 'Do rozliczenia' : card.status === 'Rozliczona');

  const toSettle = fuelCards.filter((card) => card.status === 'Do rozliczenia').length;
  const totalUsed = fuelCards.reduce((sum, c) => sum + (parseFloat(String(c.used).replace(',', '.')) || 0), 0);

  return <>
    <ScreenHeader eyebrow="GOSPODARKA PALIWOWA" title="Karty paliwowe" onMenu={onMenu} />

    <Summary items={[
      { value: fuelCards.length, label: 'karty' },
      { value: `${Math.round(totalUsed)} l`, label: 'zużyte łącznie' },
      { value: toSettle, label: 'do rozliczenia' },
    ]} />

    {onAdd ? <PrimaryButton title="Dodaj kartę paliwową" onPress={onAdd} /> : null}

    <Filters options={FILTERS} value={filter} onChange={setFilter} />

    <View style={styles.monthHead}>
      <Text style={styles.monthTitle}>Karty paliwowe</Text>
      <Text style={styles.monthCount}>{visible.length} pozycji</Text>
    </View>

    {visible.map((card) => <FuelCard key={card.id} item={card} />)}
    {visible.length === 0 ? <Text style={styles.emptyText}>Brak kart paliwowych.</Text> : null}
  </>;
}
