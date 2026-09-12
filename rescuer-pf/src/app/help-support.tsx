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

const GETTING_STARTED = [
  'Set your availability so incoming requests can reach you.',
  'Review the Emergency Response settings so alerts are configured the way you want.',
  'Use the Map to view and navigate to emergency locations.',
  'Keep the app up to date for the latest fixes and improvements.',
];

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: 'Why am I not seeing any emergency requests?',
    answer:
      'Check that Rescuer Availability is turned on in Settings, and that Emergency Alerts and Notifications are enabled.',
  },
  {
    question: 'What happens if I lose network connectivity?',
    answer:
      'RESQ can use nearby-device (BLE) communication and Offline Mode to keep working with limited or no network connectivity.',
  },
  {
    question: 'How do I change my availability?',
    answer:
      'Go to Settings and use the Rescuer Availability toggle at the top of the Responder Status section.',
  },
  {
    question: 'What do the priority levels mean?',
    answer:
      'See the Emergency Information page in Settings for a full explanation of Critical, Urgent, and Normal requests.',
  },
];

const TROUBLESHOOTING = [
  'Check that location permissions are enabled for RESQ in your device settings.',
  'Check that Bluetooth is enabled if you rely on nearby-device communication.',
  'Try toggling Offline Mode off and on if Data Sync appears stuck.',
  'Restart the app if a screen appears unresponsive.',
  'Confirm you have a stable connection if Data Sync stays on "Waiting for connection".',
];

export default function HelpSupportScreen() {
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
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <SectionCard>
          <Paragraph>
            Answers to common questions about using RESQ as a rescuer, along with basic
            troubleshooting steps.
          </Paragraph>
        </SectionCard>

        {/* Getting Started */}
        <SectionTitle icon="rocket-outline" title="Getting Started" />
        <SectionCard>
          <BulletList items={GETTING_STARTED} />
        </SectionCard>

        {/* FAQs */}
        <SectionTitle icon="help-circle-outline" title="Common Questions" />
        <SectionCard noPadding>
          {FAQS.map((faq, index) => (
            <View
              key={faq.question}
              style={[styles.faqRow, index === FAQS.length - 1 && styles.rowLast]}
            >
              <Text style={styles.faqQuestion}>{faq.question}</Text>
              <Text style={styles.faqAnswer}>{faq.answer}</Text>
            </View>
          ))}
        </SectionCard>

        {/* Troubleshooting */}
        <SectionTitle icon="build-outline" title="Troubleshooting" />
        <SectionCard>
          <BulletList items={TROUBLESHOOTING} />
        </SectionCard>

        {/* Further help */}
        <SectionTitle icon="chatbubbles-outline" title="Still Need Help?" />
        <SectionCard>
          <View style={styles.callout}>
            <Ionicons name="information-circle-outline" size={18} color={COLORS.accent} />
            <Text style={styles.calloutText}>
              If this doesn't solve your issue, reach out through your organization's
              coordinator or support channel for further assistance.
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

  // FAQ rows
  faqRow: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  faqQuestion: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  faqAnswer: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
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