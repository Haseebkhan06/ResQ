import { useEffect, useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FilterChip, RequestCard } from '../components';
import { useRequests } from '../hooks/useRescuerData';
import { rescuerRoutes } from '../navigation/routes';
import * as svc from '../services/requestService';
import { colors, spacing, typography } from '../theme/rescuerTheme';
import type { RequestFilter } from '../types';

const FILTERS: { key: RequestFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'critical', label: 'Critical' },
  { key: 'high', label: 'High' },
  { key: 'medium', label: 'Medium' },
  { key: 'resolved', label: 'Resolved' },
];
const isFilter = (v: unknown): v is RequestFilter => FILTERS.some((f) => f.key === v);

export default function RescuerRequestsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ filter?: string }>();
  const requests = useRequests();
  const [filter, setFilter] = useState<RequestFilter>('all');

  // Home summary cards deep-link here with ?filter=... Apply it once, then clear the
  // param so a later tap on the same card works again and chip taps aren't overridden.
  useEffect(() => {
    if (isFilter(params.filter)) {
      setFilter(params.filter);
      router.setParams({ filter: undefined });
    }
  }, [params.filter, router]);

  const counts = useMemo(() => {
    const active = requests.filter(svc.isActive);
    const by = (p: string) => active.filter((r) => r.priority === p).length;
    return {
      all: active.length, critical: by('critical'), high: by('high'), medium: by('medium'),
      resolved: requests.filter((r) => !svc.isActive(r)).length,
    } as Record<RequestFilter, number>;
  }, [requests]);

  const data = useMemo(() => {
    const list = filter === 'resolved'
      ? requests.filter((r) => !svc.isActive(r))
      : requests.filter(svc.isActive).filter((r) => filter === 'all' || r.priority === filter);
    return svc.sortByUrgency(list);
  }, [requests, filter]);

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Emergency Requests</Text>
        <Text style={styles.sub}>Sorted by priority, then most recent</Text>
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {FILTERS.map((f) => (
            <FilterChip key={f.key} label={f.label} count={counts[f.key]}
              selected={filter === f.key} onPress={() => setFilter(f.key)} />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={data}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <RequestCard request={item} onPress={(r) => router.push(rescuerRoutes.requestDetail(r.id))} />
        )}
        ListEmptyComponent={<Text style={styles.empty}>No requests in this category.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.md },
  title: { ...typography.h1, color: colors.text },
  sub: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  chips: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  empty: { ...typography.body, color: colors.textMuted, textAlign: 'center', paddingVertical: 40 },
});
