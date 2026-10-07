import { Ionicons } from '@expo/vector-icons';
import { Alert, Modal, SectionList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COUNTRIES, type MapPack } from '@/lib/offline/catalog';
import { formatBytes, useOfflinePacks } from '@/lib/offline/offlineMaps';

const COLORS = {
  navy: '#17233C',
  teal: '#12A88A',
  background: '#F6F8F8',
  white: '#FFFFFF',
  muted: '#6B7280',
  border: '#E5E8EC',
  critical: '#E5484D',
};

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function MapPacksSheet({ visible, onClose }: Props) {
  const { installed, progress, download, cancel, remove } = useOfflinePacks();

  const usedBytes = Object.values(installed).reduce((sum, p) => sum + p.bytes, 0);
  const sections = COUNTRIES.map((c) => ({ title: c.name, data: c.packs }));

  const handleDownload = async (pack: MapPack) => {
    try {
      await download(pack);
    } catch (e) {
      Alert.alert('Download failed', e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
  };

  const handleRemove = (pack: MapPack) => {
    Alert.alert(`Remove ${pack.name}?`, 'You will need internet to download it again.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => remove(pack.id) },
    ]);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Offline maps</Text>
            <Text style={styles.subtitle}>
              {usedBytes > 0 ? `${formatBytes(usedBytes)} stored on this device` : 'Download maps while you have internet'}
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeButton} accessibilityLabel="Close offline maps">
            <Ionicons name="close" size={22} color={COLORS.navy} />
          </TouchableOpacity>
        </View>

        <SectionList
          sections={sections}
          keyExtractor={(p) => p.id}
          contentContainerStyle={styles.list}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) => <Text style={styles.countryName}>{section.title}</Text>}
          renderItem={({ item: pack }) => {
            const inst = installed[pack.id];
            const pct = progress[pack.id];
            const downloading = pct !== undefined;
            const hasUpdate = !!inst && inst.version !== pack.version;

            return (
              <View style={styles.row}>
                <View style={styles.rowTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.packName}>{pack.name}</Text>
                    <Text style={styles.packMeta}>
                      {downloading
                        ? `Downloading ${Math.round(pct * 100)}%`
                        : inst
                          ? hasUpdate
                            ? `Installed, update available`
                            : `Installed, ${formatBytes(inst.bytes)}`
                          : pack.sizeMB
                            ? `${pack.sizeMB} MB`
                            : 'Not downloaded'}
                    </Text>
                  </View>

                  {downloading ? (
                    <TouchableOpacity style={styles.pill} onPress={() => cancel(pack.id)}>
                      <Text style={styles.pillText}>Cancel</Text>
                    </TouchableOpacity>
                  ) : inst && !hasUpdate ? (
                    <TouchableOpacity style={styles.pill} onPress={() => handleRemove(pack)}>
                      <Text style={[styles.pillText, { color: COLORS.critical }]}>Remove</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity style={[styles.pill, styles.pillPrimary]} onPress={() => handleDownload(pack)}>
                      <Text style={[styles.pillText, { color: COLORS.white }]}>{hasUpdate ? 'Update' : 'Download'}</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {downloading && (
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${Math.round(pct * 100)}%` }]} />
                  </View>
                )}
              </View>
            );
          }}
          ListFooterComponent={
            <Text style={styles.footer}>
              Map data © OpenStreetMap contributors, Protomaps. Keep a pack installed for every area your team covers.
            </Text>
          }
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingBottom: 12 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.navy },
  subtitle: { fontSize: 13, color: COLORS.muted, marginTop: 2 },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { paddingHorizontal: 20, paddingBottom: 32 },
  countryName: { fontSize: 15, fontWeight: '700', color: COLORS.navy, marginTop: 16, marginBottom: 8 },
  row: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 8,
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  packName: { fontSize: 15, fontWeight: '700', color: COLORS.navy },
  packMeta: { fontSize: 12.5, color: COLORS.muted, marginTop: 2 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  pillPrimary: { backgroundColor: COLORS.teal, borderColor: COLORS.teal },
  pillText: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  track: { height: 4, borderRadius: 2, backgroundColor: COLORS.border, marginTop: 12, overflow: 'hidden' },
  fill: { height: 4, backgroundColor: COLORS.teal },
  footer: { fontSize: 12, color: COLORS.muted, marginTop: 20, lineHeight: 17 },
});