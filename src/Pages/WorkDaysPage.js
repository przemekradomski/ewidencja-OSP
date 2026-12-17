import { useState } from 'react';
import { Text, View } from 'react-native';
import { WorkDayCard } from '../Components/Cards';
import { Filters, PrimaryButton, ScreenHeader, Summary } from '../Components/Controls';
import { styles } from '../styles';

const FILTERS = ['Wszystkie', 'Do zatwierdzenia', 'Zatwierdzone'];

export default function WorkDaysPage({ workDays = [], onMenu, onAdd }) {
  const [filter, setFilter] = useState('Wszystkie');
  const visible = filter === 'Wszystkie'
    ? workDays
    : workDays.filter((day) => (filter === 'Zatwierdzone' ? day.status === 'Zatwierdzony' : day.status === 'Do zatwierdzenia'));

  const toApprove = workDays.filter((day) => day.status === 'Do zatwierdzenia').length;
  const totalHours = workDays.reduce((sum, d) => sum + (parseFloat(String(d.hours).replace(',', '.')) || 0), 0);

  return <>
    <ScreenHeader eyebrow="PRACE NA RZECZ JEDNOSTKI" title="Dni gospodarcze" onMenu={onMenu} />

    <Summary items={[
      { value: workDays.length, label: 'dni w ewidencji' },
      { value: `${Math.round(totalHours)} h`, label: 'przepracowanych' },
      { value: toApprove, label: 'do zatwierdzenia' },
    ]} />

    {onAdd ? <PrimaryButton title="Dodaj dzień gospodarczy" onPress={onAdd} /> : null}

    <Filters options={FILTERS} value={filter} onChange={setFilter} />

    <View style={styles.monthHead}>
      <Text style={styles.monthTitle}>Dni gospodarcze</Text>
      <Text style={styles.monthCount}>{visible.length} wpisy</Text>
    </View>

    {visible.map((day) => <WorkDayCard key={day.id} item={day} />)}
    {visible.length === 0 ? <Text style={styles.emptyText}>Brak dni gospodarczych w tym widoku.</Text> : null}
  </>;
}
