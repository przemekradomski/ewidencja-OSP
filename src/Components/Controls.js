import { Pressable, Text, TextInput, View } from 'react-native';
import { tabs } from '../constants';
import { styles } from '../styles';
import Icon from './Icon';

export function Eyebrow({ children }) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

export function PrimaryButton({ title, onPress, icon = 'add', disabled = false }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={[styles.primaryButton, disabled && { opacity: 0.6 }]}>
      <Icon name={icon} size={18} color="#fff" style={{ marginRight: 7 }} />
      <Text style={styles.primaryText}>{title}</Text>
    </Pressable>
  );
}

export function SectionTitle({ title, action, onAction }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Pressable onPress={onAction}><Text style={styles.sectionAction}>{action}</Text></Pressable> : null}
    </View>
  );
}

export function Field({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder}
        placeholderTextColor="#a2aab5" secureTextEntry={secureTextEntry}
        keyboardType={keyboardType} style={styles.input} autoCapitalize="none" />
    </View>
  );
}

export function AppHeader({ active, onNotice, onLogout, userName, unitName }) {
  const titles = { trips: 'Wyjazdy alarmowe', vehicles: 'Nasze wozy', events: 'Wydarzenia', help: 'Pomoc' };
  const title = titles[active];
  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <Eyebrow>{title ? 'EWIDENCJA OPERACYJNA' : unitName || 'JEDNOSTKA OSP'}</Eyebrow>
        <Text style={styles.headerTitle}>{title || `Cześć, ${(userName || '').split(' ')[0]}!`}</Text>
      </View>
      {!title && <Pressable style={styles.bell} onPress={onNotice} accessibilityLabel="Powiadomienia"><Icon name="notifications-outline" size={20} /></Pressable>}
      <Pressable onPress={onLogout} accessibilityRole="button" accessibilityLabel="Wyloguj się" style={{ padding: 10, flexDirection: 'row', alignItems: 'center', gap: 5 }}><Icon name="log-out-outline" size={17} color="#596474" /><Text style={{ color: '#596474', fontSize: 13 }}>Wyloguj</Text></Pressable>
    </View>
  );
}

export function BottomTabs({ active, onChange }) {
  return (
    <View style={styles.bottomTabs}>
      {tabs.map((tab) => (
        <Pressable key={tab.id} onPress={() => onChange(tab.id)} style={styles.tab}
          accessibilityRole="button" accessibilityState={{ selected: active === tab.id }}>
          <Icon name={tab.icon} size={19} color={active === tab.id ? '#c93235' : '#87919d'} />
          <Text style={[styles.tabLabel, active === tab.id && styles.tabLabelActive]}>{tab.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
