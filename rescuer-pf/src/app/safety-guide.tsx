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

const GENERAL_PRINCIPLES = [
  'Your own safety comes first — you cannot help others if you are injured.',
  'Assess a situation before entering it, even under time pressure.',
  'Stay in communication with your team or coordinator whenever possible.',
  'Follow your organization\'s official protocols and local authority instructions.',
  'Do not take on risks beyond your training or equipment.',
];

const BEFORE_RESPONDING = [
  'Review the request\'s priority and situation details.',
  'Check that you have the appropriate equipment and protective gear.',
  'Confirm the location and plan your route.',
  'Let your team or coordinator know you are responding.',
];

const DURING_RESPONSE = [
  'Maintain awareness of your surroundings and changing conditions.',
  'Send status updates when connectivity allows.',
  'Use offline or BLE-based communication if the network is unavailable.',
  'Prioritize the safety of yourself, your team, and those you are helping.',
  'Defer to official responders or authorities if they are present.',
];

const WHEN_TO_RETREAT = [
  'Conditions become unsafe or unpredictable.',
  'You lack the equipment or training the situation requires.',
  'An official responder or authority instructs you to withdraw.',
  'You lose communication for an extended period without a clear path forward.',
];

const AFTER_RESPONSE = [
  'Update the request status in the app once you are able to.',
  'Debrief with your team about what happened.',
  'Report any hazards, injuries, or incidents you encountered.',
];

export default function SafetyGuideScreen() {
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
        <Text style={styles.headerTitle}>Rescuer Safety Guide</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <SectionCard>
          <Paragraph>
            General safety reminders for rescuers responding to emergency requests through
            RESQ. Use this alongside your organization's official training and protocols.
          </Paragraph>
        </SectionCard>

        {/* General Principles */}
        <SectionTitle icon="shield-checkmark-outline" title="General Safety Principles" />
        <SectionCard>
          <BulletList items={GENERAL_PRINCIPLES} />
        </SectionCard>

        {/* Before Responding */}
        <SectionTitle icon="checkmark-circle-outline" title="Before You Respond" />
        <SectionCard>
          <BulletList items={BEFORE_RESPONDING} />
        </SectionCard>

        {/* During Response */}
        <SectionTitle icon="walk-outline" title="During Response" />
        <SectionCard>
          <BulletList items={DURING_RESPONSE} />
        </SectionCard>

        {/* When to Retreat */}
        <SectionTitle icon="arrow-undo-outline" title="When to Retreat" />
        <SectionCard>
          <BulletList items={WHEN_TO_RETREAT} />
          <View style={styles.callout}>
            <Ionicons name="heart-outline" size={18} color={COLORS.accent} />
            <Text style={styles.calloutText}>
              Choosing to retreat to stay safe is not a failure — it keeps you able to help
              again.
            </Text>
          </View>
        </SectionCard>

        {/* After Response */}
        <SectionTitle icon="clipboard-outline" title="After Response" />
        <SectionCard>
          <BulletList items={AFTER_RESPONSE} />
        </SectionCard>

        {/* Disclaimer */}
        <SectionCard>
          <View style={styles.disclaimerRow}>
            <Ionicons name="information-circle-outline" size={18} color={COLORS.warning} />
            <Text style={styles.disclaimerText}>
              This guide offers general reminders and does not replace official training,
              local protocols, or professional emergency response guidance.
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
    marginTop: 4,
  },
  calloutText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.primary,
    lineHeight: 19,
  },

  disclaimerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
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