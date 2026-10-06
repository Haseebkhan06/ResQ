// Replaces the existing Home screen (home.tsx) only. Palette matches the COLORS already used there.
// Does not touch the tab bar, Settings, Profile, auth, or any other route.
// Mock/local state only. Nothing outside this file is touched.
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { timeAgo, useActiveRequest } from '@/components/requestStore';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const C = {
  bg: '#F6F8F8',
  card: '#FFFFFF',
  text: '#17233C',
  sub: '#6B7280',
  line: '#E5EAF1',
  blue: '#17233C',
  blueSoft: '#E8ECF3',
  green: '#12A88A',
  greenSoft: '#E1F5F1',
  orange: '#F59E0B',
  orangeSoft: '#FEF3DC',
  red: '#DC2626',
  redDark: '#B91C1C',
  redSoft: '#FDECEC',
};

// ---- Mock state (replace with real stores later) ----
const mock = {
  ble: 'Connected' as 'Connected' | 'Searching',
  nearby: 3,
  internet: false,
  location: { active: true, accuracy: 'High (±8 m)', updated: 'Updated just now' },
  battery: 82,
  stored: 3,
};

const go = (r: ReturnType<typeof useRouter>, path: string) => r.push(path as any);

function Pill({ icon, label, tone }: { icon: IconName; label: string; tone: 'green' | 'blue' | 'orange' }) {
  const fg = C[tone];
  const bg = tone === 'green' ? C.greenSoft : tone === 'blue' ? C.blueSoft : C.orangeSoft;
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      <Ionicons name={icon} size={16} color={fg} />
      <Text style={[s.pillText, { color: fg }]}>{label}</Text>
    </View>
  );
}

function Row({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={s.row}>
      <Ionicons name={icon} size={16} color={C.sub} />
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue}>{value}</Text>
    </View>
  );
}

export default function VictimHomeScreen() {
  const router = useRouter();
  const bleOk = mock.ble === 'Connected';
  const req = useActiveRequest();
  const pc = req
    ? { HIGH: [C.red, C.redSoft], MEDIUM: [C.orange, C.orangeSoft], LOW: [C.green, C.greenSoft] }[req.priority]
    : null;

  // Only routes that exist today. Tiles without a path show "Coming soon" until their screens exist.
  const quick: { icon: IconName; label: string; path?: string }[] = [
    { icon: 'list-outline', label: 'My Requests', path: '/request' },
    { icon: 'call-outline', label: 'Emergency Contacts', path: '/settings/emergency-contacts' },
    { icon: 'book-outline', label: 'Safety Guide', path: '/settings/safety-guide' },
    { icon: 'bluetooth-outline', label: 'Nearby RESQ Devices' },
  ];

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* 1. Header */}
        <View style={s.header}>
          <View style={{ flex: 1 }}>
            <View style={s.brandRow}>
              <View style={s.logo}>
                <Ionicons name="shield-checkmark" size={18} color="#fff" />
              </View>
              <Text style={s.brand}>RESQ</Text>
            </View>
            <Text style={s.greet}>Stay Safe</Text>
            <Text style={s.greetSub}>We're here when you need us.</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={s.bell}
            // No notifications screen exists yet; wire it up here when one does.
            onPress={() => {}}
          >
            <Ionicons name="notifications-outline" size={24} color={C.text} />
            <View style={s.bellDot} />
          </Pressable>
        </View>

        {/* 2. Connection status */}
        <View style={[s.card, { backgroundColor: bleOk ? C.blue : C.orange }]}>
          <View style={s.connTop}>
            <View style={s.connIcon}>
              <Ionicons name="radio-outline" size={26} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.connTitle}>{bleOk ? 'RESQ Connected' : 'Searching for RESQ'}</Text>
              <Text style={s.connSub}>
                {bleOk ? 'Offline emergency network ready' : 'Looking for nearby devices'}
              </Text>
            </View>
          </View>
          <View style={s.connStats}>
            <View style={s.connStat}>
              <Text style={s.connStatTop}>{bleOk ? 'BLE Active' : 'BLE Searching'}</Text>
              <Text style={s.connStatBot}>Bluetooth</Text>
            </View>
            <View style={s.connStat}>
              <Text style={s.connStatTop}>{mock.nearby} nearby devices</Text>
              <Text style={s.connStatBot}>RESQ network</Text>
            </View>
            <View style={s.connStat}>
              <Text style={s.connStatTop}>{mock.internet ? 'Online' : 'Internet unavailable'}</Text>
              <Text style={s.connStatBot}>Internet</Text>
            </View>
          </View>
        </View>

        {/* 3. Current location */}
        <View style={s.card}>
          <View style={s.cardHead}>
            <Text style={s.cardTitle}>Current Location</Text>
            <Pill icon="locate" label={mock.location.active ? 'Location Active' : 'Location Off'} tone={mock.location.active ? 'green' : 'orange'} />
          </View>
          <View style={s.map}>
            {[20, 45, 70].map((p) => (
              <View key={`h${p}`} style={[s.gridH, { top: `${p}%` }]} />
            ))}
            {[25, 50, 75].map((p) => (
              <View key={`v${p}`} style={[s.gridV, { left: `${p}%` }]} />
            ))}
            <View style={s.accuracy} />
            <View style={s.pin}>
              <Ionicons name="navigate" size={18} color="#fff" />
            </View>
          </View>
          <Text style={s.cardSub}>Location sharing active</Text>
          <Row icon="radio-button-on-outline" label="GPS accuracy" value={mock.location.accuracy} />
          <Row icon="time-outline" label="Last updated" value={mock.location.updated} />
        </View>

        {/* 4. SOS */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Request help. Send an emergency request."
          style={({ pressed }) => [s.sos, pressed && { backgroundColor: C.redDark }]}
          onPress={() => go(router, '/request')}
        >
          <View style={s.sosIcon}>
            <Ionicons name="alert" size={40} color={C.red} />
          </View>
          <Text style={s.sosTitle}>REQUEST HELP</Text>
          <Text style={s.sosSub}>Send an emergency request</Text>
          <Text style={s.sosNote}>Works even when cellular or internet networks are unavailable.</Text>
        </Pressable>

        {/* 5. Active request */}
        {req ? (
          <View style={[s.card, s.activeCard, { borderColor: pc![0] }]}>
            <View style={s.cardHead}>
              <Text style={s.cardTitle}>Active Emergency Request</Text>
              <View style={[s.pill, { backgroundColor: pc![1] }]}>
                <Text style={[s.pillText, { color: pc![0] }]}>{req.priority} PRIORITY</Text>
              </View>
            </View>
            <Text style={s.reqType}>{req.need} assistance requested</Text>
            <View style={s.statusLine}>
              <Ionicons name="hourglass-outline" size={16} color={C.orange} />
              <Text style={[s.statusText, { color: C.orange }]}>Searching for responder...</Text>
            </View>
            <Row icon="finger-print-outline" label="Request ID" value={req.id} />
            <Row icon="flag-outline" label="Priority" value={req.priority} />
            <Row icon="time-outline" label="Time sent" value={timeAgo(req.sentAt)} />
            <Row icon="git-network-outline" label="Relay / BLE" value="Searching for relay" />
            <Row icon="location-outline" label="Location" value="Location shared" />
            <Pressable style={s.btn} accessibilityRole="button" onPress={() => go(router, '/request')}>
              <Text style={s.btnText}>View Request</Text>
            </Pressable>
          </View>
        ) : (
          <View style={[s.card, s.emptyCard]}>
            <Ionicons name="checkmark-circle-outline" size={22} color={C.green} />
            <Text style={s.emptyText}>No active emergency requests</Text>
          </View>
        )}

        {/* 6. Quick access */}
        <Text style={s.section}>Quick Access</Text>
        <View style={s.grid}>
          {quick.map((q) => (
            <Pressable
              key={q.label}
              accessibilityRole="button"
              style={({ pressed }) => [s.tile, pressed && { backgroundColor: C.blueSoft }]}
              onPress={() => q.path && go(router, q.path)}
            >
              <View style={s.tileIcon}>
                <Ionicons name={q.icon} size={24} color={C.blue} />
              </View>
              <Text style={s.tileText}>{q.label}</Text>
              {!q.path && <Text style={s.soon}>Coming soon</Text>}
            </Pressable>
          ))}
        </View>

        {/* 7. Device status */}
        <Text style={s.section}>Device Status</Text>
        <View style={s.grid}>
          {[
            { icon: 'battery-half' as IconName, label: 'Battery', value: `${mock.battery}%`, color: mock.battery > 20 ? C.green : C.orange },
            { icon: 'bluetooth' as IconName, label: 'BLE', value: mock.ble, color: bleOk ? C.blue : C.orange },
            { icon: 'server-outline' as IconName, label: 'Offline Storage', value: `${mock.stored} requests stored`, color: C.blue },
            { icon: 'location' as IconName, label: 'Location', value: mock.location.active ? 'Active' : 'Off', color: mock.location.active ? C.green : C.orange },
          ].map((d) => (
            <View key={d.label} style={s.stat}>
              <Ionicons name={d.icon} size={20} color={d.color} />
              <Text style={s.statLabel}>{d.label}</Text>
              <Text style={s.statValue}>{d.value}</Text>
            </View>
          ))}
        </View>

        {/* 8. Offline info */}
        <View style={s.info}>
          <View style={s.infoIcon}>
            <Ionicons name="shield-checkmark" size={22} color={C.blue} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.infoTitle}>You're protected offline</Text>
            <Text style={s.infoBody}>
              RESQ can store your emergency request locally and relay it through nearby RESQ devices when
              internet or cellular networks are unavailable.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 20, paddingBottom: 40, gap: 16 },

  header: { flexDirection: 'row', alignItems: 'flex-start' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  logo: { width: 28, height: 28, borderRadius: 8, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  brand: { fontSize: 18, fontWeight: '800', color: C.text, letterSpacing: 1 },
  greet: { fontSize: 28, fontWeight: '800', color: C.text },
  greetSub: { fontSize: 15, color: C.sub, marginTop: 2 },
  bell: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line },
  bellDot: { position: 'absolute', top: 12, right: 13, width: 9, height: 9, borderRadius: 5, backgroundColor: C.red, borderWidth: 1.5, borderColor: C.card },

  card: { backgroundColor: C.card, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: C.line },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 8 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: C.text, flexShrink: 1 },
  cardSub: { fontSize: 14, color: C.green, fontWeight: '600', marginTop: 12, marginBottom: 4 },

  connTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  connIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  connTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  connSub: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 2 },
  connStats: { flexDirection: 'row', gap: 8, marginTop: 16 },
  connStat: { flex: 1, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 14, padding: 10 },
  connStatTop: { fontSize: 13, fontWeight: '700', color: '#fff' },
  connStatBot: { fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: 2 },

  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pillText: { fontSize: 12, fontWeight: '700' },

  map: { height: 120, borderRadius: 14, backgroundColor: C.blueSoft, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  gridH: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: '#D3DAE6' },
  gridV: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: '#D3DAE6' },
  accuracy: { position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(18,168,138,0.15)', borderWidth: 1, borderColor: 'rgba(18,168,138,0.45)' },
  pin: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff' },

  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 7 },
  rowLabel: { flex: 1, fontSize: 14, color: C.sub },
  rowValue: { fontSize: 14, fontWeight: '600', color: C.text },

  sos: { backgroundColor: C.red, borderRadius: 28, paddingVertical: 28, paddingHorizontal: 20, alignItems: 'center', minHeight: 220 },
  sosIcon: { width: 76, height: 76, borderRadius: 38, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  sosTitle: { fontSize: 32, fontWeight: '900', color: '#fff', letterSpacing: 1 },
  sosSub: { fontSize: 17, fontWeight: '600', color: '#fff', marginTop: 4 },
  sosNote: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 10, textAlign: 'center', maxWidth: 280 },

  activeCard: { borderColor: C.red, borderWidth: 1.5 },
  reqType: { fontSize: 16, fontWeight: '600', color: C.text },
  statusLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, marginBottom: 8 },
  statusText: { fontSize: 14, fontWeight: '600' },
  btn: { marginTop: 12, backgroundColor: C.blue, borderRadius: 14, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  emptyCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FBFCFD' },
  emptyText: { fontSize: 15, color: C.sub, fontWeight: '500' },

  section: { fontSize: 18, fontWeight: '700', color: C.text, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '48%', flexGrow: 1, minHeight: 104, backgroundColor: C.card, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.line, justifyContent: 'space-between' },
  tileIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.blueSoft, alignItems: 'center', justifyContent: 'center' },
  soon: { fontSize: 11, color: C.sub, marginTop: 2 },
  tileText: { fontSize: 15, fontWeight: '700', color: C.text, marginTop: 10 },

  stat: { width: '48%', flexGrow: 1, backgroundColor: C.card, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.line, gap: 2 },
  statLabel: { fontSize: 12, color: C.sub, marginTop: 6 },
  statValue: { fontSize: 16, fontWeight: '700', color: C.text },

  info: { flexDirection: 'row', gap: 14, backgroundColor: C.blueSoft, borderRadius: 18, padding: 16, alignItems: 'flex-start' },
  infoIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  infoTitle: { fontSize: 16, fontWeight: '700', color: C.text },
  infoBody: { fontSize: 13, lineHeight: 19, color: C.sub, marginTop: 4 },
});