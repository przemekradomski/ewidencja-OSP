import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, SafeAreaView, ScrollView, StatusBar, Text, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { AppHeader, BottomTabs } from './src/Components/Controls';
import { COLORS } from './src/constants';
import { api } from './src/api/client';
import { normalizeEvent, normalizeTrip, normalizeVehicle } from './src/api/normalizers';
import LoginPage from './src/Pages/LoginPage';
import DashboardPage from './src/Pages/DashboardPage';
import EventsPage from './src/Pages/EventsPage';
import TripsPage from './src/Pages/TripsPage';
import VehiclesPage from './src/Pages/VehiclesPage';
import HelpPage from './src/Pages/HelpPage';
import EntryFormModal from './src/Pages/EntryFormModal';
import { styles } from './src/styles';

const TOKEN_KEY = 'osp.accessToken';
const EVENT_ROLES = ['ADMIN', 'PREZES', 'NACZELNIK', 'OPIEKUN_MDP'];
const TRIP_ROLES = ['ADMIN', 'PREZES', 'NACZELNIK', 'CZLONEK_OSP'];

export default function App() {
  const [session, setSession] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [activePage, setActivePage] = useState('home');
  const [events, setEvents] = useState([]);
  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [tripFilter, setTripFilter] = useState('Wszystkie');
  const [vehicleFilter, setVehicleFilter] = useState('Wszystkie');
  const [vehicleQuery, setVehicleQuery] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formType, setFormType] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [dataError, setDataError] = useState('');

  async function loadSession(token) {
    const profile = await api.me(token);
    const unit = profile.memberships?.[0];
    if (!unit) throw new Error('To konto nie jest przypisane do żadnej jednostki OSP.');
    const results = await Promise.allSettled([
      api.events(token, unit.unitId), api.trips(token, unit.unitId), api.vehicles(token, unit.unitId),
    ]);
    const errors = [];
    if (results[0].status === 'fulfilled') setEvents((results[0].value || []).map(normalizeEvent));
    else { setEvents([]); errors.push(results[0].reason.message); }
    if (results[1].status === 'fulfilled') setTrips((results[1].value || []).map(normalizeTrip));
    else { setTrips([]); errors.push(results[1].reason.message); }
    if (results[2].status === 'fulfilled') setVehicles((results[2].value || []).map(normalizeVehicle));
    else { setVehicles([]); errors.push(results[2].reason.message); }
    setDataError(errors.length ? `Nie udało się pobrać części danych: ${errors[0]}` : '');
    setSession({ token, user: profile.user, unit, roles: unit.roles || [] });
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        if (token) await loadSession(token);
      } catch (error) {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
        if (active) setLoginError(error.message || 'Sesja wygasła. Zaloguj się ponownie.');
      } finally { if (active) setSessionReady(true); }
    })();
    return () => { active = false; };
  }, []);

  async function login() {
    if (!email.trim() || !password) { setLoginError('Wpisz adres e-mail i hasło.'); return; }
    setBusy(true); setLoginError('');
    try {
      const result = await api.login(email.trim(), password);
      await SecureStore.setItemAsync(TOKEN_KEY, result.accessToken);
      await loadSession(result.accessToken);
      setPassword('');
    } catch (error) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      setLoginError(error.message || 'Nie udało się zalogować.');
    } finally { setBusy(false); }
  }

  async function logout() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setSession(null); setEvents([]); setTrips([]); setVehicles([]); setPassword(''); setLoginError('');
    setActivePage('home');
  }

  const hasRole = (allowed) => session?.roles.some((role) => allowed.includes(role));

  async function addEvent({ title, place, startsAt }) {
    const saved = await api.createEvent(session.token, session.unit.unitId, {
      title: title.trim(), eventType: 'OTHER', startsAt, location: place.trim() || session.unit.unitName,
    });
    setEvents((current) => [normalizeEvent(saved), ...current]);
    setFormType(null);
  }

  async function addTrip({ title, vehicle, crew }) {
    const saved = await api.createTrip(session.token, session.unit.unitId, {
      incidentType: title.trim(), occurredAt: new Date().toISOString(),
      details: [vehicle && `Pojazd: ${vehicle}`, crew && `Załoga: ${crew} osób`].filter(Boolean).join(' · ') || undefined,
    });
    setTrips((current) => [normalizeTrip(saved), ...current]);
    setFormType(null); setActivePage('trips');
  }

  function renderPage() {
    switch (activePage) {
      case 'events': return <EventsPage events={events} onAddEvent={hasRole(EVENT_ROLES) ? () => setFormType('event') : null} />;
      case 'trips': return <TripsPage trips={trips} filter={tripFilter} setFilter={setTripFilter} canView={hasRole(TRIP_ROLES)} onAddTrip={hasRole(TRIP_ROLES) ? () => setFormType('trip') : null} />;
      case 'vehicles': return <VehiclesPage vehicles={vehicles} query={vehicleQuery} setQuery={setVehicleQuery} filter={vehicleFilter} setFilter={setVehicleFilter} />;
      case 'help': return <HelpPage />;
      default: return <DashboardPage events={events} trips={trips} vehicles={vehicles} onAddTrip={hasRole(TRIP_ROLES) ? () => setFormType('trip') : null} onShowEvents={() => setActivePage('events')} onShowTrips={() => setActivePage('trips')} />;
    }
  }

  if (!sessionReady) return <SafeAreaView style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}><ActivityIndicator color={COLORS.ORANGE} /><Text style={{ marginTop: 12 }}>Łączenie z kontem…</Text></SafeAreaView>;

  return <SafeAreaView style={styles.safeArea}>
    <StatusBar barStyle="dark-content" backgroundColor={COLORS.BG} />
    {session ? <>
      <AppHeader active={activePage} userName={session.user.fullName} unitName={session.unit.unitName} onLogout={logout} onNotice={() => Alert.alert('Powiadomienia', 'Nie masz nowych powiadomień.')} />
      <ScrollView style={styles.mainScroll} contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled">
        {dataError ? <Text style={{ color: '#9a5a00', marginBottom: 12 }}>{dataError}</Text> : null}
        {renderPage()}
      </ScrollView>
      <BottomTabs active={activePage} onChange={setActivePage} />
      {formType && <EntryFormModal type={formType} onClose={() => setFormType(null)} onSubmit={formType === 'trip' ? addTrip : addEvent} />}
    </> : <LoginPage email={email} setEmail={setEmail} password={password} setPassword={setPassword} onLogin={login} isSubmitting={busy} error={loginError} onForgotPassword={() => Alert.alert('Reset hasła', 'Skontaktuj się z administratorem swojej jednostki.')} />}
  </SafeAreaView>;
}
