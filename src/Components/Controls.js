import { Pressable, Text, TextInput, View } from 'react-native';
import { COLORS } from '../constants';
import { styles } from '../styles';
import Icon from './Icon';

export function Eyebrow({ children }) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

export function MenuButton({ onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Otwórz listę stron" style={styles.iconButton}>
      <Icon name="menu" size={23} color={COLORS.INK} />
    </Pressable>
  );
}

export function ScreenHeader({ eyebrow, title, subtitle, onMenu, right, children }) {
  return (
    <>
      <View style={styles.navRow}>
        <MenuButton onPress={onMenu} />
        {right || null}
      </View>
      <View style={styles.headerBlock}>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <Text style={styles.screenTitle}>{title}</Text>
        {subtitle ? <Text style={styles.screenSubtitle}>{subtitle}</Text> : null}
        {children}
      </View>
    </>
  );
}

export function PrimaryButton({ title, onPress, icon = 'add', disabled = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.primaryButton, disabled && { opacity: 0.6 }]}
    >
      <Icon name={icon} size={19} color="#fff" style={{ marginRight: 8 }} />
      <Text style={styles.primaryText}>{title}</Text>
    </Pressable>
  );
}

export function SectionTitle({ title, action, onAction }) {
  return (
    <View style={styles.sectionHead}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} accessibilityRole="button">
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Field({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, icon }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={{ justifyContent: 'center' }}>
        {icon ? (
          <View style={{ position: 'absolute', left: 14, zIndex: 1 }}>
            <Icon name={icon} size={18} color={COLORS.MUTED_LIGHT} />
          </View>
        ) : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#a2aab5"
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          style={[styles.input, icon && { paddingLeft: 44 }]}
          autoCapitalize="none"
        />
      </View>
    </View>
  );
}

export function Filters({ options, value, onChange }) {
  return (
    <View style={styles.filterRow}>
      {options.map((option) => {
        const active = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Summary({ items }) {
  return (
    <View style={styles.summaryCard}>
      {items.map((item, index) => (
        <View key={item.label} style={{ flex: 1, flexDirection: 'row' }}>
          {index > 0 ? <View style={styles.summaryDivider} /> : null}
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{item.value}</Text>
            <Text style={styles.summaryLabel}>{item.label}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export function Pill({ label, tone = 'neutral' }) {
  const map = {
    green: styles.pillGreen, amber: styles.pillAmber, blue: styles.pillBlue,
    red: styles.pillRed, neutral: styles.pillNeutral,
  };
  return <Text style={[styles.pill, map[tone] || styles.pillNeutral]}>{label}</Text>;
}
