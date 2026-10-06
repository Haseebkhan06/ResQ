import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import Constants from 'expo-constants';

// ---------------------------------------------------------------------------
// RESQ design tokens (matches settings.tsx / app-tabs.tsx palette)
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
  warning: '#F59E0B',
  warningBg: '#FEF3E2',
};

type IoniconName = keyof typeof Ionicons.glyphMap;

// App version is read from the app's own config (app.json "expo.version")
// rather than hard-coded, so this screen never drifts from the real build.
const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

const HOW_IT_WORKS_STEPS: { icon: IoniconName; label: string }[] = [
  { icon: 'person-outline', label: 'Victim' },
  { icon: 'add-circle-outline', label: 'Create Emergency Request' },
  { icon: 'location-outline', label: 'GPS Location + Request Details' },
  { icon: 'radio-outline', label: 'Nearby RESQ Devices' },
  { icon: 'bluetooth-outline', label: 'BLE Relay / Communication' },
  { icon: 'shield-outline', label: 'Rescuer' },
  { icon: 'map-outline', label: 'Location + Emergency Information' },
  { icon: 'checkmark-circle-outline', label: 'Response' },
];

interface Feature {
  icon: IoniconName;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: 'add-circle-outline',
    title: 'Emergency Requests',
    description: 'Create requests using priority and situation.',
  },
  {
    icon: 'flag-outline',
    title: 'Priority Classification',
    description: 'Requests can be categorized as CRITICAL, URGENT or NORMAL.',
  },
  {
    icon: 'location-outline',
    title: 'GPS Location',
    description: 'Attach latitude and longitude to emergency requests.',
  },
  {
    icon: 'image-outline',
    title: 'Image & Audio',
    description: 'Allow victims to provide additional visual or audio information.',
  },
  {
    icon: 'bluetooth-outline',
    title: 'BLE Communication',
    description: 'Support nearby-device communication when conventional connectivity is unavailable.',
  },
  {
    icon: 'cloud-offline-outline',
    title: 'Offline Support',
    description: 'Store important request information locally until communication becomes available.',
  },
  {
    icon: 'map-outline',
    title: 'Rescuer Map',
    description: 'Allow responders to view emergency locations and navigate to them.',
  },
  {
    icon: 'time-outline',
    title: 'Request Tracking',
    description: 'Show the progress of an emergency request.',
  },
];

type TechStatus = 'In Use' | 'Planned';

interface Tech {
  icon: IoniconName;
  label: string;
  status: TechStatus;
}

const TECHNOLOGIES: Tech[] = [
  { icon: 'logo-react', label: 'React Native', status: 'In Use' },
  { icon: 'location-outline', label: 'GPS / Location Services', status: 'In Use' },
  { icon: 'bluetooth-outline', label: 'Bluetooth Low Energy (BLE)', status: 'Planned' },
  { icon: 'server-outline', label: 'SQL / SQLite', status: 'Planned' },
  { icon: 'logo-python', label: 'Python', status: 'Planned' },
  { icon: 'analytics-outline', label: 'Machine Learning', status: 'Planned' },
  { icon: 'lock-closed-outline', label: 'End-to-End Encryption', status: 'Planned' },
];

const PRIVACY_POINTS = [
  'Secure data handling',
  'Location privacy',
  'Protected emergency information',
  'Offline data management',
];

const RESEARCH_POINTS = [
  'Offline disaster communication',
  'BLE-based emergency information relay',
  'Emergency request prioritization',
  'Battery-efficient communication',
  'Location-based emergency response',
  'Communication reliability in disrupted-network environments',
];

export default function AboutScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Hide the default expo-router stack header — we render our own
          so it matches the rest of the RESQ visual identity. */}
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
        <Text style={styles.headerTitle}>About RESQ</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ------------------------------------------------------------- */}
        {/* 1. RESQ BRAND HEADER                                         */}
        {/* ------------------------------------------------------------- */}
        <View style={styles.brandCard}>
          <View style={styles.brandMark}>
            {/* Swap for the existing RESQ logo asset if one is available,
                e.g. <Image source={require('../assets/images/logo.png')} /> */}
            <Ionicons name="shield-checkmark" size={30} color={COLORS.white} />
          </View>
          <Text style={styles.brandTitle}>RESQ</Text>
          <Text style={styles.brandTagline}>Stay connected when networks don't.</Text>
          <Text style={styles.brandDescription}>
            RESQ is an emergency communication platform designed to help people send and
            receive critical emergency information even when conventional network
            connectivity is unavailable or unreliable.
          </Text>
        </View>

        {/* ------------------------------------------------------------- */}
        {/* 2. ABOUT RESQ                                                */}
        {/* ------------------------------------------------------------- */}
        <SectionTitle icon="information-circle-outline" title="About RESQ" />
        <SectionCard>
          <Paragraph>
            RESQ is designed for disaster and emergency situations where mobile networks or
            internet connectivity may be disrupted. It enables victims to create emergency
            requests containing essential information such as priority, situation, location,
            images and audio, while nearby RESQ devices can help relay emergency information
            toward responders.
          </Paragraph>
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 3. THE PROBLEM                                               */}
        {/* ------------------------------------------------------------- */}
        <SectionTitle icon="help-circle-outline" title="Why RESQ?" />
        <SectionCard>
          <Paragraph>
            During disasters such as floods, earthquakes or other emergencies, communication
            infrastructure may become unavailable. People may have urgent and highly specific
            needs, but responders may not know what assistance is required or where it is
            needed.
          </Paragraph>
          <View style={styles.callout}>
            <Ionicons name="bulb-outline" size={18} color={COLORS.accent} />
            <Text style={styles.calloutText}>
              RESQ focuses on delivering the right emergency information to responders, not
              just a generic SOS.
            </Text>
          </View>
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 4. HOW RESQ WORKS                                            */}
        {/* ------------------------------------------------------------- */}
        <SectionTitle icon="git-network-outline" title="How RESQ Works" />
        <SectionCard>
          <Paragraph>
            When conventional connectivity is unavailable, nearby devices can help relay
            emergency information from a victim toward a rescuer.
          </Paragraph>
          <View style={styles.flow}>
            {HOW_IT_WORKS_STEPS.map((step, index) => (
              <View key={step.label} style={styles.flowStepWrap}>
                <View style={styles.flowStep}>
                  <View style={styles.flowIconWrap}>
                    <Ionicons name={step.icon} size={16} color={COLORS.accent} />
                  </View>
                  <Text style={styles.flowLabel}>{step.label}</Text>
                </View>
                {index < HOW_IT_WORKS_STEPS.length - 1 && (
                  <Ionicons
                    name="arrow-down"
                    size={16}
                    color={COLORS.inactive}
                    style={styles.flowArrow}
                  />
                )}
              </View>
            ))}
          </View>
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 5. KEY FEATURES                                              */}
        {/* ------------------------------------------------------------- */}
        <SectionTitle icon="apps-outline" title="Key Features" />
        <View style={styles.featureGrid}>
          {FEATURES.map((feature) => (
            <View key={feature.title} style={styles.featureCard}>
              <View style={styles.featureIconWrap}>
                <Ionicons name={feature.icon} size={18} color={COLORS.accent} />
              </View>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </View>
          ))}
        </View>

        {/* ------------------------------------------------------------- */}
        {/* 6. OFFLINE COMMUNICATION                                     */}
        {/* ------------------------------------------------------------- */}
        <SectionTitle icon="cloud-offline-outline" title="Designed for Disasters" />
        <SectionCard>
          <Paragraph>
            RESQ is designed with disaster scenarios in mind, where internet or cellular
            connectivity may not be reliable. Bluetooth Low Energy can be used for nearby
            communication and relay-based transmission between participating devices.
          </Paragraph>
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 7. LOCATION & GEOCODING                                      */}
        {/* ------------------------------------------------------------- */}
        <SectionTitle icon="pin-outline" title="Location Intelligence" />
        <SectionCard>
          <Paragraph>
            Victim devices provide GPS latitude and longitude coordinates with emergency
            requests. The coordinates remain the primary location data. A reverse-geocoding
            service can later convert coordinates into a human-readable address for
            responders.
          </Paragraph>
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 8. TECHNOLOGY                                                */}
        {/* ------------------------------------------------------------- */}
        <SectionTitle icon="hardware-chip-outline" title="Technology" />
        <SectionCard noPadding>
          {TECHNOLOGIES.map((tech, index) => (
            <View
              key={tech.label}
              style={[
                styles.techRow,
                index === TECHNOLOGIES.length - 1 && styles.rowLast,
              ]}
            >
              <View style={styles.iconWrap}>
                <Ionicons name={tech.icon} size={18} color={COLORS.primary} />
              </View>
              <Text style={[styles.rowLabel, { flex: 1 }]}>{tech.label}</Text>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      tech.status === 'In Use' ? COLORS.accentBg : COLORS.warningBg,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    { color: tech.status === 'In Use' ? COLORS.accent : COLORS.warning },
                  ]}
                >
                  {tech.status}
                </Text>
              </View>
            </View>
          ))}
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 9. PRIVACY & SECURITY                                        */}
        {/* ------------------------------------------------------------- */}
        <SectionTitle icon="shield-checkmark-outline" title="Privacy & Security" />
        <SectionCard>
          <Paragraph>
            RESQ is designed with privacy and security in mind. Emergency information should
            be transmitted and stored securely, with access limited to the functionality
            required for emergency response.
          </Paragraph>
          <BulletList items={PRIVACY_POINTS} />
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 10. RESEARCH & INNOVATION                                    */}
        {/* ------------------------------------------------------------- */}
        <SectionTitle icon="flask-outline" title="Research Focus" />
        <SectionCard>
          <Paragraph>RESQ explores:</Paragraph>
          <BulletList items={RESEARCH_POINTS} />
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 11. RESQ TEAM                                                */}
        {/* ------------------------------------------------------------- */}
        <SectionTitle icon="people-outline" title="RESQ Team" />
        <SectionCard>
          <Paragraph>Built with purpose by the RESQ Team.</Paragraph>
        </SectionCard>

        {/* ------------------------------------------------------------- */}
        {/* 12. VERSION                                                  */}
        {/* ------------------------------------------------------------- */}
        <View style={styles.versionBlock}>
          <Text style={styles.versionTitle}>RESQ</Text>
          <Text style={styles.versionText}>Version {APP_VERSION}</Text>
        </View>

        {/* ------------------------------------------------------------- */}
        {/* 13. FOOTER                                                   */}
        {/* ------------------------------------------------------------- */}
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

function BulletList({ items }: { items: string[] }) {
  return (
    <View style={{ marginTop: 8 }}>
      {items.map((item) => (
        <View key={item} style={styles.bulletRow}>
          <View style={styles.bulletDot} />
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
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

  // Brand header
  brandCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 8,
  },
  brandMark: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  brandTagline: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.accent,
    marginTop: 4,
    textAlign: 'center',
  },
  brandDescription: {
    fontSize: 13,
    color: '#C9D1E0',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 19,
  },

  // Section titles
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

  // Generic card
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
  callout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.accentBg,
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
  },
  calloutText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.primary,
    lineHeight: 19,
  },

  // How it works flow
  flow: {
    marginTop: 14,
  },
  flowStepWrap: {
    alignItems: 'center',
  },
  flowStep: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: COLORS.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 10,
  },
  flowIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.accentBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    flex: 1,
  },
  flowArrow: {
    marginVertical: 4,
  },

  // Feature grid
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  featureCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  featureIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: COLORS.accentBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  featureTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },

  // Technology rows
  techRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    minHeight: 52,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },

  // Bullet list
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  bulletDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
    marginTop: 7,
  },
  bulletText: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },

  // Version + footer
  versionBlock: {
    alignItems: 'center',
    marginTop: 24,
  },
  versionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  versionText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
    marginTop: 16,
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