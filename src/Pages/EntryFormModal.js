import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Field, PrimaryButton } from '../Components/Controls';
import Icon from '../Components/Icon';
import { styles } from '../styles';

export default function EntryFormModal({ type, onClose, onSubmit }) {
  const isTrip = type === 'trip';
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [startsAt, setStartsAt] = useState(() => {
    const date = new Date(Date.now() + 60 * 60 * 1000);
    date.setMinutes(0, 0, 0);
    const pad = (number) => String(number).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  });
  const [vehicle, setVehicle] = useState('');
  const [crew, setCrew] = useState('');

  async function submit() {
    if (!title.trim()) return Alert.alert(isTrip ? 'Uzupełnij wyjazd' : 'Uzupełnij wydarzenie', isTrip ? 'Wpisz rodzaj zdarzenia.' : 'Wpisz nazwę wydarzenia.');
    let payload = isTrip ? { title, vehicle, crew } : null;
    if (!isTrip) {
      const match = startsAt.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})$/);
      const date = match ? new Date(`${match[1]}T${match[2]}:00`) : null;
      if (!date || Number.isNaN(date.getTime())) return Alert.alert('Nieprawidłowa data', 'Wpisz datę i godzinę w formacie RRRR-MM-DD GG:MM.');
      payload = { title, place, startsAt: date.toISOString() };
    }
    try { await onSubmit(payload); }
    catch (error) { Alert.alert('Nie udało się zapisać', error.message || 'Spróbuj ponownie.'); }
  }

  return <View style={styles.modalScrim}><View style={styles.formCard}>
    <View style={styles.sheetHandle} />
    <View style={styles.formHeader}><Text style={styles.formTitle}>{isTrip ? 'Dodaj wyjazd alarmowy' : 'Dodaj wydarzenie'}</Text><Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Zamknij formularz" style={styles.formClose}><Icon name="close" size={21} color="#6c7889" /></Pressable></View>
    {isTrip ? <><Field label="Rodzaj zdarzenia" value={title} onChangeText={setTitle} placeholder="np. Pożar mieszkania" /><Field label="Pojazd" value={vehicle} onChangeText={setVehicle} placeholder="np. GBA-Rt" /><Field label="Liczba osób w załodze" value={crew} onChangeText={setCrew} placeholder="np. 6" keyboardType="numeric" /><PrimaryButton title="Zapisz wyjazd" onPress={submit} /></> : <><Field label="Nazwa wydarzenia" value={title} onChangeText={setTitle} placeholder="np. Ćwiczenia PPOŻ" /><Field label="Miejsce" value={place} onChangeText={setPlace} placeholder="np. Remiza OSP Wołomin" /><Field label="Data i godzina (RRRR-MM-DD GG:MM)" value={startsAt} onChangeText={setStartsAt} placeholder="2026-12-10 18:00" /><PrimaryButton title="Zapisz wydarzenie" onPress={submit} /></>}
  </View></View>;
}
