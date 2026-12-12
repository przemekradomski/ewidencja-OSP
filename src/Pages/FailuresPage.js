import { useState } from 'react';
import { Text } from 'react-native';
import { FailureCard } from '../Components/Cards';
import { Filters, PrimaryButton, ScreenHeader, Summary } from '../Components/Controls';
import { failures } from '../constants';
import { styles } from '../styles';

const FILTERS = ['Wszystkie', 'Otwarte', 'Naprawione'];

export default function FailuresPage({ onMenu, onAdd }) {
  const [filter, setFilter] = useState('Wszystkie');
  const visible = filter === 'Wszystkie'
    ? failures
    : failures.filter((item) => (filter === 'Naprawione' ? item.status === 'Naprawiona' : item.status !== 'Naprawiona'));

  return <>
    <ScreenHeader eyebrow="ZGŁOSZENIA SERWISOWE" title="Awarie" onMenu={onMenu} />

    <Summary items={[
      { value: failures.filter((item) => item.status === 'Otwarte').length, label: 'otwarte' },
      { value: failures.filter((item) => item.status === 'W naprawie').length, label: 'w naprawie' },
      { value: 8, label: 'zamknięte' },
    ]} />

    <PrimaryButton title="Zgłoś awarię" onPress={onAdd} />

    <Filters options={FILTERS} value={filter} onChange={setFilter} />

    {visible.map((item) => <FailureCard key={item.id} item={item} />)}
    {visible.length === 0 ? <Text style={styles.emptyText}>Brak zgłoszeń w tym widoku.</Text> : null}
  </>;
}
