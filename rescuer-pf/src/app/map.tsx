import { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import type { Region } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

/**
 * ───────────────────────────────────────────────────────────────────────────
 * RESQ — Rescuer Map Screen
 * ───────────────────────────────────────────────────────────────────────────
 * FUTURE DATA FLOW:
 *
 *   VICTIM → GPS → Latitude/Longitude → Emergency Request → BLE / Backend
 *     → RESCUER → Map → Reverse Geocoding (Backend/API) → Human-readable address
 *
 * The lat/lng coordinates are always the SOURCE OF TRUTH. The address shown
 * on this screen is only a human-readable representation of those
 * coordinates. Reverse geocoding will be wired up later as a backend/API
 * integration — see `resolveAddressFromCoordinates` below for the exact
 * boundary where that will happen.
 *
 * Everything under "MOCK DATA" is shaped exactly like the real payload that
 * will eventually arrive from BLE/backend, so swapping it out later should
 * only mean changing where `emergencyRequest` comes from (e.g. a hook like
 * `useActiveEmergencyRequest()`), not how the rest of this screen works.
 * ───────────────────────────────────────────────────────────────────────────
 */

// ---- Types (mirror the future backend/BLE request payload) ----------------

type Priority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

interface VictimCoordinates {
  latitude: number;
  longitude: number;
}

interface EmergencyRequest {
  requestId: string;
  priority: Priority;
  situation: string;
  /** Source of truth — comes straight from the victim's device GPS. */
  coordinates: VictimCoordinates;
  /** Human-readable representation of `coordinates`. Null until resolved. */
  address: string | null;
  locationAvailable: boolean;
}

// ---- Mock data --------------------------------------------------------
// TODO(backend): Replace with the real active emergency request received
// over BLE / fetched from the backend. Keep the same shape (EmergencyRequest)
// so nothing else in this file needs to change.
const MOCK_EMERGENCY_REQUEST: EmergencyRequest = {
  requestId: 'RESQ-001',
  priority: 'CRITICAL',
  situation: 'Medical Help',
  coordinates: {
    latitude: 17.385044,
    longitude: 78.486671,
  },
  address: 'Hyderabad, Telangana, India',
  locationAvailable: true,
};

// ---- Reverse geocoding boundary --------------------------------------------
// TODO(backend): Replace the inside of this function with a real
// reverse-geocoding call (Google Geocoding API, Mapbox, or a backend
// endpoint that wraps one). The signature stays the same — coordinates in,
// address out — so the UI never has to change, only this implementation.
function resolveAddressFromCoordinates(coordinates: VictimCoordinates): string {
  // MOCK: this stands in for a real reverse-geocoding service response.
  return MOCK_EMERGENCY_REQUEST.address ?? `${coordinates.latitude}, ${coordinates.longitude}`;
}

const PRIORITY_STYLES: Record<Priority, { fg: string; bg: string }> = {
  CRITICAL: { fg: '#E5484D', bg: '#FDEBEC' },
  HIGH: { fg: '#D97706', bg: '#FEF3E2' },
  MEDIUM: { fg: '#2563EB', bg: '#EAF1FF' },
  LOW: { fg: '#12A88A', bg: '#E7F7F3' },
};

const COLORS = {
  navy: '#17233C',
  teal: '#12A88A',
  background: '#F6F8F8',
  white: '#FFFFFF',
  textSecondary: '#6B7280',
  border: '#E5E8EC',
  badgeBg: '#E7F7F3',
  critical: '#E5484D',
  criticalBg: '#FDEBEC',
};

const COORDINATE_DELTA = 0.01;

// ---- Navigation boundary ---------------------------------------------------
// Opens Google Maps directly (turn-by-turn navigation to the given
// coordinates) instead of relying on a generic `geo:` intent, which is what
// was causing Android's "Open with" chooser (Google Maps, Rapido, Uber, etc.)
// to appear.
//
// IMPORTANT: this takes latitude/longitude as plain arguments on purpose.
// Today it's called with the mock coordinates below, but once BLE/backend
// integration lands, the exact same function can be called with the real
// victim coordinates (e.g. `navigateToCoordinates(victim.lat, victim.lng)`)
// with no changes needed here.
function navigateToCoordinates(latitude: number, longitude: number, label?: string): void {
  const destination = `${latitude},${longitude}`;

  // Universal/app-link URL. On Android, Google Maps is registered to handle
  // this link directly (no chooser) when installed; it's also the safe web
  // fallback on any platform when the Google Maps app isn't available.
  const googleMapsWebUrl = `https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=driving`;

  // Android: Google Maps' own turn-by-turn navigation URI scheme. Only the
  // Google Maps app registers `google.navigation:`, so opening it never
  // triggers a generic app chooser the way `geo:` does.
  const androidGoogleMapsUrl = `google.navigation:q=${destination}`;

  // iOS: Google Maps' custom URL scheme for directions.
  const iosGoogleMapsUrl = `comgooglemaps://?daddr=${destination}&directionsmode=driving${
    label ? `&q=${encodeURIComponent(label)}` : ''
  }`;

  const primaryUrl =
    Platform.select({
      android: androidGoogleMapsUrl,
      ios: iosGoogleMapsUrl,
      default: googleMapsWebUrl,
    }) ?? googleMapsWebUrl;

  Linking.openURL(primaryUrl).catch(() => {
    // Google Maps app isn't installed (or can't handle this scheme yet) —
    // fall back to the Google Maps website instead of crashing or letting
    // the OS fall back to a generic chooser.
    Linking.openURL(googleMapsWebUrl).catch(() => {
      Alert.alert(
        'Unable to open Google Maps',
        'Google Maps could not be opened. Please check your internet connection or that Google Maps is installed.',
      );
    });
  });
}

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);

  // Later this becomes real data (props, context, or a fetch/subscription).
  // Keeping it in state now means swapping the source later is a one-line change.
  const [emergencyRequest] = useState<EmergencyRequest>(MOCK_EMERGENCY_REQUEST);

  const address =
    emergencyRequest.address ?? resolveAddressFromCoordinates(emergencyRequest.coordinates);

  const initialRegion: Region = {
    latitude: emergencyRequest.coordinates.latitude,
    longitude: emergencyRequest.coordinates.longitude,
    latitudeDelta: COORDINATE_DELTA,
    longitudeDelta: COORDINATE_DELTA,
  };

  const handleViewLocation = useCallback(() => {
    mapRef.current?.animateToRegion(
      {
        latitude: emergencyRequest.coordinates.latitude,
        longitude: emergencyRequest.coordinates.longitude,
        latitudeDelta: COORDINATE_DELTA,
        longitudeDelta: COORDINATE_DELTA,
      },
      500,
    );
  }, [emergencyRequest]);

  const handleNavigate = useCallback(() => {
    // Uses the victim's actual coordinates — this will keep working unchanged
    // once `emergencyRequest` is populated from real backend/BLE data. All
    // the Google-Maps-specific logic lives in `navigateToCoordinates`, which
    // takes lat/lng as plain arguments so the real coordinates can be passed
    // straight through once BLE/backend is wired up.
    const { latitude, longitude } = emergencyRequest.coordinates;
    navigateToCoordinates(latitude, longitude, address);
  }, [emergencyRequest, address]);

  const priorityStyle = PRIORITY_STYLES[emergencyRequest.priority];

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton={false}
      >
        <Marker
          coordinate={emergencyRequest.coordinates}
          anchor={{ x: 0.5, y: 0.5 }}
          title="Emergency Location"
          description={address}
        >
          <View style={styles.markerOuter}>
            <View style={styles.markerInner}>
              <Ionicons name="warning" size={16} color={COLORS.white} />
            </View>
          </View>
        </Marker>
      </MapView>

      <SafeAreaView style={styles.headerSafeArea} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Emergency Map</Text>
        </View>
      </SafeAreaView>

      <View style={[styles.card, { paddingBottom: 16 + insets.bottom }]}>
        <View style={styles.locationBlock}>
          <View style={styles.locationTitleRow}>
            <Text style={styles.emoji}>🚨</Text>
            <Text style={styles.locationTitle}>Emergency Location</Text>
          </View>
          <Text style={styles.addressText}>{address}</Text>
          <Text style={styles.coordinatesLabel}>Coordinates</Text>
          <Text style={styles.coordinatesText}>
            {emergencyRequest.coordinates.latitude.toFixed(6)},{' '}
            {emergencyRequest.coordinates.longitude.toFixed(6)}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoGrid}>
          <InfoRow label="Request ID" value={emergencyRequest.requestId} />
          <InfoRow
            label="Priority"
            value={emergencyRequest.priority}
            badgeFg={priorityStyle.fg}
            badgeBg={priorityStyle.bg}
          />
          <InfoRow label="Situation" value={emergencyRequest.situation} />
          <InfoRow
            label="Location"
            value={emergencyRequest.locationAvailable ? 'Available' : 'Unavailable'}
            badgeFg={emergencyRequest.locationAvailable ? COLORS.teal : COLORS.critical}
            badgeBg={emergencyRequest.locationAvailable ? COLORS.badgeBg : COLORS.criticalBg}
          />
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleViewLocation}
            activeOpacity={0.85}
          >
            <Ionicons name="locate-outline" size={18} color={COLORS.navy} />
            <Text style={styles.secondaryButtonText}>View Location</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleNavigate}
            activeOpacity={0.85}
          >
            <Ionicons name="navigate-outline" size={18} color={COLORS.white} />
            <Text style={styles.primaryButtonText}>Navigate</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function InfoRow({
  label,
  value,
  badgeFg,
  badgeBg,
}: {
  label: string;
  value: string;
  badgeFg?: string;
  badgeBg?: string;
}) {
  const isBadge = !!badgeFg && !!badgeBg;
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      {isBadge ? (
        <View style={[styles.badge, { backgroundColor: badgeBg }]}>
          <Text style={[styles.badgeText, { color: badgeFg }]}>{value}</Text>
        </View>
      ) : (
        <Text style={styles.infoValue}>{value}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  map: {
    flex: 1,
  },
  headerSafeArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.navy,
    backgroundColor: COLORS.white,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  markerOuter: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(229, 72, 77, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerInner: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.critical,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  card: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 10,
  },
  locationBlock: {
    marginBottom: 16,
  },
  locationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  emoji: {
    fontSize: 18,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.navy,
  },
  addressText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.navy,
    marginBottom: 10,
  },
  coordinatesLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  coordinatesText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    letterSpacing: 0.2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: 16,
  },
  infoGrid: {
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.navy,
    fontWeight: '700',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.badgeBg,
    borderRadius: 28,
    paddingVertical: 14,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.navy,
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.teal,
    borderRadius: 28,
    paddingVertical: 14,
    shadowColor: COLORS.teal,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
});