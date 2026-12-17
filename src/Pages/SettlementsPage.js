import { useState } from 'react';
import { Text } from 'react-native';
import { SettlementCard } from '../Components/Cards';
import { Filters, PrimaryButton, ScreenHeader, Summary } from '../Components/Controls';
import { styles } from '../styles';

const FILTERS = ['Do rozliczenia', 'Wysłane', 'Wszystkie'];

export default function SettlementsPage({ settlements = [], onMenu, onAdd }) {
  const [filter, setFilter] = useState('Do rozliczenia');
  const visible = filter === 'Wszystkie'
    ? settlements
    : settlements.filter((item) => (filter === 'Wysłane' ? item.status === 'Wysłany' : item.status === 'Do rozliczenia'));

  const toPay = settlements.filter((s) => s.status === 'Do rozliczenia').reduce((sum, s) => sum + (s.amountValue || 0), 0);

  return <>
    <ScreenHeader eyebrow="ROZLICZENIA OSP" title="Meldunki ekwiwalentu" onMenu={onMenu} />

    <Summary items={[
      { value: settlements.length, label: 'meldunki' },
      { value: settlements.filter((s) => s.status === 'Do rozliczenia').length, label: 'do rozliczenia' },
      { value: `${toPay.toFixed(0)} zł`, label: 'do wypłaty' },
    ]} />

    {onAdd ? <PrimaryButton title="Utwórz meldunek rozliczeniowy" onPress={onAdd} icon="document-text-outline" /> : null}

    <Filters options={FILTERS} value={filter} onChange={setFilter} />

    {visible.map((item) => <SettlementCard key={item.id} item={item} />)}
    {visible.length === 0 ? <Text style={styles.emptyText}>Brak meldunków w tym widoku.</Text> : null}
  </>;
}
