import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import { getCategory } from '../constants/requestMeta';
import { timeAgo } from '../utils/time';
import { colors, priority as P, radius, shadow, spacing, typography } from '../theme/rescuerTheme';
import type { RescueRequest } from '../types';

type Props = { request: RescueRequest; onPress?: (request: RescueRequest) => void };

export default function RequestCard({ request, onPress }: Props) {
  const cat = getCategory(request.category);
  const accent = P[request.priority].color;

  return (
    <Pressable
      onPress={() => onPress?.(request)}
      accessibilityRole="button"
      accessibilityLabel={`${request.priority} priority ${cat.label} at ${request.location}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
    >
      <View style={[styles.accent, { backgroundColor: accent }]} />
      <View style={styles.body}>
        <View style={styles.row}>
          <PriorityBadge priority={request.priority} />
          <View style={styles.inline}>
            <Icon name="time-outline" size={13} color={colors.textMuted} />
            <Text style={styles.meta}> {timeAgo(request.receivedAt)}</Text>
          </View>
        </View>

        <View style={styles.titleRow}>
          <View style={styles.catIcon}>
            <Icon name={cat.icon} size={18} color={accent} />
          </View>
          <Text style={styles.title} numberOfLines={1}>{cat.label}</Text>
        </View>

        <View style={styles.inline}>
          <Icon name="location-outline" size={14} color={colors.textMuted} />
          <Text style={styles.meta} numberOfLines={1}> {request.location} · {request.distanceKm} km</Text>
        </View>

        <View style={[styles.row, { marginTop: spacing.md }]}>
          <StatusBadge status={request.status} />
          <View style={styles.inline}>
            <Icon name={request.source === 'BLE' ? 'bluetooth' : 'git-network-outline'} size={13} color={colors.textMuted} />
            <Text style={styles.meta}> {request.source}</Text>
            <Icon name="chevron-forward" size={16} color={colors.textMuted} style={{ marginLeft: 6 }} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden', marginBottom: spacing.md, ...shadow.card },
  accent: { width: 5 },
  body: { flex: 1, padding: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inline: { flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.md },
  catIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    marginRight: 10, backgroundColor: colors.neutralTint },
  title: { ...typography.h2, color: colors.text, flex: 1 },
  meta: { ...typography.caption, color: colors.textMuted, flexShrink: 1 },
});
