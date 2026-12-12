import { MenuCard } from '../Components/Cards';
import { ScreenHeader } from '../Components/Controls';
import { moreMenuItems } from '../constants';
import { styles } from '../styles';
import { Text } from 'react-native';

export default function MorePage({ onMenu, onNavigate }) {
  return <>
    <ScreenHeader
      eyebrow="MENU JEDNOSTKI"
      title="Więcej"
      subtitle="Karty paliwowe, dni gospodarcze, awarie i meldunki w jednym miejscu."
      onMenu={onMenu}
    />
    {moreMenuItems.map((item) => (
      <MenuCard key={item.id} item={item} onPress={() => onNavigate(item.id)} />
    ))}
    <Text style={[styles.emptyText, { paddingTop: 14 }]}>Więcej funkcji pojawi się w kolejnych wersjach aplikacji.</Text>
  </>;
}
