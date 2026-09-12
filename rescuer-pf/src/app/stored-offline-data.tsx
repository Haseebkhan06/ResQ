import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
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
type SyncState = 'synced' | 'pending';

interface OfflineItem {
  id: string;
  icon: IoniconName;
  title: string;
  subtitle: string;
  sizeLabel: string;
  status: SyncState;
}

// Mock/local data only — will later reflect whatever is actually cached
// on-device once offline storage is wired up to real request data.
const INITIAL_ITEMS: OfflineItem[] = [
  {
    id: '1',
    icon: 'alert-circle-outline',
    title: 'Emergency Request #1023',
    subtitle: 'Captured while offline, waiting to sync',
    sizeLabel: '48 KB',
    status: 'pending',
  },
  {
    id: '2',
    icon: 'alert-circle-outline',
    title: 'Emergency Request #1019',
    subtitle: 'Synced with the server',
    sizeLabel: '52 KB',
    status: 'synced',
  },
  {
    id: '3',
    icon: 'map-outline',
    title: 'Cached Map Region',
    subtitle: 'Stored for offline navigation',
    sizeLabel: '6.1 MB',
    status: 'synced',
  },
  {
    id: '4',
    icon: 'image-outline',
    title: 'Request Attachment',
    subtitle: 'Photo pending upload',
    sizeLabel: '1.4 MB',
    status: 'pending',
  },
];

export default function StoredOfflineDataScreen() {
  const router = useRouter();
  const [items, setItems] = useState<OfflineItem[]>(INITIAL_ITEMS);

  const pendingCount = items.filter((item) => item.status === 'pending').length;
  const totalSizeLabel = items.length > 0 ? '7.6 MB' : '0 MB';

  const handleClearAll = () => {
    if (items.length === 0) return;
    Alert.alert(
      'Clear Offline Data',
      'This will remove all locally stored offline data from this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: () => setItems([]),
        },
      ]
    );
  };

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
        <Text style={styles.headerTitle}>Stored Offline Data</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <SectionCard>
          <Paragraph>
            Data saved on this device so requests and maps stay available when connectivity is
            limited. Items sync automatically once a connection is available.
          </Paragraph>
        </SectionCard>

        {/* Summary */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Ionicons name="save-outline" size={20} color={COLORS.accent} />
            <Text style={styles.summaryValue}>{items.length}</Text>
            <Text style={styles.summaryLabel}>Items Stored</Text>
          </View>
          <View style={styles.summaryCard}>
            <Ionicons name="hourglass-outline" size={20} color={COLORS.warning} />
            <Text style={styles.summaryValue}>{pendingCount}</Text>
            <Text style={styles.summaryLabel}>Waiting to Sync</Text>
          </View>
          <View style={styles.summaryCard}>
            <Ionicons name="server-outline" size={20} color={COLORS.primary} />
            <Text style={styles.summaryValue}>{totalSizeLabel}</Text>
            <Text style={styles.summaryLabel}>Storage Used</Text>
          </View>
        </View>

        {/* Stored items */}
        <SectionTitle icon="albums-outline" title="Stored Items" />
        {items.length === 0 ? (
          <SectionCard>
            <View style={styles.emptyState}>
              <Ionicons name="checkmark-circle-outline" size={28} color={COLORS.accent} />
              <Text style={styles.emptyStateText}>No offline data stored on this device.</Text>
            </View>
          </SectionCard>
        ) : (
          <SectionCard noPadding>
            {items.map((item, index) => (
              <View
                key={item.id}
                style={[styles.itemRow, index === items.length - 1 && styles.rowLast]}
              >
                <View style={styles.iconWrap}>
                  <Ionicons name={item.icon} size={18} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          item.status === 'synced' ? COLORS.accentBg : COLORS.warningBg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        { color: item.status === 'synced' ? COLORS.accent : COLORS.warning },
                      ]}
                    >
                      {item.status === 'synced' ? 'Synced' : 'Pending'}
                    </Text>
                  </View>
                  <Text style={styles.itemSize}>{item.sizeLabel}</Text>
                </View>
              </View>
            ))}
          </SectionCard>
        )}

        {/* Clear data */}
        <TouchableOpacity
          style={[styles.clearButton, items.length === 0 && styles.clearButtonDisabled]}
          onPress={handleClearAll}
          activeOpacity={0.7}
          disabled={items.length === 0}
        >
          <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
          <Text style={styles.clearButtonText}>Clear Offline Data</Text>
        </TouchableOpacity>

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

  // Summary cards
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 6,
  },
  summaryValue: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary,
  },
  summaryLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  // Item rows
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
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
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 2,
  },
  itemSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  itemSize: {
    fontSize: 11,
    color: COLORS.inactive,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  emptyStateText: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  // Clear button
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 20,
  },
  clearButtonDisabled: {
    opacity: 0.5,
  },
  clearButtonText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.danger,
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