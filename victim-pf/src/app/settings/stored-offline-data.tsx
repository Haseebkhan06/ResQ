import { useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import SubPageHeader from '../../components/SubPageHeader';

const RESQ_COLORS = {
  navy: '#17233C', teal: '#12A88A', background: '#F6F8F8',
  white: '#FFFFFF', inactive: '#8A93A6', border: '#E5E8EC',
};

type Item = { id: string; type: string; detail: string; icon: keyof typeof Ionicons.glyphMap };

export default function StoredOfflineData() {
  const [items] = useState<Item[]>([
    { id: '1', type: 'Pending SOS Request', detail: 'Created 2 hours ago · Waiting to sync', icon: 'alert-circle-outline' },
    { id: '2', type: 'Cached Emergency Contacts', detail: '2 contacts stored locally', icon: 'people-outline' },
    { id: '3', type: 'Cached Safety Guide', detail: 'Available for offline reading', icon: 'book-outline' },
  ]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <SubPageHeader title="Stored Offline Data" />
      <FlatList
        data={items}
        keyExtractor={i => i.id}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={<Text style={styles.helperText}>Data saved on this device so RESQ still works without a connection.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.iconWrap}><Ionicons name={item.icon} size={18} color={RESQ_COLORS.teal} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.type}>{item.type}</Text>
              <Text style={styles.detail}>{item.detail}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: RESQ_COLORS.background },
  helperText: { fontSize: 13, color: RESQ_COLORS.inactive, marginBottom: 14, lineHeight: 18 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: RESQ_COLORS.white, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: RESQ_COLORS.border },
  iconWrap: { width: 34, height: 34, borderRadius: 9, backgroundColor: '#E6F7F3', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  type: { fontSize: 14.5, fontWeight: '600', color: RESQ_COLORS.navy },
  detail: { fontSize: 12.5, color: RESQ_COLORS.inactive, marginTop: 2 },
});