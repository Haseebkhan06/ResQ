import { StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import { radius, status as S, typography } from '../theme/rescuerTheme';
import type { RequestStatus } from '../types';

export default function StatusBadge({ status }: { status: RequestStatus }) {
  const s = S[status];
  return (
    <View style={[styles.badge, { backgroundColor: s.tint }]}>
      <Icon name={s.icon as any} size={13} color={s.color} />
      <Text style={[styles.text, { color: s.color }]}>{s.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill },
  text: { ...typography.caption, fontWeight: '700', marginLeft: 4 },
});
