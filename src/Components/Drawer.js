import { Modal, Pressable, SafeAreaView, ScrollView, Text, View } from 'react-native';
import { navigationItems } from '../constants';
import { styles } from '../styles';
import Icon from './Icon';

export default function Drawer({ visible, active, onClose, onSelect, unitName, userName }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <SafeAreaView style={styles.drawerScrim}>
        <View style={styles.drawerPanel}>
          <View style={[styles.drawerBrand, { marginTop: 10 }]}>
            <View style={styles.drawerLogo}><Icon name="flame" size={26} color="#fff" /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.drawerBrandName}>Ewidencja OSP</Text>
              <Text style={styles.drawerBrandSub}>Ewidencja OSP</Text>
            </View>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Zamknij menu" style={styles.drawerClose}>
              <Icon name="close" size={21} color="#243349" />
            </Pressable>
          </View>

          <Text style={styles.drawerLabel}>NAWIGACJA</Text>
          <Text style={styles.drawerTitle}>Wybierz stronę</Text>

          <ScrollView showsVerticalScrollIndicator={false} style={{ flexShrink: 1 }} contentContainerStyle={{ paddingBottom: 8 }}>
            <View style={styles.drawerList}>
              {navigationItems.map((item, index) => {
                const isActive = item.id === active;
                return (
                  <View key={item.id}>
                    {index > 0 ? <View style={styles.drawerDivider} /> : null}
                    <Pressable
                      onPress={() => onSelect(item.id)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isActive }}
                      style={[styles.drawerItem, isActive && styles.drawerItemActive]}
                    >
                      <Icon name={item.icon} size={19} color={isActive ? '#ca3231' : '#6c7889'} />
                      <Text style={[styles.drawerItemLabel, isActive && styles.drawerItemLabelActive]}>{item.label}</Text>
                      <Icon name="chevron-forward" size={16} color={isActive ? '#ca3231' : '#b9c1cc'} />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </ScrollView>

          <View style={styles.drawerFooter}>
            <Text style={styles.drawerFooterStrong}>{unitName || 'Jednostka OSP'}</Text>
            <Text style={styles.drawerFooterText}>{userName || 'Użytkownik'} · wersja 1.0</Text>
          </View>
        </View>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Zamknij menu" />
      </SafeAreaView>
    </Modal>
  );
}
