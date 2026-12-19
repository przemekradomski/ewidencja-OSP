import { Platform, StatusBar, StyleSheet } from 'react-native';
import { COLORS } from './constants';

const { RED, RED_DARK, RED_SOFT, INK, MUTED, BG, LINE, GREEN, GREEN_SOFT, AMBER, AMBER_SOFT, BLUE, BLUE_SOFT } = COLORS;
const ANDROID_TOP = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;

export const styles = StyleSheet.create({
  /* ---------- Layout ---------- */
  safeArea: { flex: 1, backgroundColor: BG, paddingTop: ANDROID_TOP },
  screen: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 34 },
  mainScroll: { flex: 1 },

  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  iconButton: {
    width: 46, height: 46, borderRadius: 15, backgroundColor: '#fff',
    borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center',
  },

  headerBlock: { marginBottom: 18 },
  eyebrow: { color: MUTED, fontSize: 10, fontWeight: '800', letterSpacing: 1.6, marginBottom: 6 },
  screenTitle: { color: INK, fontSize: 27, fontWeight: '800', letterSpacing: -0.7 },
  screenSubtitle: { color: MUTED, fontSize: 12.5, lineHeight: 18, marginTop: 8 },

  /* ---------- Hero / readiness ---------- */
  hero: { backgroundColor: INK, borderRadius: 20, padding: 18, marginBottom: 16 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroEyebrow: { color: '#9fb0c6', fontSize: 9.5, fontWeight: '800', letterSpacing: 1.4 },
  heroBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  heroBadgeOk: { backgroundColor: '#2c5545' },
  heroBadgeWarn: { backgroundColor: '#5b3a1d' },
  heroBadgeText: { color: '#b8f0d7', fontSize: 11, fontWeight: '700' },
  heroBadgeTextWarn: { color: '#ffd9a3' },
  heroStats: { flexDirection: 'row', marginTop: 20 },
  heroStat: { flex: 1 },
  heroStatValue: { color: '#fff', fontSize: 25, fontWeight: '800', letterSpacing: -0.5 },
  heroStatLabel: { color: '#aab6c6', fontSize: 10.5, marginTop: 4, paddingRight: 6, lineHeight: 14 },

  /* ---------- Buttons ---------- */
  primaryButton: {
    height: 52, borderRadius: 15, backgroundColor: RED, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', marginBottom: 18,
  },
  primaryText: { color: '#fff', fontSize: 13.5, fontWeight: '700' },
  secondaryButton: {
    height: 52, borderRadius: 15, backgroundColor: '#fff', borderWidth: 1, borderColor: LINE,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 22,
  },
  secondaryText: { color: INK, fontSize: 13.5, fontWeight: '700' },

  /* ---------- Sections ---------- */
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, marginBottom: 11 },
  sectionTitle: { color: INK, fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  sectionAction: { color: RED, fontSize: 12, fontWeight: '700' },

  /* ---------- Cards ---------- */
  card: { backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: LINE, padding: 14, marginBottom: 10 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start' },
  cardTitle: { color: INK, fontSize: 13.5, fontWeight: '800', letterSpacing: -0.1 },
  cardMeta: { color: MUTED, fontSize: 11.5, lineHeight: 16, marginTop: 3 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  metaText: { color: MUTED, fontSize: 11.5, flexShrink: 1 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, gap: 8 },

  pill: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, fontSize: 10.5, fontWeight: '700', overflow: 'hidden' },
  pillGreen: { color: GREEN, backgroundColor: GREEN_SOFT },
  pillAmber: { color: AMBER, backgroundColor: AMBER_SOFT },
  pillBlue: { color: BLUE, backgroundColor: BLUE_SOFT },
  pillRed: { color: RED_DARK, backgroundColor: RED_SOFT },
  pillNeutral: { color: MUTED, backgroundColor: '#eef1f5' },

  /* ---------- Summary counters ---------- */
  summaryCard: {
    backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: LINE,
    flexDirection: 'row', paddingVertical: 16, marginBottom: 16,
  },
  summaryItem: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  summaryValue: { color: INK, fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  summaryLabel: { color: MUTED, fontSize: 9.5, marginTop: 4, textAlign: 'center', lineHeight: 13 },
  summaryDivider: { width: 1, backgroundColor: LINE, marginVertical: 4 },

  /* ---------- Filters ---------- */
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1, borderColor: LINE },
  chipActive: { backgroundColor: INK, borderColor: INK },
  chipText: { color: MUTED, fontSize: 11.5, fontWeight: '600' },
  chipTextActive: { color: '#fff' },

  searchInput: {
    height: 48, backgroundColor: '#fff', borderRadius: 15, borderWidth: 1, borderColor: LINE,
    paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  searchText: { flex: 1, paddingVertical: 0, color: INK, fontSize: 13 },

  /* ---------- Event card ---------- */
  eventDate: { width: 48, paddingTop: 1 },
  eventDay: { color: RED, fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  eventMonth: { color: MUTED, fontSize: 9.5, fontWeight: '700', letterSpacing: 1.2, marginTop: 2 },
  eventBody: { flex: 1 },
  eventHeadRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },

  /* ---------- Trip card ---------- */
  tripIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: RED_SOFT, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  tripBody: { flex: 1 },
  tripHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tripNumber: { color: MUTED, fontSize: 10, fontWeight: '800', letterSpacing: 1, marginTop: 3 },

  /* ---------- Vehicle card ---------- */
  vehicleIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: RED_SOFT, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  vehicleBody: { flex: 1 },
  fuelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  fuelLabel: { color: MUTED, fontSize: 11 },
  fuelValue: { color: INK, fontSize: 11.5, fontWeight: '700' },
  fuelTrack: { height: 6, borderRadius: 999, backgroundColor: '#eef1f5', marginTop: 8, overflow: 'hidden' },
  fuelFill: { height: '100%', borderRadius: 999, backgroundColor: GREEN },

  /* ---------- Menu rows ---------- */
  menuIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: RED_SOFT, alignItems: 'center', justifyContent: 'center' },
  menuTitle: { color: INK, fontSize: 13.5, fontWeight: '800' },
  menuDesc: { color: MUTED, fontSize: 11.5, lineHeight: 16, marginTop: 3 },

  /* ---------- Drawer ---------- */
  drawerScrim: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(16,24,38,0.45)', paddingTop: ANDROID_TOP },
  drawerPanel: { height: '100%', width: '88%', backgroundColor: BG, paddingHorizontal: 20, paddingBottom: 24, borderTopRightRadius: 26, borderBottomRightRadius: 26 },
  drawerBrand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  drawerLogo: { width: 48, height: 48, borderRadius: 15, backgroundColor: RED, alignItems: 'center', justifyContent: 'center' },
  drawerBrandName: { color: INK, fontSize: 19, fontWeight: '800', letterSpacing: -0.5 },
  drawerBrandSub: { color: MUTED, fontSize: 11, marginTop: 1 },
  drawerClose: { width: 42, height: 42, borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' },
  drawerLabel: { color: MUTED, fontSize: 10, fontWeight: '800', letterSpacing: 1.6, marginTop: 26 },
  drawerTitle: { color: INK, fontSize: 19, fontWeight: '800', marginTop: 6, letterSpacing: -0.4 },
  drawerList: { backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: LINE, overflow: 'hidden', marginTop: 14 },
  drawerItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  drawerItemActive: { backgroundColor: RED_SOFT },
  drawerItemLabel: { flex: 1, color: INK, fontSize: 13.5, fontWeight: '600' },
  drawerItemLabelActive: { color: RED, fontWeight: '800' },
  drawerDivider: { height: 1, backgroundColor: LINE },
  drawerFooter: { marginTop: 'auto', paddingTop: 18 },
  drawerFooterText: { color: MUTED, fontSize: 10.5, lineHeight: 16 },
  drawerFooterStrong: { color: INK, fontSize: 11, fontWeight: '700', marginBottom: 2 },

  /* ---------- Help ---------- */
  helpCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  helpIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: RED_SOFT, alignItems: 'center', justifyContent: 'center' },
  guideRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, borderBottomWidth: 1, borderColor: LINE },
  guideName: { color: INK, fontSize: 12.5, fontWeight: '700', width: 82 },
  guideDesc: { flex: 1, color: MUTED, fontSize: 11, lineHeight: 15 },

  /* ---------- Login ---------- */
  loginPage: { flex: 1 },
  loginContent: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 68, paddingBottom: 28 },
  loginLogo: { width: 64, height: 64, backgroundColor: RED, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  loginBrand: { color: INK, fontSize: 31, fontWeight: '800', letterSpacing: -1.2 },
  loginTagline: { color: MUTED, fontSize: 13, marginTop: 8 },
  loginWelcome: { color: INK, fontSize: 20, fontWeight: '800', marginTop: 38, letterSpacing: -0.3 },
  loginHelper: { color: MUTED, fontSize: 12.5, marginTop: 7, marginBottom: 22 },
  loginFoot: { color: MUTED, textAlign: 'center', fontSize: 11, lineHeight: 17, marginTop: 26 },

  /* ---------- Fields ---------- */
  fieldWrap: { marginBottom: 14 },
  fieldLabel: { color: INK, fontSize: 11, fontWeight: '700', marginBottom: 7, letterSpacing: 0.2 },
  input: {
    height: 52, borderRadius: 15, backgroundColor: '#fff', borderWidth: 1, borderColor: LINE,
    paddingHorizontal: 14, color: INK, fontSize: 13.5,
  },
  forgot: { alignSelf: 'flex-end', marginTop: -2, marginBottom: 18 },
  forgotText: { color: RED, fontSize: 12, fontWeight: '700' },

  /* ---------- Misc ---------- */
  emptyText: { color: MUTED, textAlign: 'center', padding: 24, fontSize: 12 },
  monthHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, marginBottom: 10 },
  monthTitle: { color: INK, fontSize: 14, fontWeight: '800' },
  monthCount: { color: MUTED, fontSize: 11.5 },
  listHint: { color: MUTED, fontSize: 11, marginTop: 2 },

  /* ---------- Modal ---------- */
  modalScrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(16,24,38,0.5)', justifyContent: 'flex-end' },
  formCard: { backgroundColor: BG, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: 30, maxHeight: '90%' },
  sheetHandle: { width: 42, height: 5, borderRadius: 999, backgroundColor: '#d7dde5', alignSelf: 'center', marginBottom: 16 },
  formHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  formTitle: { color: INK, fontSize: 17, fontWeight: '800' },
  formClose: { padding: 6 },
});
