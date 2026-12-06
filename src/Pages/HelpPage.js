import { Text, View } from 'react-native';
import { tabs } from '../constants';
import { styles } from '../styles';
import Icon from '../Components/Icon';

const guides = [
  ['log-in-outline', 'Zaloguj się', 'Sprawdza dane konta i przenosi do pulpitu jednostki.'],
  ['flame-outline', 'Dodaj wyjazd', 'Otwiera formularz zdarzenia, czasu wyjazdu, pojazdu i załogi.'],
  ['calendar-outline', 'Dodaj wydarzenie', 'Pozwala zaplanować termin, miejsce i obsadę zabezpieczenia lub szkolenia.'],
];
const descriptions = { home: 'Gotowość i najważniejsze informacje.', events: 'Plan zabezpieczeń oraz szkoleń.', trips: 'Historia interwencji jednostki.', vehicles: 'Lista pojazdów według typu.', help: 'Opisy funkcji i przycisków.' };

export default function HelpPage() {
  return <>
    <Text style={styles.helpTitle}>Najważniejsze przyciski</Text>
    {guides.map(([icon, title, description]) => <View key={title} style={styles.helpCard}><Icon name={icon} size={19} color="#c93235" style={styles.helpIcon} /><View style={{ flex: 1 }}><Text style={styles.helpCardTitle}>{title}</Text><Text style={styles.eventType}>{description}</Text></View></View>)}
    <Text style={styles.helpTitle}>Menu zawsze pod ręką</Text>
    <View style={styles.menuHelp}>{tabs.map((tab) => <View key={tab.id} style={styles.menuHelpRow}><Icon name={tab.icon} size={15} color="#697585" style={{ marginRight: 8 }} /><Text style={styles.menuHelpName}>{tab.label}</Text><Text style={styles.eventType}>{descriptions[tab.id]}</Text></View>)}</View>
    <View style={styles.helpHintRow}><Icon name="search-outline" size={15} color="#7d8795" /><Text style={styles.helpHint}>Szukaj i filtry zawężają listy. Dotknij karty ze strzałką, aby zobaczyć szczegóły wpisu.</Text></View>
  </>;
}
