import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Field, PrimaryButton } from '../Components/Controls';
import Icon from '../Components/Icon';
import { styles } from '../styles';

export default function EntryFormModal({ type, onClose, onSubmit }) {
  const isTrip = type === 'trip';
  const isEvent = type === 'event';
  const isFuel = type === 'fuel';
  const isWorkDay = type === 'workday';
  const isSettlement = type === 'settlement';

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

  // fuel
  const [cardNumber, setCardNumber] = useState('');
  const [monthLabel, setMonthLabel] = useState('');
  const [limitLiters, setLimitLiters] = useState('');
  const [usedLiters, setUsedLiters] = useState('');

  // work day
  const [workDate, setWorkDate] = useState(() => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  });
  const [hours, setHours] = useState('');
  const [peopleCount, setPeopleCount] = useState('');

  // settlement
  const [details, setDetails] = useState('');
  const [amount, setAmount] = useState('');

  function parseDateTime(value) {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})$/);
    const date = match ? new Date(`${match[1]}T${match[2]}:00`) : null;
    if (!date || Number.isNaN(date.getTime())) return null;
    return date;
  }
  function parseDateOnly(value) {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})$/);
    if (!match) return null;
    return match[1];
  }
  function toNumber(value) {
    const n = Number(String(value).replace(',', '.').trim());
    return Number.isFinite(n) ? n : null;
  }

  async function submit() {
    try {
      let payload;
      if (isTrip) {
        if (!title.trim()) return Alert.alert('Uzupełnij wyjazd', 'Wpisz rodzaj zdarzenia.');
        payload = { title, vehicle, crew };
      } else if (isEvent) {
        if (!title.trim()) return Alert.alert('Uzupełnij wydarzenie', 'Wpisz nazwę wydarzenia.');
        const date = parseDateTime(startsAt);
        if (!date) return Alert.alert('Nieprawidłowa data', 'Wpisz datę i godzinę w formacie RRRR-MM-DD GG:MM.');
        payload = { title, place, startsAt: date.toISOString() };
      } else if (isFuel) {
        if (!title.trim() || !cardNumber.trim() || !monthLabel.trim()) {
          return Alert.alert('Uzupełnij kartę paliwową', 'Podaj pojazd, numer karty i miesiąc.');
        }
        const limit = limitLiters.trim() ? toNumber(limitLiters) : null;
        const used = usedLiters.trim() ? toNumber(usedLiters) : 0;
        if ((limitLiters.trim() && limit === null) || used === null || (limit !== null && limit < 0) || used < 0) {
          return Alert.alert('Nieprawidłowe wartości', 'Limity i zużycie muszą być liczbami nieujemnymi.');
        }
        payload = {
          vehicleName: title.trim(),
          cardNumber: cardNumber.trim(),
          monthlyLimitLiters: limit,
          usedLiters: used,
          monthLabel: monthLabel.trim(),
          status: 'DO_ROZLICZENIA',
        };
      } else if (isWorkDay) {
        if (!title.trim()) return Alert.alert('Uzupełnij dzień gospodarczy', 'Wpisz nazwę prac.');
        const wd = parseDateOnly(workDate);
        const h = toNumber(hours);
        const p = toNumber(peopleCount);
        if (!wd) return Alert.alert('Nieprawidłowa data', 'Wpisz datę w formacie RRRR-MM-DD.');
        if (h === null || h <= 0 || p === null || !Number.isInteger(p) || p <= 0) {
          return Alert.alert('Nieprawidłowe wartości', 'Podaj dodatnią liczbę godzin i liczbę osób.');
        }
        payload = { title: title.trim(), workDate: wd, hours: h, peopleCount: p, status: 'DO_ZATWIERDZENIA' };
      } else if (isSettlement) {
        if (!title.trim()) return Alert.alert('Uzupełnij meldunek', 'Wpisz tytuł meldunku/rozliczenia.');
        const a = amount.trim() ? toNumber(amount) : 0;
        if (a === null || a < 0) return Alert.alert('Nieprawidłowa kwota', 'Kwota musi być liczbą nieujemną.');
        payload = { title: title.trim(), details: details.trim() || null, amountPln: a, status: 'DO_ROZLICZENIA' };
      } else {
        return;
      }
      await onSubmit(payload);
    } catch (error) {
      Alert.alert('Nie udało się zapisać', error.message || 'Spróbuj ponownie.');
    }
  }

  const heading = isTrip ? 'Dodaj wyjazd alarmowy'
    : isEvent ? 'Dodaj wydarzenie'
      : isFuel ? 'Dodaj kartę paliwową'
        : isWorkDay ? 'Dodaj dzień gospodarczy'
          : 'Utwórz meldunek rozliczeniowy';

  return <View style={styles.modalScrim}><View style={styles.formCard}>
    <View style={styles.sheetHandle} />
    <View style={styles.formHeader}>
      <Text style={styles.formTitle}>{heading}</Text>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Zamknij formularz" style={styles.formClose}>
        <Icon name="close" size={21} color="#6c7889" />
      </Pressable>
    </View>

    {isTrip ? <>
      <Field label="Rodzaj zdarzenia" value={title} onChangeText={setTitle} placeholder="np. Pożar mieszkania" />
      <Field label="Pojazd" value={vehicle} onChangeText={setVehicle} placeholder="np. GBA-Rt" />
      <Field label="Liczba osób w załodze" value={crew} onChangeText={setCrew} placeholder="np. 6" keyboardType="numeric" />
      <PrimaryButton title="Zapisz wyjazd" onPress={submit} />
    </> : null}

    {isEvent ? <>
      <Field label="Nazwa wydarzenia" value={title} onChangeText={setTitle} placeholder="np. Ćwiczenia PPOŻ" />
      <Field label="Miejsce" value={place} onChangeText={setPlace} placeholder="np. Remiza OSP Wołomin" />
      <Field label="Data i godzina (RRRR-MM-DD GG:MM)" value={startsAt} onChangeText={setStartsAt} placeholder="2026-12-10 18:00" />
      <PrimaryButton title="Zapisz wydarzenie" onPress={submit} />
    </> : null}

    {isFuel ? <>
      <Field label="Pojazd / nazwa" value={title} onChangeText={setTitle} placeholder="np. MAN TGM 13.290" />
      <Field label="Numer karty" value={cardNumber} onChangeText={setCardNumber} placeholder="np. **** 4471" />
      <Field label="Miesiąc rozliczenia" value={monthLabel} onChangeText={setMonthLabel} placeholder="np. Maj 2026" />
      <Field label="Limit miesięczny (l)" value={limitLiters} onChangeText={setLimitLiters} placeholder="np. 420" keyboardType="numeric" />
      <Field label="Zużycie (l)" value={usedLiters} onChangeText={setUsedLiters} placeholder="np. 186" keyboardType="numeric" />
      <PrimaryButton title="Zapisz kartę paliwową" onPress={submit} />
    </> : null}

    {isWorkDay ? <>
      <Field label="Nazwa prac" value={title} onChangeText={setTitle} placeholder="np. Porządkowanie remizy" />
      <Field label="Data (RRRR-MM-DD)" value={workDate} onChangeText={setWorkDate} placeholder="2026-05-12" />
      <Field label="Liczba godzin" value={hours} onChangeText={setHours} placeholder="np. 6" keyboardType="numeric" />
      <Field label="Liczba osób" value={peopleCount} onChangeText={setPeopleCount} placeholder="np. 9" keyboardType="numeric" />
      <PrimaryButton title="Zapisz dzień gospodarczy" onPress={submit} />
    </> : null}

    {isSettlement ? <>
      <Field label="Tytuł meldunku" value={title} onChangeText={setTitle} placeholder="np. Wyjazd 024 – Pożar mieszkania" />
      <Field label="Szczegóły" value={details} onChangeText={setDetails} placeholder="np. 02 gru 2026 · 6 godzin · 3 ratowników" />
      <Field label="Kwota (zł)" value={amount} onChangeText={setAmount} placeholder="np. 96" keyboardType="numeric" />
      <PrimaryButton title="Zapisz meldunek" onPress={submit} icon="document-text-outline" />
    </> : null}
  </View></View>;
}
