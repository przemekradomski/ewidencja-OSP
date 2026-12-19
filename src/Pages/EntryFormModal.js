import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Field, PrimaryButton } from '../Components/Controls';
import Icon from '../Components/Icon';
import { styles } from '../styles';

const INCIDENT_TYPES = [
  'Pożar',
  'Miejscowe zagrożenie',
  'Alarm fałszywy',
  'Zabezpieczenie rejonu operacyjnego',
];

function pad(number) {
  return String(number).padStart(2, '0');
}

function nowText() {
  const date = new Date();
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function EntryFormModal({ type, vehicles = [], onClose, onSubmit }) {
  const isTrip = type === 'trip';
  const isEvent = type === 'event';
  const isWorkDay = type === 'workday';

  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [startsAt, setStartsAt] = useState(() => {
    const date = new Date(Date.now() + 60 * 60 * 1000);
    date.setMinutes(0, 0, 0);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  });
  const [vehicleIndex, setVehicleIndex] = useState(0);
  const [driverName, setDriverName] = useState('');
  const [commanderName, setCommanderName] = useState('');
  const [rescuers, setRescuers] = useState([]);
  const [location, setLocation] = useState('');
  const [departedAt, setDepartedAt] = useState(nowText);
  const [returnedAt, setReturnedAt] = useState(nowText);
  const [incidentIndex, setIncidentIndex] = useState(0);

  // work day
  const [workDate, setWorkDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  });
  const [hours, setHours] = useState('');
  const [peopleCount, setPeopleCount] = useState('');

  const selectedVehicle = vehicles[vehicleIndex] || null;
  const maxRescuers = selectedVehicle?.seats ? Math.max(0, Number(selectedVehicle.seats) - 2) : 4;

  function parseDateTime(value) {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})$/);
    const date = match ? new Date(`${match[1]}T${match[2]}:00`) : null;
    if (!date || Number.isNaN(date.getTime())) return null;
    return date;
  }
  function parseDateOnly(value) {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})$/);
    return match ? match[1] : null;
  }
  function toNumber(value) {
    const n = Number(String(value).replace(',', '.').trim());
    return Number.isFinite(n) ? n : null;
  }
  function setRescuer(index, value) {
    setRescuers((current) => {
      const next = [...current];
      next[index] = value;
      return next;
    });
  }
  function chooseVehicleIndex(index) {
    const nextIndex = Math.round(index);
    const vehicle = vehicles[nextIndex];
    setVehicleIndex(nextIndex);
    const limit = vehicle?.seats ? Math.max(0, Number(vehicle.seats) - 2) : 4;
    setRescuers((current) => current.slice(0, limit));
  }

  async function submit() {
    try {
      let payload;
      if (isTrip) {
        const start = parseDateTime(departedAt);
        const end = parseDateTime(returnedAt);
        const people = rescuers.map((name) => name.trim()).filter(Boolean);
        if (!start || !end) {
          return Alert.alert('Uzupełnij wyjazd', 'Podaj godzinę wyjazdu i powrotu w formacie RRRR-MM-DD GG:MM.');
        }
        if (end < start) {
          return Alert.alert('Nieprawidłowy czas', 'Godzina powrotu nie może być wcześniejsza niż godzina wyjazdu.');
        }
        if (!location.trim()) return Alert.alert('Uzupełnij wyjazd', 'Podaj miejsce zdarzenia.');
        if (!driverName.trim() || !commanderName.trim()) {
          return Alert.alert('Uzupełnij wyjazd', 'Podaj imię i nazwisko kierowcy oraz dowódcy.');
        }
        if (people.length > maxRescuers) {
          return Alert.alert('Za dużo ratowników', `Dla tej obsady możesz wpisać maksymalnie ${maxRescuers} ratowników.`);
        }
        const incidentType = INCIDENT_TYPES[incidentIndex];
        const vehicleLabel = selectedVehicle?.group || selectedVehicle?.name || '';
        payload = {
          incidentType,
          address: location.trim(),
          occurredAt: start.toISOString(),
          location: location.trim(),
          departedAt: start.toISOString(),
          returnedAt: end.toISOString(),
          driverName: driverName.trim(),
          commanderName: commanderName.trim(),
          rescuers: people,
          ...(selectedVehicle?.id ? { vehicleId: selectedVehicle.id } : {}),
          details: [
            vehicleLabel && `Pojazd: ${vehicleLabel}`,
            `Kierowca: ${driverName.trim()}`,
            `Dowódca: ${commanderName.trim()}`,
            people.length && `Ratownicy: ${people.join(', ')}`,
          ].filter(Boolean).join(' · '),
        };
      } else if (isEvent) {
        if (!title.trim()) return Alert.alert('Uzupełnij wydarzenie', 'Wpisz nazwę wydarzenia.');
        const date = parseDateTime(startsAt);
        if (!date) return Alert.alert('Nieprawidłowa data', 'Wpisz datę i godzinę w formacie RRRR-MM-DD GG:MM.');
        payload = { title, place, startsAt: date.toISOString() };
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
      : 'Dodaj dzień gospodarczy';

  return (
    <View style={styles.modalScrim}>
      <View style={styles.formCard}>
        <View style={styles.sheetHandle} />
        <View style={styles.formHeader}>
          <Text style={styles.formTitle}>{heading}</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Zamknij formularz" style={styles.formClose}>
            <Icon name="close" size={21} color="#6c7889" />
          </Pressable>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {isTrip ? (
            <>
              <Text style={styles.fieldLabel}>Rodzaj zdarzenia</Text>
              {Platform.OS === 'web' ? (
                <select
                  value={INCIDENT_TYPES[incidentIndex]}
                  onChange={(e) => {
                    const idx = INCIDENT_TYPES.indexOf(e.target.value);
                    setIncidentIndex(idx >= 0 ? idx : 0);
                  }}
                  style={{
                    height: 44,
                    borderRadius: 10,
                    paddingLeft: 10,
                    paddingRight: 10,
                    marginBottom: 14,
                    border: '1px solid #d8dde6',
                    backgroundColor: '#fff',
                    color: '#1f2a37',
                    fontSize: 14,
                    width: '100%',
                  }}
                >
                  <option value="Pożar">Pożar</option>
                  <option value="Miejscowe zagrożenie">Miejscowe zagrożenie</option>
                  <option value="Alarm fałszywy">Alarm fałszywy</option>
                  <option value="Zabezpieczenie rejonu operacyjnego">Zabezpieczenie rejonu operacyjnego</option>
                </select>
              ) : (
                <View style={{ marginBottom: 12 }}>
                  {INCIDENT_TYPES.map((opt, index) => {
                    const active = index === incidentIndex;
                    return (
                      <Pressable
                        key={opt}
                        onPress={() => setIncidentIndex(index)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        style={[styles.chip, active && styles.chipActive, { marginBottom: 8, alignSelf: 'flex-start' }]}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}

              <Field label="Miejsce zdarzenia" value={location} onChangeText={setLocation} placeholder="np. ul. Kwiatowa 12, Wołomin" />
              <Field label="Godzina wyjazdu (RRRR-MM-DD GG:MM)" value={departedAt} onChangeText={setDepartedAt} placeholder="2026-12-18 18:00" />
              <Field label="Godzina powrotu (RRRR-MM-DD GG:MM)" value={returnedAt} onChangeText={setReturnedAt} placeholder="2026-12-18 20:00" />

              <Text style={styles.fieldLabel}>Pojazd</Text>
              {vehicles.length > 0 ? (
                Platform.OS === 'web' ? (
                  <select
                    value={String(vehicleIndex)}
                    onChange={(e) => chooseVehicleIndex(Number(e.target.value))}
                    style={{
                      height: 44,
                      borderRadius: 10,
                      paddingLeft: 10,
                      paddingRight: 10,
                      marginBottom: 14,
                      border: '1px solid #d8dde6',
                      backgroundColor: '#fff',
                      color: '#1f2a37',
                      fontSize: 14,
                      width: '100%',
                    }}
                  >
                    {vehicles.map((vehicle, index) => (
                      <option key={vehicle.id || index} value={String(index)}>
                        {(vehicle.group || vehicle.name) + (vehicle.seats ? ` (obsada ${vehicle.seats} os.)` : '')}
                      </option>
                    ))}
                  </select>
                ) : (
                  <View style={{ marginBottom: 12 }}>
                    {vehicles.map((vehicle, index) => {
                      const active = index === vehicleIndex;
                      const label = (vehicle.group || vehicle.name) + (vehicle.seats ? ` (obsada ${vehicle.seats} os.)` : '');
                      return (
                        <Pressable
                          key={vehicle.id || index}
                          onPress={() => chooseVehicleIndex(index)}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active }}
                          style={[styles.chip, active && styles.chipActive, { marginBottom: 8, alignSelf: 'flex-start' }]}
                        >
                          <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )
              ) : (
                <Text style={[styles.listHint, { marginBottom: 12 }]}>Brak pojazdów do wyboru.</Text>
              )}

              <Field label="Imię i nazwisko kierowcy" value={driverName} onChangeText={setDriverName} placeholder="np. Jan Kowalski" />
              <Field label="Imię i nazwisko dowódcy" value={commanderName} onChangeText={setCommanderName} placeholder="np. Anna Nowak" />

              <Text style={[styles.fieldLabel, { marginBottom: 2 }]}>
                Ratownicy ({rescuers.length}/{maxRescuers})
              </Text>
              <Text style={[styles.listHint, { marginBottom: 10 }]}>
                {selectedVehicle?.seats
                  ? `Obsada ${selectedVehicle.seats}-osobowa: kierowca, dowódca i maks. ${maxRescuers} ratowników.`
                  : 'Maksymalnie 4 ratowników.'}
              </Text>
              {Array.from({ length: maxRescuers }, (_, index) => (
                <Field
                  key={index}
                  label={`Ratownik ${index + 1}`}
                  value={rescuers[index] || ''}
                  onChangeText={(value) => setRescuer(index, value)}
                  placeholder="Imię i nazwisko"
                />
              ))}
              <PrimaryButton title="Zapisz wyjazd" onPress={submit} />
            </>
          ) : null}

          {isEvent ? (
            <>
              <Field label="Nazwa wydarzenia" value={title} onChangeText={setTitle} placeholder="np. Ćwiczenia PPOŻ" />
              <Field label="Miejsce" value={place} onChangeText={setPlace} placeholder="np. Remiza OSP Wołomin" />
              <Field label="Data i godzina (RRRR-MM-DD GG:MM)" value={startsAt} onChangeText={setStartsAt} placeholder="2026-12-10 18:00" />
              <PrimaryButton title="Zapisz wydarzenie" onPress={submit} />
            </>
          ) : null}

          {isWorkDay ? (
            <>
              <Field label="Nazwa prac" value={title} onChangeText={setTitle} placeholder="np. Porządkowanie remizy" />
              <Field label="Data (RRRR-MM-DD)" value={workDate} onChangeText={setWorkDate} placeholder="2026-05-12" />
              <Field label="Liczba godzin" value={hours} onChangeText={setHours} placeholder="np. 6" keyboardType="numeric" />
              <Field label="Liczba osób" value={peopleCount} onChangeText={setPeopleCount} placeholder="np. 9" keyboardType="numeric" />
              <PrimaryButton title="Zapisz dzień gospodarczy" onPress={submit} />
            </>
          ) : null}
        </ScrollView>
      </View>
    </View>
  );
}
