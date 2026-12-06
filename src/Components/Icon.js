import Ionicons from '@react-native-vector-icons/ionicons';

export default function Icon({ name, size = 18, color = '#1c2736', style }) {
  return <Ionicons name={name} size={size} color={color} style={style} />;
}
