import { StyleSheet } from 'react-native';

const dark = '#1f3a33';
const text = '#1e302b';
const muted = '#69736d';
const accent = '#bd6649';
const orange = '#ef9a67';
const line = '#dce2da';

export const styles = StyleSheet.create({
  // Page
  fill: { flex: 1 },
  screen: { flex: 1, backgroundColor: '#f8f7f2' },
  startScreen: { flex: 1, backgroundColor: '#f8f7f2', justifyContent: 'center', padding: 22 },
  page: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', padding: 22, paddingBottom: 40 },
  centered: { justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 9, marginBottom: 14 },
  disabled: { opacity: 0.4 },

  // Text
  eyebrow: { color: accent, fontSize: 11, fontWeight: '700', letterSpacing: 1.3 },
  title: { color: text, fontSize: 26, fontWeight: '700', marginTop: 6, marginBottom: 14 },
  sectionTitle: { color: text, fontSize: 18, fontWeight: '700', marginTop: 24, marginBottom: 12 },
  hint: { color: muted, fontSize: 14, lineHeight: 20, marginBottom: 14 },
  errorText: { color: '#bd493f', fontSize: 14, lineHeight: 20, marginBottom: 12 },

  // Buttons
  button: { backgroundColor: dark, borderRadius: 12, alignItems: 'center', paddingVertical: 14 },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  buttonLink: { alignItems: 'center', paddingVertical: 12, paddingHorizontal: 6 },
  buttonLinkText: { color: accent, fontSize: 13, fontWeight: '700' },
  buttonDanger: { borderWidth: 1, borderColor: '#bd493f', borderRadius: 12, alignItems: 'center', paddingVertical: 13 },
  buttonDangerText: { color: '#bd493f', fontSize: 15, fontWeight: '700' },
  choice: { flex: 1, borderWidth: 1, borderColor: line, borderRadius: 10, alignItems: 'center', paddingVertical: 11 },
  choiceActive: { backgroundColor: dark, borderColor: dark },
  choiceText: { color: muted, fontSize: 13, fontWeight: '700', textTransform: 'capitalize' },
  choiceTextActive: { color: '#fff' },

  // Fields
  label: { color: '#53645a', fontSize: 12, fontWeight: '700', marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: line, borderRadius: 10, color: text, fontSize: 16, padding: 13, marginBottom: 14 },
  inputTall: { minHeight: 90, textAlignVertical: 'top' },

  // Today and Insights
  dateRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  dateCenter: { flex: 1, alignItems: 'center' },
  date: { color: text, fontSize: 16, fontWeight: '700', marginTop: 4 },
  dateButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  dateButtonText: { color: dark, fontSize: 28, lineHeight: 30 },
  hero: { backgroundColor: dark, borderRadius: 20, padding: 20, marginBottom: 12 },
  heroNumber: { color: '#f8f7f2', fontSize: 35, fontWeight: '700' },
  heroUnit: { color: '#b8c9bf', fontSize: 15, fontWeight: '500' },
  heroText: { color: '#d3e0d8', fontSize: 13, marginTop: 4 },
  tile: { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 13 },
  tileLabel: { color: muted, fontSize: 12 },
  tileValue: { color: text, fontSize: 19, fontWeight: '700', marginVertical: 3 },
  bar: { height: 6, borderRadius: 3, marginTop: 10, marginBottom: 4 },
  barFill: { height: 6, borderRadius: 3 },
  chart: { height: 220, backgroundColor: '#fff', borderRadius: 14, padding: 14, flexDirection: 'row' },
  chartColumn: { flex: 1, alignItems: 'center' },
  chartLabel: { color: muted, fontSize: 11 },
  chartTrack: { flex: 1, width: 18, marginVertical: 6, backgroundColor: '#edf0ea', borderRadius: 9, justifyContent: 'flex-end', overflow: 'hidden' },
  chartBar: { backgroundColor: orange, borderRadius: 9 },

  // Lists
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, paddingVertical: 6, paddingHorizontal: 14, marginBottom: 9 },
  cardText: { flex: 1, paddingVertical: 6 },
  cardTitle: { color: text, fontSize: 15, fontWeight: '700' },
  cardDetail: { color: muted, fontSize: 12, marginTop: 3 },

  // Popup
  popupBackground: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(30, 48, 43, 0.35)' },
  popupArea: { flex: 1, justifyContent: 'center', padding: 18, pointerEvents: 'box-none' }, // lets taps beside the card through
  popupCard: { flexGrow: 0, width: '100%', maxWidth: 520, alignSelf: 'center', backgroundColor: '#fff', borderRadius: 18 },
  popupContent: { padding: 18, paddingBottom: 8 },
  popupTitle: { color: text, fontSize: 18, fontWeight: '700', marginBottom: 14 },
  photo: { width: '100%', height: 200, borderRadius: 10, marginBottom: 14, backgroundColor: line },

  // Tabs
  tabBar: { borderTopWidth: 1, borderTopColor: '#e8e9e2', backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 10 },
  tab: { alignItems: 'center', minWidth: 70 },
  tabIcon: { color: '#7e857f', fontSize: 21, height: 27 },
  tabLabel: { color: '#7e857f', fontSize: 11, marginTop: 2 },
  tabActive: { color: accent, fontWeight: '700' },
});
