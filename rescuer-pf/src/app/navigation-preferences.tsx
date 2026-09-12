import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';

// ---------------------------------------------------------------------------
// RESQ design tokens (matches settings.tsx / about.tsx / app-tabs.tsx palette)
// ---------------------------------------------------------------------------
const COLORS = {
  primary: '#17233C',
  accent: '#12A88A',
  background: '#F6F8F8',
  textSecondary: '#6B7280',
  white: '#FFFFFF',
  inactive: '#8A93A6',
  border: '#E5E8EC',
  accentBg: '#E6F6F2',
};

type IoniconName = keyof typeof Ionicons.glyphMap;
type NavApp = 'inApp' | 'googleMaps' | 'appleMaps' | 'waze';
type DistanceUnit = 'km' | 'mi';

interface NavAppOption {
  id: NavApp;
  icon: IoniconName;
  label: string;
  subtitle: string;
}

const NAV_APPS: NavAppOption[] = [
  { id: 'inApp', icon: 'map-outline', label: 'RESQ In-App Map', subtitle: 'Navigate without leaving RESQ' },
  { id: 'googleMaps', icon: 'logo-google', label: 'Google Maps', subtitle: 'Open turn-by-turn directions externally' },
  { id: 'appleMaps', icon: 'logo-apple', label: 'Apple Maps', subtitle: 'Open turn-by-turn directions externally' },
  { id: 'waze', icon: 'navigate-outline', label: 'Waze', subtitle: 'Open turn-by-turn directions externally' },
];

interface RouteToggles {
  avoidTolls: boolean;
  avoidHighways: boolean;
  voiceGuidance: boolean;
  autoStartNavigation: boolean;
}

const INITIAL_TOGGLES: RouteToggles = {
  avoidTolls: false,
  avoidHighways: false,
  voiceGuidance: true,
  autoStartNavigation: false,
};

export default function NavigationPreferencesScreen() {
  const router = useRouter();
  const [selectedApp, setSelectedApp] = useState<NavApp>('inApp');
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>('km');
  const [toggles, setToggles] = useState<RouteToggles>(INITIAL_TOGGLES);

  const toggle = (key: keyof RouteToggles) =>
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          activeOpacity={0.6}
        >
          <Ionicons name="chevron-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Navigation Preferences</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <SectionCard>
          <Paragraph>
            Choose how you'd like to navigate to emergency locations, and how routes are
            calculated.
          </Paragraph>
        </SectionCard>

        {/* Preferred navigation app */}
        <SectionTitle icon="compass-outline" title="Preferred Navigation App" />
        <SectionCard noPadding>
          {NAV_APPS.map((app, index) => {
            const isSelected = selectedApp === app.id;
            return (
              <TouchableOpacity
                key={app.id}
                style={[styles.optionRow, index === NAV_APPS.length - 1 && styles.rowLast]}
                onPress={() => setSelectedApp(app.id)}
                activeOpacity={0.6}
              >
                <View
                  style={[
                    styles.iconWrap,
                    isSelected && { backgroundColor: COLORS.accentBg },
                  ]}
                >
                  <Ionicons
                    name={app.icon}
                    size={18}
                    color={isSelected ? COLORS.accent : COLORS.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.optionLabel}>{app.label}</Text>
                  <Text style={styles.optionSubtitle}>{app.subtitle}</Text>
                </View>
                <Ionicons
                  name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={isSelected ? COLORS.accent : COLORS.inactive}
                />
              </TouchableOpacity>
            );
          })}
        </SectionCard>

        {/* Route preferences */}
        <SectionTitle icon="git-merge-outline" title="Route Preferences" />
        <SectionCard noPadding>
          <ToggleRow
            icon="cash-outline"
            label="Avoid Tolls"
            value={toggles.avoidTolls}
            onValueChange={() => toggle('avoidTolls')}
          />
          <ToggleRow
            icon="trail-sign-outline"
            label="Avoid Highways"
            value={toggles.avoidHighways}
            onValueChange={() => toggle('avoidHighways')}
          />
          <ToggleRow
            icon="volume-high-outline"
            label="Voice Guidance"
            value={toggles.voiceGuidance}
            onValueChange={() => toggle('voiceGuidance')}
          />
          <ToggleRow
            icon="play-outline"
            label="Auto-Start Navigation"
            subtitle="Start navigating automatically when you accept a request"
            value={toggles.autoStartNavigation}
            onValueChange={() => toggle('autoStartNavigation')}
            isLast
          />
        </SectionCard>

        {/* Distance unit */}
        <SectionTitle icon="speedometer-outline" title="Distance Unit" />
        <SectionCard noPadding>
          <TouchableOpacity
            style={styles.unitRow}
            onPress={() => setDistanceUnit('km')}
            activeOpacity={0.6}
          >
            <Text style={styles.optionLabel}>Kilometers</Text>
            <Ionicons
              name={distanceUnit === 'km' ? 'radio-button-on' : 'radio-button-off'}
              size={20}
              color={distanceUnit === 'km' ? COLORS.accent : COLORS.inactive}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.unitRow, styles.rowLast]}
            onPress={() => setDistanceUnit('mi')}
            activeOpacity={0.6}
          >
            <Text style={styles.optionLabel}>Miles</Text>
            <Ionicons
              name={distanceUnit === 'mi' ? 'radio-button-on' : 'radio-button-off'}
              size={20}
              color={distanceUnit === 'mi' ? COLORS.accent : COLORS.inactive}
            />
          </TouchableOpacity>
        </SectionCard>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Built for safer emergency communication.</Text>
          <Text style={styles.footerCopyright}>© {new Date().getFullYear()} RESQ</Text>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------
// Reusable pieces
// ---------------------------------------------------------------------------

function SectionTitle({ icon, title }: { icon: IoniconName; title: string }) {
  return (
    <View style={styles.sectionTitleRow}>
      <Ionicons name={icon} size={16} color={COLORS.accent} />
      <Text style={styles.sectionTitleText}>{title}</Text>
    </View>
  );
}

function SectionCard({
  children,
  noPadding = false,
}: {
  children: React.ReactNode;
  noPadding?: boolean;
}) {
  return (
    <View style={[styles.card, noPadding ? { padding: 0 } : { padding: 16 }]}>{children}</View>
  );
}

function Paragraph({ children }: { children: React.ReactNode }) {
  return <Text style={styles.paragraph}>{children}</Text>;
}

interface ToggleRowProps {
  icon: IoniconName;
  label: string;
  subtitle?: string;
  value: boolean;
  onValueChange: () => void;
  isLast?: boolean;
}

function ToggleRow({ icon, label, subtitle, value, onValueChange, isLast = false }: ToggleRowProps) {
  return (
    <View style={[styles.optionRow, isLast && styles.rowLast]}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.optionLabel}>{label}</Text>
        {subtitle ? <Text style={styles.optionSubtitle}>{subtitle}</Text> : null}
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

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.primary,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },

  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionTitleText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  paragraph: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },

  // Option / toggle rows
  optionRow: {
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
  optionLabel: {
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.primary,
  },
  optionSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // Unit rows (simpler, no icon wrap)
  unitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 14,
    minHeight: 52,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  // Footer
  footer: {
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  footerCopyright: {
    fontSize: 11.5,
    color: COLORS.inactive,
    marginTop: 4,
  },
});