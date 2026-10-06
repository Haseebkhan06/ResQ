import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Icon from './Icon';
import type { IconName } from '../constants/requestMeta';
import { colors, radius, shadow, spacing, typography } from '../theme/rescuerTheme';

type Props = {
  label: string; count: number; color: string; tint: string; icon: IconName;
  onPress?: () => void; style?: StyleProp<ViewStyle>;
};

// Tappable count tile (Critical / High / Medium / Total)
export default function SummaryCard({ label, count, color, tint, icon, onPress, style }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${count} ${label} requests`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }, style]}
    >
      <View style={[styles.iconWrap, { backgroundColor: tint }]}>
        <Icon name={icon} size={18} color={color} />
      </View>
      <Text style={[styles.count, { color }]}>{count}</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg,
    borderWidth: 1, borderColor: colors.border, ...shadow.card },
  iconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  count: { fontSize: 30, fontWeight: '800', marginTop: spacing.md },
  label: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
});
