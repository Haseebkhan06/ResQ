import { Pressable, StyleSheet, Text } from 'react-native';
import Icon from './Icon';
import type { IconName } from '../constants/requestMeta';
import { colors, radius, shadow, spacing, typography } from '../theme/rescuerTheme';

export default function QuickAction({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.action, pressed && { opacity: 0.85 }]}
    >
      <Icon name={icon} size={22} color={colors.teal} />
      <Text style={styles.label} numberOfLines={2}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: { flex: 1, alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md,
    paddingVertical: spacing.lg, paddingHorizontal: spacing.sm, borderWidth: 1,
    borderColor: colors.border, ...shadow.card },
  label: { ...typography.caption, fontWeight: '700', color: colors.text, marginTop: 8, textAlign: 'center' },
});
