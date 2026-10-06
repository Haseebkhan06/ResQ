import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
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
  warning: '#F59E0B',
  warningBg: '#FEF3E2',
};

type IoniconName = keyof typeof Ionicons.glyphMap;

const DATA_COLLECTED = [
  'Location data, when needed to coordinate an emergency response',
  'Emergency request and response activity',
  'Basic device connectivity status (such as network or nearby-device availability)',
];

const HOW_DATA_IS_USED = [
  'To coordinate emergency response between victims and rescuers',
  'To keep request information available when connectivity is limited',
  'To improve the reliability of emergency communication features over time',
];

const YOUR_CONTROLS = [
  'Turn off Rescuer Availability to stop receiving new requests',
  'Turn off Auto Location Updates to limit automatic location sharing',
  'Use Clear Offline Data to remove locally stored request data from this device',
];

export default function DataPrivacyScreen() {
  const router = useRouter();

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
        <Text style={styles.headerTitle}>Data & Privacy</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <SectionCard>
          <Paragraph>
            An overview of the kinds of data RESQ works with as part of coordinating emergency
            response, and the choices available to you.
          </Paragraph>
        </SectionCard>

        {/* What data is collected */}
        <SectionTitle icon="server-outline" title="What Data May Be Collected" />
        <SectionCard>
          <BulletList items={DATA_COLLECTED} />
        </SectionCard>

        {/* How it's used */}
        <SectionTitle icon="git-network-outline" title="How Your Data Is Used" />
        <SectionCard>
          <BulletList items={HOW_DATA_IS_USED} />
        </SectionCard>

        {/* Storage */}
        <SectionTitle icon="cloud-offline-outline" title="Data Storage" />
        <SectionCard>
          <Paragraph>
            Request information may be stored locally on your device when connectivity is
            unavailable, and synced once a connection is available. RESQ is designed to limit
            access to only the functionality required for emergency response, though no system
            can guarantee absolute security.
          </Paragraph>
        </SectionCard>

        {/* Your controls */}
        <SectionTitle icon="options-outline" title="Your Controls" />
        <SectionCard>
          <BulletList items={YOUR_CONTROLS} />
        </SectionCard>

        {/* Related */}
        <SectionTitle icon="pin-outline" title="Related" />
        <SectionCard>
          <View style={styles.callout}>
            <Ionicons name="information-circle-outline" size={18} color={COLORS.accent} />
            <Text style={styles.calloutText}>
              See Location Privacy in Settings for more detail on how your location is used
              specifically.
            </Text>
          </View>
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

function SectionCard({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

function Paragraph({ children }: { children: React.ReactNode }) {
  return <Text style={styles.paragraph}>{children}</Text>;
}

function BulletList({ items }: { items: string[] }) {
  return (
    <View>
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
    padding: 16,
  },
  paragraph: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },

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

  callout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.accentBg,
    borderRadius: 10,
    padding: 12,
  },
  calloutText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.primary,
    lineHeight: 19,
  },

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