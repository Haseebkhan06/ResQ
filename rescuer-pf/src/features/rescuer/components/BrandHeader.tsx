import { StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import Icon from './Icon';
import { colors, spacing } from '../theme/rescuerTheme';

// Swap the shield for the project's RESQ logo asset if one exists:
//   <Image source={require('@/assets/images/logo.png')} style={styles.logoImg} />
export default function BrandHeader({ right }: { right?: ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={styles.brand}>
        <View style={styles.logo}><Icon name="shield-checkmark" size={18} color="#fff" /></View>
        <Text style={styles.name}>RESQ</Text>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.teal,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm },
  name: { fontSize: 22, fontWeight: '900', color: '#fff', letterSpacing: 1.5 },
});
