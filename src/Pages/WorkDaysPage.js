import { useState } from 'react';
import { Text, View } from 'react-native';
import { WorkDayCard } from '../Components/Cards';
import { Filters, PrimaryButton, ScreenHeader, Summary } from '../Components/Controls';
import { workDays } from '../constants';
import { styles } from '../styles';

const FILTERS = ['Wszystkie', 'Do zatwierdzenia', 'Zatwierdzone'];

export default function WorkDaysPage({ onMenu, onAdd }) {
  const [filter, setFilter] = useState('Wszystkie');
  const visible = filter === 'Wszystkie'
    ? workDays
    : workDays.filter((day) => (filter === 'Zatwierdzone' ? day.status === 'Zatwierdzony' : day.status === 'Do zatwierdzenia'));

  return <>
    <ScreenHeader eyebrow="PRACE NA RZECZ JEDNOSTKI" title="Dni gospodarcze" onMenu={onMenu} />

    <Summary items={[
      { value: 12, label: 'dni w 2026' },
      { value: '86 h', label: 'przepracowanych' },
      { value: workDays.filter((day) => day.status === 'Do zatwierdzenia').length, label: 'do zatwierdzenia' },
    ]} />

    <PrimaryButton title="Dodaj dzień gospodarczy" onPress={onAdd} />

    <Filters options={FILTERS} value={filter} onChange={setFilter} />

    <View style={styles.monthHead}>
      <Text style={styles.monthTitle}>Maj 2026</Text>
      <Text style={styles.monthCount}>{visible.length} wpisy</Text>
    </View>

    {visible.map((day) => <WorkDayCard key={day.id} item={day} />)}
    {visible.length === 0 ? <Text style={styles.emptyText}>Brak dni gospodarczych w tym widoku.</Text> : null}
  </>;
}
