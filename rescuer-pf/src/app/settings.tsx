import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

// ---------------------------------------------------------------------------
// RESQ design tokens (matches app-tabs.tsx / existing settings.tsx palette)
// ---------------------------------------------------------------------------
const COLORS = {
  primary: '#17233C',
  accent: '#12A88A',
  background: '#F6F8F8',
  textSecondary: '#6B7280',
  white: '#FFFFFF',
  inactive: '#8A93A6',
  border: '#E5E8EC',
  danger: '#DC2626',
  dangerBg: '#FDEAEA',
  warning: '#F59E0B',
  warningBg: '#FEF3E2',
  accentBg: '#E6F6F2',
};

type IoniconName = keyof typeof Ionicons.glyphMap;

// ---------------------------------------------------------------------------
// Mock/local state shape — swap for real store / backend / BLE later.
// ---------------------------------------------------------------------------
interface SettingsState {
  isAvailable: boolean;
  emergencyNotifications: boolean;
  appNotifications: boolean;
  emergencyAlerts: boolean;
  criticalRequestAlerts: boolean;
  autoLocationUpdates: boolean;
  offlineMode: boolean;
}

const INITIAL_STATE: SettingsState = {
  isAvailable: true,
  emergencyNotifications: true,
  appNotifications: true,
  emergencyAlerts: true,
  criticalRequestAlerts: true,
  autoLocationUpdates: true,
  offlineMode: false,
};

export default function SettingsScreen() {
  const router = useRouter();
  const [state, setState] = useState<SettingsState>(INITIAL_STATE);

  const toggle = (key: keyof SettingsState) =>
    setState((prev) => ({ ...prev, [key]: !prev[key] }));

  // TODO: replace with real navigation targets once those screens exist.
  const handleNavigate = (label: string) => {
    console.log(`[RESQ Settings] Navigate to: ${label}`);
  };

  const handleClearOfflineData = () => {
    Alert.alert(
      'Clear Offline Data',
      'This will remove all locally stored offline data from this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: () => console.log('[RESQ Settings] Offline data cleared (mock)'),
        },
      ]
    );
  };

  const handleLogOut = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of RESQ?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => console.log('[RESQ Settings] Log out (mock)'),
      },
    ]);
  };

  // BLE / sync status derive from offline mode so the screen feels alive
  // without any real connectivity logic.
  const bleStatusLabel = state.offlineMode
    ? 'Bluetooth scanning paused (Offline Mode)'
    : 'Searching for nearby RESQ devices';
  const syncStatusLabel = state.offlineMode ? 'Waiting for connection' : 'Synced';
  const syncIsHealthy = !state.offlineMode;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ------------------------------------------------------------- */}
        {/* 1. RESPONDER STATUS                                          */}
        {/* ------------------------------------------------------------- */}
        <SectionHeader title="Responder Status" />

        <View
          style={[
            styles.availabilityCard,
            {
              backgroundColor: state.isAvailable ? COLORS.accentBg : COLORS.background,
              borderColor: state.isAvailable ? COLORS.accent : COLORS.border,
            },
          ]}
        >
          <View style={styles.availabilityTop}>
            <View
              style={[
                styles.availabilityIconWrap,
                { backgroundColor: state.isAvailable ? COLORS.accent : COLORS.inactive },
              ]}
            >
              <Ionicons name="pulse" size={22} color={COLORS.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.availabilityLabel}>Rescuer Availability</Text>
              <Text
                style={[
                  styles.availabilityStatus,
                  { color: state.isAvailable ? COLORS.accent : COLORS.textSecondary },
                ]}
              >
                {state.isAvailable
                  ? 'Available for Emergency Requests'
                  : 'Currently Unavailable'}
              </Text>
            </View>
            <Switch
              value={state.isAvailable}
              onValueChange={() => toggle('isAvailable')}
              trackColor={{ false: COLORS.border, true: COLORS.accent }}
              thumbColor={COLORS.white}
            />
          </View>
        </View>

        <SectionCard>
          <ToggleRow
            icon="notifications"
            iconTint={COLORS.warning}
            iconBg={COLORS.warningBg}
            label="Emergency Notifications"
            subtitle="Critical alerts will always be prioritized and shown first"
            value={state.emergencyNotifications}
            onValueChange={() => toggle('emergencyNotifications')}
            emphasized
            isLast
          />
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 2. APP PREFERENCES                                           */}
        {/* ------------------------------------------------------------- */}
        <SectionHeader title="App Preferences" />
        <SectionCard>
          <ToggleRow
            icon="notifications-outline"
            label="Notifications"
            value={state.appNotifications}
            onValueChange={() => toggle('appNotifications')}
            isLast
          />
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 3. EMERGENCY RESPONSE                                        */}
        {/* ------------------------------------------------------------- */}
        <SectionHeader title="Emergency Response" />
        <SectionCard>
          <ToggleRow
            icon="alert-circle-outline"
            label="Emergency Alerts"
            subtitle="Incoming emergency request alerts"
            value={state.emergencyAlerts}
            onValueChange={() => toggle('emergencyAlerts')}
          />
          <ToggleRow
            icon="flash"
            iconTint={COLORS.danger}
            iconBg={COLORS.dangerBg}
            label="Critical Request Alerts"
            value={state.criticalRequestAlerts}
            onValueChange={() => toggle('criticalRequestAlerts')}
            emphasized
          />
          <ToggleRow
            icon="location-outline"
            label="Auto Location Updates"
            subtitle="Lets your location update automatically when needed for emergency coordination"
            value={state.autoLocationUpdates}
            onValueChange={() => toggle('autoLocationUpdates')}
          />
          <NavRow
            icon="navigate-outline"
            label="Navigation Preferences"
            onPress={() => router.push('/navigation-preferences')}
            isLast
          />
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 4. CONNECTIVITY                                              */}
        {/* ------------------------------------------------------------- */}
        <SectionHeader title="Connectivity" />
        <SectionCard>
          <StatusRow
            icon="bluetooth-outline"
            label="Nearby RESQ Devices"
            statusText={bleStatusLabel}
            loading={!state.offlineMode}
          />
          <ToggleRow
            icon="cloud-offline-outline"
            label="Offline Mode"
            value={state.offlineMode}
            onValueChange={() => toggle('offlineMode')}
          />
          <StatusRow
            icon="sync-outline"
            label="Data Sync"
            statusText={syncStatusLabel}
            statusTint={syncIsHealthy ? COLORS.accent : COLORS.warning}
            isLast
          />
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 5. PRIVACY & DATA                                            */}
        {/* ------------------------------------------------------------- */}
        <SectionHeader title="Privacy & Data" />
        <SectionCard>
          <NavRow
            icon="shield-checkmark-outline"
            label="Data & Privacy"
            onPress={() => router.push('/data-privacy')}
          />
          <NavRow
            icon="pin-outline"
            label="Location Privacy"
            onPress={() => router.push('/location-privacy')}
          />
          <NavRow
            icon="save-outline"
            label="Stored Offline Data"
            onPress={() => router.push('/stored-offline-data')}
          />
          <TouchableOpacity
            style={[styles.row, styles.rowLast]}
            onPress={handleClearOfflineData}
            activeOpacity={0.6}
          >
            <View style={[styles.iconWrap, { backgroundColor: COLORS.dangerBg }]}>
              <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
            </View>
            <Text style={[styles.rowLabel, { color: COLORS.danger }]}>
              Clear Offline Data
            </Text>
          </TouchableOpacity>
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 6. SUPPORT                                                   */}
        {/* ------------------------------------------------------------- */}
        <SectionHeader title="Support" />
        <SectionCard>
          <NavRow
            icon="help-circle-outline"
            label="Help & Support"
            onPress={() => router.push('/help-support')}
          />
          <NavRow
            icon="shield-outline"
            label="Rescuer Safety Guide"
            onPress={() => router.push('/safety-guide')}
          />
          <NavRow
            icon="information-circle-outline"
            label="Emergency Information"
            onPress={() => router.push('/emergency-information')}
          />
          <NavRow
            icon="document-text-outline"
            label="About RESQ"
            onPress={() => router.push('/about')}
            isLast
          />
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 7. ACCOUNT                                                   */}
        {/* ------------------------------------------------------------- */}
        <SectionHeader title="Account" />
        <SectionCard>
          <TouchableOpacity
            style={[styles.row, styles.rowLast]}
            onPress={handleLogOut}
            activeOpacity={0.6}
          >
            <View style={[styles.iconWrap, { backgroundColor: COLORS.dangerBg }]}>
              <Ionicons name="log-out-outline" size={18} color={COLORS.danger} />
            </View>
            <Text style={[styles.rowLabel, { color: COLORS.danger, fontWeight: '700' }]}>
              Log Out
            </Text>
          </TouchableOpacity>
        </SectionCard>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------
// Reusable pieces
// ---------------------------------------------------------------------------

function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title.toUpperCase()}</Text>;
}

function SectionCard({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

interface ToggleRowProps {
  icon: IoniconName;
  label: string;
  subtitle?: string;
  value: boolean;
  onValueChange: () => void;
  iconTint?: string;
  iconBg?: string;
  emphasized?: boolean;
  isLast?: boolean;
}

function ToggleRow({
  icon,
  label,
  subtitle,
  value,
  onValueChange,
  iconTint = COLORS.primary,
  iconBg = COLORS.background,
  emphasized = false,
  isLast = false,
}: ToggleRowProps) {
  return (
    <View style={[styles.row, isLast && styles.rowLast]}>
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconTint} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, emphasized && { fontWeight: '700' }]}>{label}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: COLORS.border, true: COLORS.accent }}
        thumbColor={COLORS.white}
      />
    </View>
  );
}

interface NavRowProps {
  icon: IoniconName;
  label: string;
  value?: string;
  onPress: () => void;
  isLast?: boolean;
}

function NavRow({ icon, label, value, onPress, isLast = false }: NavRowProps) {
  return (
    <TouchableOpacity
      style={[styles.row, isLast && styles.rowLast]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
      </View>
      <Text style={[styles.rowLabel, { flex: 1 }]}>{label}</Text>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={COLORS.inactive} />
    </TouchableOpacity>
  );
}

interface StatusRowProps {
  icon: IoniconName;
  label: string;
  statusText: string;
  statusTint?: string;
  loading?: boolean;
  isLast?: boolean;
}

function StatusRow({
  icon,
  label,
  statusText,
  statusTint = COLORS.textSecondary,
  loading = false,
  isLast = false,
}: StatusRowProps) {
  return (
    <View style={[styles.row, isLast && styles.rowLast]}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <View style={styles.statusInline}>
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.accent} style={{ marginRight: 6 }} />
          ) : (
            <View style={[styles.statusDot, { backgroundColor: statusTint }]} />
          )}
          <Text style={[styles.rowSubtitle, { color: statusTint }]}>{statusText}</Text>
        </View>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.primary,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    minHeight: 56,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primary,
  },
  rowSubtitle: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  rowValue: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  statusInline: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  // Availability hero card
  availabilityCard: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 12,
  },
  availabilityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  availabilityIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  availabilityLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  availabilityStatus: {
    fontSize: 13.5,
    fontWeight: '600',
    marginTop: 2,
  },
});