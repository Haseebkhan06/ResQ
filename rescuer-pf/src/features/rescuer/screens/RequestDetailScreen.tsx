import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, PriorityBadge, StatusBadge } from '../components';
import { getCategory, type IconName } from '../constants/requestMeta';
import { useRequest } from '../hooks/useRescuerData';
import { rescuerRoutes } from '../navigation/routes';
import * as svc from '../services/requestService';
import { colors, priority as P, radius, shadow, spacing, typography } from '../theme/rescuerTheme';
import type { RequestStatus } from '../types';
import { timeAgo } from '../utils/time';

function InfoRow({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Icon name={icon} size={18} color={colors.textMuted} />
      <View style={{ marginLeft: spacing.md, flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

// Status flow: pending -> assigned -> en_route -> resolved
const NEXT_STEP: Partial<Record<RequestStatus, { label: string; to: RequestStatus; icon: IconName }>> = {
  pending: { label: 'Accept Request', to: 'assigned', icon: 'checkmark' },
  assigned: { label: "I'm On My Way", to: 'en_route', icon: 'navigate' },
  en_route: { label: 'Mark as Resolved', to: 'resolved', icon: 'checkmark-done' },
};

export default function RequestDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const request = useRequest(id);

  if (!request) {
    return (
      <SafeAreaView style={styles.screen}>
        <Pressable onPress={() => router.back()} style={{ padding: spacing.lg }}>
          <Icon name="arrow-back" size={22} />
        </Pressable>
        <Text style={styles.missing}>Request not found.</Text>
      </SafeAreaView>
    );
  }

  const cat = getCategory(request.category);
  const accent = P[request.priority].color;
  const next = NEXT_STEP[request.status];

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={[styles.header, { backgroundColor: accent }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back} accessibilityLabel="Go back">
          <Icon name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerId}>{request.id}</Text>
        <Text style={styles.headerTitle}>{cat.label}</Text>
        <Text style={styles.headerSub}>Received {timeAgo(request.receivedAt)} via {request.source}</Text>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.badges}>
            <PriorityBadge priority={request.priority} />
            <StatusBadge status={request.status} />
          </View>
          <Text style={styles.desc}>{request.description}</Text>
        </View>

        <View style={styles.card}>
          <InfoRow icon="location-outline" label="Approximate location" value={`${request.location} · ${request.distanceKm} km away`} />
          <InfoRow icon="people-outline" label="People affected" value={`${request.people}`} />
          <InfoRow icon="radio-outline" label="Reported by" value={request.contact} />
          <InfoRow icon="navigate-circle-outline" label="Coordinates"
            value={`${request.coords.lat.toFixed(4)}, ${request.coords.lng.toFixed(4)}`} />
        </View>

        {next && (
          <Pressable onPress={() => svc.updateRequestStatus(request.id, next.to)}
            accessibilityRole="button" style={styles.primaryBtn}>
            <Icon name={next.icon} size={20} color="#fff" />
            <Text style={styles.primaryText}>{next.label}</Text>
          </Pressable>
        )}
        {request.status === 'resolved' && (
          <View style={styles.doneBox}>
            <Icon name="checkmark-circle" size={20} color={colors.teal} />
            <Text style={styles.doneText}>This request has been resolved.</Text>
          </View>
        )}
        <Pressable onPress={() => router.navigate(rescuerRoutes.map)} accessibilityRole="button" style={styles.secondaryBtn}>
          <Icon name="map-outline" size={20} color={colors.navy} />
          <Text style={styles.secondaryText}>View on Map</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  missing: { ...typography.body, textAlign: 'center', marginTop: 60, color: colors.textMuted },
  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
  back: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  headerId: { ...typography.label, color: 'rgba(255,255,255,0.8)' },
  headerTitle: { ...typography.h1, color: '#fff', marginTop: 4 },
  headerSub: { ...typography.caption, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg,
    borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, ...shadow.card },
  badges: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md },
  desc: { ...typography.body, fontSize: 15, lineHeight: 22, color: colors.text },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: spacing.sm },
  infoLabel: { ...typography.caption, color: colors.textMuted },
  infoValue: { ...typography.body, fontWeight: '600', color: colors.text, marginTop: 2 },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: radius.md, paddingVertical: 16, marginTop: spacing.sm, backgroundColor: colors.teal },
  primaryText: { ...typography.h2, color: '#fff', marginLeft: spacing.sm },
  secondaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: radius.md, paddingVertical: 15, marginTop: spacing.md,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  secondaryText: { ...typography.h2, color: colors.navy, marginLeft: spacing.sm },
  doneBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.tealTint, borderRadius: radius.md, padding: spacing.lg },
  doneText: { ...typography.body, fontWeight: '700', color: '#0B7F68', marginLeft: spacing.sm },
});
