import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import Icon from './Icon';
import type { IconName } from '../constants/requestMeta';
import { colors, radius, shadow, spacing, typography } from '../theme/rescuerTheme';
import type { ConnectionInfo, LocationInfo } from '../types';

type TileProps = {
  icon: IconName; iconColor: string; iconBg: string; title: string; subtitle: string; right?: ReactNode;
};

// Generic info tile: icon + title + subtitle + optional right-side element.
export function InfoTile({ icon, iconColor, iconBg, title, subtitle, right }: TileProps) {
  return (
    <View style={styles.tile}>
      <View style={[styles.icon, { backgroundColor: iconBg }]}>
        <Icon name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={styles.sub} numberOfLines={2}>{subtitle}</Text>
      </View>
      {right}
    </View>
  );
}

export function AvailabilityTile({ available, onChange }: { available: boolean; onChange: (v: boolean) => void }) {
  return (
    <InfoTile
      icon={available ? 'shield-checkmark' : 'moon'}
      iconColor={available ? colors.teal : colors.inactive}
      iconBg={available ? colors.tealTint : colors.neutralTint}
      title={available ? 'Available' : 'Unavailable'}
      subtitle={available ? 'You can receive new assignments' : 'You will not be assigned requests'}
      right={<Switch value={available} onValueChange={onChange}
        trackColor={{ true: colors.teal, false: colors.border }} thumbColor="#fff" />}
    />
  );
}

export function ConnectionTile({ connection, syncedLabel }: { connection: ConnectionInfo; syncedLabel: string }) {
  const ok = connection.connected;
  return (
    <InfoTile
      icon={ok ? 'bluetooth' : 'bluetooth-outline'}
      iconColor={ok ? colors.navy : colors.danger}
      iconBg={ok ? '#E6E9F0' : '#FDECEA'}
      title={ok ? `${connection.mode} Connected · Offline mode` : 'No connection'}
      subtitle={ok ? `${connection.nearbyDevices} devices nearby · synced ${syncedLabel}` : 'Searching for nearby devices…'}
    />
  );
}

export function LocationTile({ location, updatedLabel, onUpdate }: { location: LocationInfo; updatedLabel: string; onUpdate: () => void }) {
  return (
    <InfoTile
      icon="location"
      iconColor={colors.teal}
      iconBg={colors.tealTint}
      title={location.label}
      subtitle={`GPS ${location.accuracy} · updated ${updatedLabel}`}
      right={
        <Pressable onPress={onUpdate} hitSlop={8} style={styles.update} accessibilityRole="button">
          <Icon name="refresh" size={14} color={colors.teal} />
          <Text style={styles.updateText}>Update</Text>
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  tile: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border,
    marginBottom: spacing.sm, ...shadow.card },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  texts: { flex: 1, marginRight: spacing.sm },
  title: { ...typography.body, fontWeight: '700', color: colors.text },
  sub: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  update: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: radius.pill, backgroundColor: colors.tealTint },
  updateText: { ...typography.caption, fontWeight: '700', color: colors.teal, marginLeft: 4 },
});
