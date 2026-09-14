import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

type IconName = keyof typeof Ionicons.glyphMap;

// 🔁 Replace this with your existing RESQ theme import
const COLORS = {
  background: '#F5F6FA',
  cardBackground: '#FFFFFF',
  primary: '#37cfb0',
  primaryLight: '#E8FAF6',
  text: '#1A1A1A',
  subtext: '#6B7280',
  border: '#E5E7EB',
  success: '#2E7D32',
  warning: '#F59E0B',
  danger: '#257f7c',
  switchTrackOff: '#D1D5DB',
};

export default function SettingsScreen() {
  const router = useRouter();

  // ---- Mock/local state only — no backend, no persistence yet ----
  const [notifications, setNotifications] = useState(true);
  const [locationSharing, setLocationSharing] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);

  // Mock connectivity status (wire to real BLE/sync logic later)
  const [bleStatus] = useState<'searching' | 'connected' | 'disconnected'>('searching');
  const [syncStatus] = useState<'synced' | 'pending'>('pending');

  const bleStatusMap: Record<typeof bleStatus, { label: string; color: string; icon: IconName }> = {
    searching: { label: 'Searching for nearby RESQ devices…', color: COLORS.warning, icon: 'bluetooth-outline' },
    connected: { label: 'Connected to nearby RESQ device', color: COLORS.success, icon: 'bluetooth' },
    disconnected: { label: 'No nearby RESQ devices found', color: COLORS.subtext, icon: 'bluetooth-outline' },
  };
  const bleStatusMeta = bleStatusMap[bleStatus];

  const syncStatusMap: Record<typeof syncStatus, { label: string; color: string; icon: IconName }> = {
    synced: { label: 'All requests synced', color: COLORS.success, icon: 'cloud-done-outline' },
    pending: { label: 'Waiting for connection to sync', color: COLORS.warning, icon: 'cloud-offline-outline' },
  };
  const syncStatusMeta = syncStatusMap[syncStatus];

  const handleClearOfflineData = () => {
    Alert.alert(
      'Clear Offline Data',
      'This will remove all locally stored offline data from this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: () => {/* TODO: hook up local storage clear */} },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: () => {/* TODO: hook up auth logout */} },
    ]);
  };

  return (
    <SafeAreaView
  style={styles.safeArea}
  edges={['top', 'bottom']}
>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Settings</Text>

        {/* APP PREFERENCES */}
        <Section title="App Preferences">
          <ToggleRow
            icon="notifications-outline"
            label="Notifications"
            value={notifications}
            onValueChange={setNotifications}
            isLast
          />
        </Section>

        {/* SAFETY & EMERGENCY */}
        <Section title="Safety & Emergency">
          <NavRow
            icon="people-outline"
            label="Emergency Contacts"
            onPress={() => router.push('/settings/emergency-contacts')}
          />
          <ToggleRow
            icon="location-outline"
            label="Location Sharing"
            value={locationSharing}
            onValueChange={setLocationSharing}
            statusText={locationSharing ? 'Your location is shared during an emergency' : 'Location sharing is off'}
            statusColor={locationSharing ? COLORS.success : COLORS.subtext}
          />
          <NavRow
            icon="book-outline"
            label="Safety Guide"
            onPress={() => router.push('/settings/safety-guide')}
          />
          <NavRow
            icon="alert-circle-outline"
            label="Emergency Information"
            onPress={() => router.push('/settings/emergency-information')}
            isLast
          />
        </Section>

        {/* CONNECTIVITY */}
        <Section title="Connectivity">
          <ToggleRow
            icon="cloud-offline-outline"
            label="Offline Mode"
            value={offlineMode}
            onValueChange={setOfflineMode}
            statusText={offlineMode ? 'Offline Mode is active' : 'Offline Mode is off'}
            statusColor={offlineMode ? COLORS.warning : COLORS.subtext}
          />

          <View style={styles.statusRow}>
            <View style={[styles.iconWrap, { backgroundColor: COLORS.primaryLight }]}>
              <Ionicons name={bleStatusMeta.icon} size={20} color={COLORS.primary} />
            </View>
            <View style={styles.statusTextWrap}>
              <Text style={styles.rowLabel}>Nearby Device</Text>
              <View style={styles.statusPillRow}>
                <View style={[styles.dot, { backgroundColor: bleStatusMeta.color }]} />
                <Text style={[styles.statusText, { color: bleStatusMeta.color }]}>
                  {bleStatusMeta.label}
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.statusRow, styles.lastRow]}>
            <View style={[styles.iconWrap, { backgroundColor: COLORS.primaryLight }]}>
              <Ionicons name={syncStatusMeta.icon} size={20} color={COLORS.primary} />
            </View>
            <View style={styles.statusTextWrap}>
              <Text style={styles.rowLabel}>Data Sync</Text>
              <View style={styles.statusPillRow}>
                <View style={[styles.dot, { backgroundColor: syncStatusMeta.color }]} />
                <Text style={[styles.statusText, { color: syncStatusMeta.color }]}>
                  {syncStatusMeta.label}
                </Text>
              </View>
            </View>
          </View>
        </Section>

        {/* PRIVACY & DATA */}
        <Section title="Privacy & Data">
          <NavRow
            icon="shield-checkmark-outline"
            label="Data & Privacy"
            onPress={() => router.push('/settings/data-privacy')}
          />
          <NavRow
            icon="save-outline"
            label="Stored Offline Data"
            onPress={() => router.push('/settings/stored-offline-data')}
          />
          <TouchableOpacity style={[styles.row, styles.lastRow]} onPress={handleClearOfflineData} activeOpacity={0.6}>
            <View style={[styles.iconWrap, { backgroundColor: COLORS.primaryLight }]}>
              <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
            </View>
            <Text style={[styles.rowLabel, { color: COLORS.danger, flex: 1 }]}>Clear Offline Data</Text>
          </TouchableOpacity>
        </Section>

        {/* SUPPORT */}
        <Section title="Support">
          <NavRow
            icon="help-circle-outline"
            label="Help & Support"
            onPress={() => router.push('/settings/help-support')}
          />
          <NavRow
            icon="information-circle-outline"
            label="About RESQ"
            onPress={() => router.push('/settings/about-resq')}
            isLast
          />
        </Section>

        {/* ACCOUNT */}
        <Section title="Account">
          <TouchableOpacity style={[styles.row, styles.lastRow]} onPress={handleLogout} activeOpacity={0.6}>
            <View style={[styles.iconWrap, { backgroundColor: COLORS.primaryLight }]}>
              <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
            </View>
            <Text style={[styles.rowLabel, { color: COLORS.danger, flex: 1 }]}>Log Out</Text>
          </TouchableOpacity>
        </Section>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

/* ---------- Reusable subcomponents ---------- */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function ToggleRow({
  icon,
  label,
  value,
  onValueChange,
  statusText,
  statusColor,
  isLast,
}: {
  icon: IconName;
  label: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
  statusText?: string;
  statusColor?: string;
  isLast?: boolean;
}) {
  return (
    <View style={[styles.row, isLast && styles.lastRow]}>
      <View style={[styles.iconWrap, { backgroundColor: COLORS.primaryLight }]}>
        <Ionicons name={icon} size={20} color={COLORS.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        {statusText ? (
          <Text style={[styles.statusText, { color: statusColor || COLORS.subtext, marginTop: 2 }]}>
            {statusText}
          </Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: COLORS.switchTrackOff, true: COLORS.primary }}
        thumbColor="#FFFFFF"
        style={styles.switch}
      />
    </View>
  );
}

function NavRow({
  icon,
  label,
  valueLabel,
  onPress,
  isLast,
}: {
  icon: IconName;
  label: string;
  valueLabel?: string;
  onPress: () => void;
  isLast?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.row, isLast && styles.lastRow]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <View style={[styles.iconWrap, { backgroundColor: COLORS.primaryLight }]}>
        <Ionicons name={icon} size={20} color={COLORS.primary} />
      </View>
      <Text style={[styles.rowLabel, { flex: 1 }]}>{label}</Text>
      {valueLabel ? <Text style={styles.valueLabel}>{valueLabel}</Text> : null}
      <Ionicons name="chevron-forward" size={20} color={COLORS.subtext} />
    </TouchableOpacity>
  );
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 12 },
  pageTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.subtext,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: 14,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
    paddingHorizontal: 14,
    minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  lastRow: { borderBottomWidth: 0 },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
  },
  valueLabel: {
    fontSize: 14,
    color: COLORS.subtext,
    marginRight: 6,
  },
  switch: {
    transform: [{ scaleX: 0.95 }, { scaleY: 0.95 }],
  },
  statusTextWrap: { flex: 1 },
  statusPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '500',
  },
});