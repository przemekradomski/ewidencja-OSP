import { Pressable, Text, View } from 'react-native';
import { ScreenHeader, SectionTitle } from '../Components/Controls';
import Icon from '../Components/Icon';
import { buttonGuide, tabGuide, COLORS } from '../constants';
import { styles } from '../styles';

export default function HelpPage({ onMenu, onLogout }) {
  return <>
    <ScreenHeader eyebrow="KRÓTKI PRZEWODNIK" title="Jak działa Ewidencja OSP?" onMenu={onMenu} />

    <SectionTitle title="Najważniejsze przyciski" />
    {buttonGuide.map((guide) => (
      <View key={guide.title} style={styles.card}>
        <View style={styles.helpCard}>
          <View style={styles.helpIcon}><Icon name={guide.icon} size={19} color={COLORS.RED} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{guide.title}</Text>
            <Text style={styles.cardMeta}>{guide.description}</Text>
          </View>
        </View>
      </View>
    ))}

    <SectionTitle title="Menu zawsze pod ręką" />
    <View style={[styles.card, { paddingVertical: 4, paddingHorizontal: 14 }]}>
      {tabGuide.map((tab, index) => (
        <View key={tab.label} style={[styles.guideRow, index === tabGuide.length - 1 && { borderBottomWidth: 0 }]}>
          <Text style={styles.guideName}>{tab.label}</Text>
          <Text style={styles.guideDesc}>{tab.description}</Text>
        </View>
      ))}
    </View>

    <View style={[styles.card, { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }]}>
      <View style={styles.helpIcon}><Icon name="search-outline" size={19} color={COLORS.RED} /></View>
      <Text style={[styles.cardMeta, { flex: 1, marginTop: 0 }]}>
        Szukaj i filtry zawężają listy. Dotknij karty ze strzałką, aby zobaczyć szczegóły wpisu.
      </Text>
    </View>

    {onLogout ? (
      <Pressable onPress={onLogout} accessibilityRole="button" style={styles.secondaryButton}>
        <Icon name="log-out-outline" size={19} color={COLORS.INK} style={{ marginRight: 8 }} />
        <Text style={styles.secondaryText}>Wyloguj się</Text>
      </Pressable>
    ) : null}
  </>;
}
