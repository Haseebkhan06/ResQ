import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../components';
import type { IconName } from '../constants/requestMeta';
import { colors, spacing, typography } from '../theme/rescuerTheme';

// Temporary stand-in for Map / Settings / Profile until those pages are built.
export default function PlaceholderScreen({ title, icon }: { title: string; icon: IconName }) {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.box}>
        <Icon name={icon} size={40} color={colors.inactive} />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.sub}>Coming soon</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  box: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { ...typography.h2, color: colors.text, marginTop: spacing.md },
  sub: { ...typography.body, color: colors.textMuted, marginTop: 4 },
});
