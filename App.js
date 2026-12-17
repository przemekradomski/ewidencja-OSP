import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, SafeAreaView, ScrollView, StatusBar, Text } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { COLORS, initialEvents, initialTrips, initialVehicles } from './src/constants';
import { api } from './src/api/client';
import { normalizeEvent, normalizeFuelCard, normalizeSettlement, normalizeTrip, normalizeVehicle, normalizeWorkDay } from './src/api/normalizers';
import Drawer from './src/Components/Drawer';
import LoginPage from './src/Pages/LoginPage';
import DashboardPage from './src/Pages/DashboardPage';
import EventsPage from './src/Pages/EventsPage';
import TripsPage from './src/Pages/TripsPage';
import EquipmentPage from './src/Pages/EquipmentPage';
import MorePage from './src/Pages/MorePage';
import FuelCardsPage from './src/Pages/FuelCardsPage';
import WorkDaysPage from './src/Pages/WorkDaysPage';
import FailuresPage from './src/Pages/FailuresPage';
import SettlementsPage from './src/Pages/SettlementsPage';
import HelpPage from './src/Pages/HelpPage';
import EntryFormModal from './src/Pages/EntryFormModal';
import { styles } from './src/styles';

const TOKEN_KEY = 'osp.accessToken';
const EVENT_ROLES = ['ADMIN', 'PREZES', 'NACZELNIK', 'OPIEKUN_MDP'];
const TRIP_ROLES = ['ADMIN', 'PREZES', 'NACZELNIK', 'CZLONEK_OSP'];
const FUEL_ROLES = ['ADMIN', 'PREZES', 'NACZELNIK', 'GMINA', 'GOSPODARZ'];
const WORKDAY_ROLES = ['ADMIN', 'PREZES', 'NACZELNIK', 'GOSPODARZ']; // gospodarz dodaje
const SETTLEMENT_ROLES = ['ADMIN', 'PREZES', 'NACZELNIK', 'GMINA', 'CZLONEK_OSP'];

export default function App() {
  const [session, setSession] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [activePage, setActivePage] = useState('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [events, setEvents] = useState(initialEvents);
  const [trips, setTrips] = useState(initialTrips);
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [fuelCards, setFuelCards] = useState([]);
  const [workDays, setWorkDays] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [tripFilter, setTripFilter] = useState('Wszystkie');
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
      api.events(token, unit.unitId),
      api.trips(token, unit.unitId),
      api.vehicles(token, unit.unitId),
      api.fuelCards(token, unit.unitId),
      api.workDays(token, unit.unitId),
      api.settlements(token, unit.unitId),
    ]);
    const errors = [];
    if (results[0].status === 'fulfilled') setEvents((results[0].value || []).map(normalizeEvent));
    else errors.push(results[0].reason.message);
    if (results[1].status === 'fulfilled') setTrips((results[1].value || []).map(normalizeTrip));
    else errors.push(results[1].reason.message);
    if (results[2].status === 'fulfilled') setVehicles((results[2].value || []).map(normalizeVehicle));
    else errors.push(results[2].reason.message);
    if (results[3].status === 'fulfilled') setFuelCards((results[3].value || []).map(normalizeFuelCard));
    else errors.push(results[3].reason.message);
    if (results[4].status === 'fulfilled') setWorkDays((results[4].value || []).map(normalizeWorkDay));
    else errors.push(results[4].reason.message);
    if (results[5].status === 'fulfilled') setSettlements((results[5].value || []).map(normalizeSettlement));
    else errors.push(results[5].reason.message);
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
    setSession(null); setEvents(initialEvents); setTrips(initialTrips); setVehicles(initialVehicles);
    setFuelCards([]); setWorkDays([]); setSettlements([]);
    setPassword(''); setLoginError(''); setDataError('');
    setActivePage('home'); setDrawerOpen(false);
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

  async function addFuelCard(payload) {
    const saved = await api.createFuelCard(session.token, session.unit.unitId, payload);
    setFuelCards((current) => [normalizeFuelCard(saved), ...current]);
    setFormType(null); setActivePage('fuel');
  }

  async function addWorkDay(payload) {
    const saved = await api.createWorkDay(session.token, session.unit.unitId, payload);
    setWorkDays((current) => [normalizeWorkDay(saved), ...current]);
    setFormType(null); setActivePage('workdays');
  }

  async function addSettlement(payload) {
    const saved = await api.createSettlement(session.token, session.unit.unitId, payload);
    setSettlements((current) => [normalizeSettlement(saved), ...current]);
    setFormType(null); setActivePage('settlements');
  }

  function navigate(page) {
    setActivePage(page);
    setDrawerOpen(false);
  }

  function soon() {
    Alert.alert('W przygotowaniu', 'Ta funkcja nie jest jeszcze podłączona do backendu.');
  }

  function renderPage() {
    const onMenu = () => setDrawerOpen(true);
    switch (activePage) {
      case 'events':
        return <EventsPage events={events} onMenu={onMenu} onAddEvent={hasRole(EVENT_ROLES) ? () => setFormType('event') : null} />;
      case 'trips':
        return (
          <TripsPage
            trips={trips}
            filter={tripFilter}
            setFilter={setTripFilter}
            onMenu={onMenu}
            canView={hasRole(TRIP_ROLES)}
            onAddTrip={hasRole(TRIP_ROLES) ? () => setFormType('trip') : null}
          />
        );
      case 'equipment':
        return <EquipmentPage vehicles={vehicles} onMenu={onMenu} />;
      case 'more':
        return <MorePage onMenu={onMenu} onNavigate={navigate} />;
      case 'fuel':
        return <FuelCardsPage fuelCards={fuelCards} onMenu={onMenu} onAdd={hasRole(FUEL_ROLES) ? () => setFormType('fuel') : null} />;
      case 'workdays':
        return <WorkDaysPage workDays={workDays} onMenu={onMenu} onAdd={hasRole(WORKDAY_ROLES) ? () => setFormType('workday') : null} />;
      case 'failures':
        return <FailuresPage onMenu={onMenu} onAdd={soon} />;
      case 'settlements':
        return <SettlementsPage settlements={settlements} onMenu={onMenu} onAdd={hasRole(SETTLEMENT_ROLES) ? () => setFormType('settlement') : null} />;
      case 'help':
        return <HelpPage onMenu={onMenu} onLogout={logout} />;
      default:
        return (
          <DashboardPage
            events={events}
            trips={trips}
            vehicles={vehicles}
            unitName={session?.unit?.unitName}
            userName={session?.user?.fullName}
            onMenu={onMenu}
            onAddTrip={hasRole(TRIP_ROLES) ? () => setFormType('trip') : null}
            onShowEvents={() => navigate('events')}
            onShowTrips={() => navigate('trips')}
            onNotice={() => Alert.alert('Powiadomienia', 'Nie masz nowych powiadomień.')}
          />
        );
    }
  }

  if (!sessionReady) {
    return (
      <SafeAreaView style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator color={COLORS.RED} />
        <Text style={{ marginTop: 12, color: COLORS.MUTED }}>Łączenie z kontem…</Text>
      </SafeAreaView>
    );
  }

  const submitByType = { trip: addTrip, event: addEvent, fuel: addFuelCard, workday: addWorkDay, settlement: addSettlement };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.BG} />
      {session ? (
        <>
          <ScrollView
            key={activePage}
            style={styles.mainScroll}
            contentContainerStyle={styles.screen}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {dataError ? <Text style={{ color: '#9a5a00', marginBottom: 12, fontSize: 12 }}>{dataError}</Text> : null}
            {renderPage()}
          </ScrollView>
          <Drawer
            visible={drawerOpen}
            active={activePage}
            onClose={() => setDrawerOpen(false)}
            onSelect={navigate}
            unitName={session.unit?.unitName}
            userName={session.user?.fullName}
          />
          {formType ? (
            <EntryFormModal
              type={formType}
              onClose={() => setFormType(null)}
              onSubmit={submitByType[formType]}
            />
          ) : null}
        </>
      ) : (
        <LoginPage
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          onLogin={login}
          isSubmitting={busy}
          error={loginError}
          onForgotPassword={() => Alert.alert('Reset hasła', 'Skontaktuj się z administratorem swojej jednostki.')}
        />
      )}
    </SafeAreaView>
  );
}
