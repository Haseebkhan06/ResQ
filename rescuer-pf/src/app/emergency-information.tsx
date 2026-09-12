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
  danger: '#DC2626',
  dangerBg: '#FDEAEA',
};

type IoniconName = keyof typeof Ionicons.glyphMap;

interface PriorityLevel {
  label: string;
  description: string;
  tint: string;
  tintBg: string;
}

const PRIORITY_LEVELS: PriorityLevel[] = [
  {
    label: 'CRITICAL',
    description: 'Life-threatening situations requiring the fastest possible response.',
    tint: COLORS.danger,
    tintBg: COLORS.dangerBg,
  },
  {
    label: 'URGENT',
    description: 'Serious situations that need prompt attention but are not immediately life-threatening.',
    tint: COLORS.warning,
    tintBg: COLORS.warningBg,
  },
  {
    label: 'NORMAL',
    description: 'Non-urgent requests that can be handled in standard response order.',
    tint: COLORS.accent,
    tintBg: COLORS.accentBg,
  },
];

const REQUEST_CONTENTS = [
  'Situation description provided by the victim',
  'Priority classification (Critical, Urgent, or Normal)',
  'GPS location (latitude and longitude)',
  'Photos, when provided',
  'Audio recordings, when provided',
  'Timestamp of when the request was created',
];

const RESPONSE_STEPS: { icon: IoniconName; title: string; description: string }[] = [
  {
    icon: 'document-text-outline',
    title: 'Review the request',
    description: 'Read the situation details and note the priority level before responding.',
  },
  {
    icon: 'map-outline',
    title: 'Locate the request',
    description: 'Use the Rescuer Map to view the request location and plan your route.',
  },
  {
    icon: 'people-outline',
    title: 'Coordinate with your team',
    description: 'Share your response status with your team or coordinator where possible.',
  },
  {
    icon: 'checkmark-done-outline',
    title: 'Update the request',
    description: 'Keep the request status current as you respond and once it is resolved.',
  },
];

export default function EmergencyInformationScreen() {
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
        <Text style={styles.headerTitle}>Emergency Information</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <SectionCard>
          <Paragraph>
            This page summarizes how emergency requests are classified and structured in RESQ,
            to help you respond quickly and consistently.
          </Paragraph>
        </SectionCard>

        {/* Priority Classification */}
        <SectionTitle icon="flag-outline" title="Priority Classification" />
        <SectionCard noPadding>
          {PRIORITY_LEVELS.map((level, index) => (
            <View
              key={level.label}
              style={[
                styles.priorityRow,
                index === PRIORITY_LEVELS.length - 1 && styles.rowLast,
              ]}
            >
              <View style={[styles.priorityBadge, { backgroundColor: level.tintBg }]}>
                <Text style={[styles.priorityBadgeText, { color: level.tint }]}>
                  {level.label}
                </Text>
              </View>
              <Text style={styles.priorityDescription}>{level.description}</Text>
            </View>
          ))}
        </SectionCard>

        {/* What a Request Contains */}
        <SectionTitle icon="albums-outline" title="What a Request Contains" />
        <SectionCard>
          <BulletList items={REQUEST_CONTENTS} />
        </SectionCard>

        {/* Responding to a Request */}
        <SectionTitle icon="navigate-outline" title="Responding to a Request" />
        <SectionCard noPadding>
          {RESPONSE_STEPS.map((step, index) => (
            <View
              key={step.title}
              style={[styles.stepRow, index === RESPONSE_STEPS.length - 1 && styles.rowLast]}
            >
              <View style={styles.iconWrap}>
                <Ionicons name={step.icon} size={18} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDescription}>{step.description}</Text>
              </View>
            </View>
          ))}
        </SectionCard>

        {/* Location & Communication */}
        <SectionTitle icon="bluetooth-outline" title="Location & Communication" />
        <SectionCard>
          <Paragraph>
            Requests include GPS coordinates whenever available. When conventional network
            connectivity is unavailable, nearby RESQ devices can help relay request information
            using Bluetooth Low Energy. Relayed information may occasionally be delayed or
            incomplete, so treat all details as the best information available at the time.
          </Paragraph>
        </SectionCard>

        {/* Official Emergency Services note */}
        <SectionTitle icon="information-circle-outline" title="Working With Official Services" />
        <SectionCard>
          <View style={styles.callout}>
            <Ionicons name="alert-circle-outline" size={18} color={COLORS.warning} />
            <Text style={styles.calloutText}>
              RESQ is designed to support emergency response, not to replace official emergency
              services. Always follow your organization's protocols and coordinate with local
              authorities.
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
  },
  paragraph: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },

  // Priority rows
  priorityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginTop: 1,
  },
  priorityBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  priorityDescription: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },

  // Response steps
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 2,
  },
  stepDescription: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    lineHeight: 18,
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

  // Callout
  callout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.warningBg,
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