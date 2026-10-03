import { StyleSheet, Text, View } from 'react-native';
import { priority as P, radius, typography } from '../theme/rescuerTheme';
import type { PriorityLevel } from '../types';

export default function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  const p = P[priority];
  return (
    <View style={[styles.badge, { backgroundColor: p.tint }]}>
      <View style={[styles.dot, { backgroundColor: p.color }]} />
      <Text style={[styles.text, { color: p.color }]}>{p.label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  dot: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  text: { ...typography.label },
});
