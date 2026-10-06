import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AvailabilityTile, BrandHeader, ConnectionTile, Icon, LocationTile,
  QuickAction, RequestCard, SummaryCard,
} from '../components';
import { useConnection, useRequests, useRescuer, useRescuerLocation } from '../hooks/useRescuerData';
import { rescuerRoutes } from '../navigation/routes';
import * as svc from '../services/requestService';
import { colors, priority as P, radius, spacing, typography } from '../theme/rescuerTheme';
import type { RequestFilter, RescueRequest } from '../types';
import { greeting, timeAgo } from '../utils/time';

export default function RescuerHomeScreen() {
  const router = useRouter();
  const requests = useRequests();
  const rescuer = useRescuer();
  const location = useRescuerLocation();
  const connection = useConnection();

  const summary = useMemo(() => svc.summarize(requests), [requests]);
  // Preview = the most urgent active requests
  const preview = useMemo(() => svc.sortByUrgency(requests.filter(svc.isActive)).slice(0, 3), [requests]);

  const openRequests = (filter: RequestFilter = 'all') => router.navigate(rescuerRoutes.requests(filter));
  const openDetail = (r: RescueRequest) => router.push(rescuerRoutes.requestDetail(r.id));

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.header}>
        <BrandHeader
          right={
            <Pressable hitSlop={8} accessibilityLabel="Notifications" style={styles.bell}>
              <Icon name="notifications-outline" size={20} color="#fff" />
              {summary.critical > 0 && <View style={styles.bellDot} />}
            </Pressable>
          }
        />
        <Text style={styles.greeting}>{greeting()}, {rescuer.name}</Text>
        <Text style={styles.team}>{rescuer.team}</Text>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status tiles overlap the header slightly */}
        <View style={styles.tiles}>
          <AvailabilityTile available={rescuer.available} onChange={svc.setAvailability} />
          <ConnectionTile connection={connection} syncedLabel={timeAgo(connection.lastSync)} />
          <LocationTile location={location} updatedLabel={timeAgo(location.updatedAt)} onUpdate={svc.refreshLocation} />
        </View>

        <Text style={styles.sectionTitle}>Emergency Requests</Text>
        <View style={styles.grid}>
          <SummaryCard style={styles.gridItem} label="Critical" count={summary.critical} icon="alert-circle"
            color={P.critical.color} tint={P.critical.tint} onPress={() => openRequests('critical')} />
          <SummaryCard style={styles.gridItem} label="High" count={summary.high} icon="warning"
            color={P.high.color} tint={P.high.tint} onPress={() => openRequests('high')} />
          <SummaryCard style={styles.gridItem} label="Medium" count={summary.medium} icon="information-circle"
            color={P.medium.color} tint={P.medium.tint} onPress={() => openRequests('medium')} />
          <SummaryCard style={styles.gridItem} label="Total Active" count={summary.total} icon="pulse"
            color={colors.navy} tint={colors.neutralTint} onPress={() => openRequests('all')} />
        </View>

        <Pressable
          onPress={() => openRequests('all')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}
        >
          <Icon name="alert-circle" size={22} color="#fff" />
          <Text style={styles.ctaText}>View Emergency Requests</Text>
          <Icon name="arrow-forward" size={20} color="#fff" />
        </Pressable>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actions}>
          <QuickAction icon="map-outline" label="View Map" onPress={() => router.navigate(rescuerRoutes.map)} />
          <View style={{ width: spacing.sm }} />
          <QuickAction icon="list-outline" label="Active Requests" onPress={() => openRequests('all')} />
          <View style={{ width: spacing.sm }} />
          <QuickAction icon="locate-outline" label="Share Location" onPress={svc.refreshLocation} />
        </View>

        <View style={styles.sectionRow}>
          <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 0 }]}>Nearby & Urgent</Text>
          <Pressable onPress={() => openRequests('all')} hitSlop={8}>
            <Text style={styles.link}>See all</Text>
          </Pressable>
        </View>
        {preview.length === 0 ? (
          <Text style={styles.empty}>No active requests right now.</Text>
        ) : (
          preview.map((r) => <RequestCard key={r.id} request={r} onPress={openDetail} />)
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.navy, paddingHorizontal: spacing.xl, paddingBottom: 44,
    borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
  bell: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center' },
  bellDot: { position: 'absolute', top: 8, right: 9, width: 8, height: 8, borderRadius: 4,
    backgroundColor: colors.danger, borderWidth: 1.5, borderColor: colors.navy },
  greeting: { ...typography.h1, color: '#fff', marginTop: spacing.xl },
  team: { ...typography.body, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  tiles: { marginTop: -28 },
  sectionTitle: { ...typography.h2, color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: spacing.xl, marginBottom: spacing.md },
  link: { ...typography.body, fontWeight: '700', color: colors.teal },
  // Two columns at any width: flexBasis + flexGrow keeps it responsive
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -spacing.xs },
  gridItem: { flexBasis: '46%', flexGrow: 1, margin: spacing.xs },
  cta: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.teal,
    borderRadius: radius.md, paddingVertical: 18, paddingHorizontal: spacing.lg, marginTop: spacing.lg },
  ctaText: { ...typography.h2, color: '#fff', flex: 1, marginLeft: spacing.md },
  actions: { flexDirection: 'row' },
  empty: { ...typography.body, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
});
