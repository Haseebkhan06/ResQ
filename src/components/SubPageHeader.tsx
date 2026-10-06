import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const RESQ_COLORS = {
  navy: '#17233C',
  teal: '#12A88A',
  background: '#F6F8F8',
  white: '#FFFFFF',
  inactive: '#8A93A6',
  border: '#E5E8EC',
};

export default function SubPageHeader({ title }: { title: string }) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Ionicons name="chevron-back" size={26} color={RESQ_COLORS.navy} />
      </TouchableOpacity>
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      <View style={{ width: 26 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 12, paddingVertical: 14, backgroundColor: RESQ_COLORS.white,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: RESQ_COLORS.border,
  },
  backBtn: { padding: 4 },
  title: { fontSize: 17, fontWeight: '600', color: RESQ_COLORS.navy, flex: 1, textAlign: 'center' },
});