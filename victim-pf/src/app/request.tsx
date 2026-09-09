import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const COLORS = { primary: '#17233C', accent: '#12A88A', background: '#F6F8F8', textSecondary: '#6B7280' };

export default function VictimRequestScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Ionicons name="alert-circle-outline" size={48} color={COLORS.accent} />
      <Text style={styles.title}>Request Help</Text>
      <Text style={styles.subtitle}>Request flow coming soon.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.primary },
  subtitle: { fontSize: 14, color: COLORS.textSecondary },
});