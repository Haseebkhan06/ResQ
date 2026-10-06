import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, typography } from '../theme/rescuerTheme';

type Props = { label: string; selected: boolean; onPress: () => void; count?: number };

export default function FilterChip({ label, selected, onPress, count }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected && styles.selected]}
    >
      <Text style={[styles.text, selected && styles.selectedText]}>
        {label}{count !== undefined ? `  ${count}` : ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginRight: 8 },
  selected: { backgroundColor: colors.navy, borderColor: colors.navy },
  text: { ...typography.caption, fontWeight: '700', color: colors.textMuted },
  selectedText: { color: '#fff' },
});
