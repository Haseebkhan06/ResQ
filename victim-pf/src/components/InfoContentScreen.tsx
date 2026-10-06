import {  ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import SubPageHeader from './SubPageHeader';

const RESQ_COLORS = {
  navy: '#17233C',
  teal: '#12A88A',
  background: '#F6F8F8',
  white: '#FFFFFF',
  inactive: '#8A93A6',
  border: '#E5E8EC',
};

type Section = { icon: keyof typeof Ionicons.glyphMap; heading: string; body: string };

export default function InfoContentScreen({ title, intro, sections }: { title: string; intro?: string; sections: Section[] }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <SubPageHeader title={title} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {intro ? <Text style={styles.intro}>{intro}</Text> : null}
        {sections.map((s, i) => (
          <View key={i} style={styles.card}>
            <View style={styles.headingRow}>
              <View style={styles.iconWrap}>
                <Ionicons name={s.icon} size={18} color={RESQ_COLORS.teal} />
              </View>
              <Text style={styles.heading}>{s.heading}</Text>
            </View>
            <Text style={styles.body}>{s.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: RESQ_COLORS.background },
  intro: {
  fontSize: 14,
  color: '#000000',
  lineHeight: 20,
  marginBottom: 16,
  fontFamily: 'System',
},

  card: { backgroundColor: RESQ_COLORS.white, borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: RESQ_COLORS.border },
  headingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  iconWrap: { width: 30, height: 30, borderRadius: 8, backgroundColor: '#E6F7F3', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  heading: {
  fontSize: 15,
  fontWeight: '600',
  color: '#000000',
  fontFamily: 'System',
},

  body: {
  fontSize: 13.5,
  color: '#000000',
  lineHeight: 20,
  fontFamily: 'System',
},

});