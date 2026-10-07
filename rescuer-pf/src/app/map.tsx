import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

import { MapPacksSheet } from '@/components/map-packs-sheet';
import { OfflineMap, type OfflineMapRef } from '@/components/offline-map';
import { pointInBbox, selectPacks, type Bbox } from '@/lib/offline/catalog';
import { buildOfflineStyle } from '@/lib/offline/mapStyle';
import { useOfflinePacks } from '@/lib/offline/offlineMaps';

/**
 * ───────────────────────────────────────────────────────────────────────────
 * RESQ — Rescuer Map Screen (offline)
 * ───────────────────────────────────────────────────────────────────────────
 * FUTURE DATA FLOW:
 *
 *   VICTIM → GPS → Latitude/Longitude → Emergency Request → BLE / Backend
 *     → RESCUER → Map (downloaded offline packs) → Human-readable address
 *
 * The lat/lng coordinates are always the SOURCE OF TRUTH. The address shown
 * on this screen is only a human-readable representation of those
 * coordinates (it needs internet; offline the coordinates are shown).
 *
 * The map itself is drawn from map packs the rescuer downloads in advance
 * (see MapPacksSheet). No internet is needed once a pack is installed.
 *
 * Everything under "MOCK DATA" is shaped exactly like the real payload that
 * will eventually arrive from BLE/backend, so swapping it out later should
 * only mean changing where `emergencyRequest` comes from.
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
  address: null, // resolved from the coordinates (see resolveAddressFromCoordinates)
  locationAvailable: true,
};

// ---- Reverse geocoding boundary --------------------------------------------
// Coordinates stay the source of truth. This asks the device's geocoder for a
// readable address (it needs internet). Offline it returns null and the screen
// simply shows the coordinates. Swap the inside for a backend call later.
async function resolveAddressFromCoordinates(c: VictimCoordinates): Promise<string | null> {
  try {
    const [a] = await Location.reverseGeocodeAsync(c);
    if (!a) return null;
    const parts = [a.name, a.street, a.district, a.city, a.region, a.country].filter(Boolean) as string[];
    return Array.from(new Set(parts)).join(', ') || null;
  } catch {
    return null;
  }
}

// ---- Tracking helpers (work fully offline) ---------------------------------
const toRad = (d: number) => (d * Math.PI) / 180;

function distanceMeters(a: VictimCoordinates, b: VictimCoordinates): number {
  const R = 6371000;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function formatDistance(m: number): string {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
}

// Direction from the rescuer to the victim (N, NE, E, ...).
function bearingLabel(from: VictimCoordinates, to: VictimCoordinates): string {
  const y = Math.sin(toRad(to.longitude - from.longitude)) * Math.cos(toRad(to.latitude));
  const x =
    Math.cos(toRad(from.latitude)) * Math.sin(toRad(to.latitude)) -
    Math.sin(toRad(from.latitude)) * Math.cos(toRad(to.latitude)) * Math.cos(toRad(to.longitude - from.longitude));
  const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8];
}

// Rough straight-line estimate at ~30 km/h. This is not road routing.
function formatEta(m: number): string {
  const min = Math.max(1, Math.round(m / 500));
  return `~${min} min`;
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
  rescuer: '#2563EB',
};

// ---- Map helpers -------------------------------------------------------------
// MapLibre uses [longitude, latitude] order (the opposite of react-native-maps).
// The map runs in a WebView (MapLibre GL JS) so this screen works in Expo Go.
const lngLat = (c: VictimCoordinates): [number, number] => [c.longitude, c.latitude];

const EMPTY: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] };

const pointCollection = (c: VictimCoordinates | null): GeoJSON.FeatureCollection =>
  c
    ? {
        type: 'FeatureCollection',
        features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: lngLat(c) } }],
      }
    : EMPTY;

const lineCollection = (a: VictimCoordinates | null, b: VictimCoordinates): GeoJSON.FeatureCollection =>
  a
    ? {
        type: 'FeatureCollection',
        features: [
          { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [lngLat(a), lngLat(b)] } },
        ],
      }
    : EMPTY;

// The area we need map tiles for: both people plus a margin.
function areaOfInterest(victim: VictimCoordinates, rescuer: VictimCoordinates | null): Bbox {
  const pts = rescuer ? [victim, rescuer] : [victim];
  const lons = pts.map((p) => p.longitude);
  const lats = pts.map((p) => p.latitude);
  const pad = 0.02;
  return [Math.min(...lons) - pad, Math.min(...lats) - pad, Math.max(...lons) + pad, Math.max(...lats) + pad];
}

const DEFAULT_ZOOM = 15;

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<OfflineMapRef>(null);

  // Later this becomes real data (props, context, or a fetch/subscription).
  // Keeping it in state now means swapping the source later is a one-line change.
  const [emergencyRequest, setEmergencyRequest] = useState<EmergencyRequest>(MOCK_EMERGENCY_REQUEST);

  const victim = emergencyRequest.coordinates;
  const [address, setAddress] = useState<string | null>(emergencyRequest.address);
  const [rescuer, setRescuer] = useState<VictimCoordinates | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [tracking, setTracking] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(Date.now());
  const [, setTick] = useState(0);
  const [packsOpen, setPacksOpen] = useState(false);

  // ---- Offline map packs -------------------------------------------------
  const { installed, ready } = useOfflinePacks();

  const selectedPacks = useMemo(
    () => selectPacks(Object.keys(installed), areaOfInterest(victim, rescuer)),
    [installed, victim, rescuer],
  );
  const victimCovered = selectedPacks.some((p) => pointInBbox(p.bbox, victim.longitude, victim.latitude));

  // Rebuild the style only when the set of packs changes, not every time the
  // rescuer moves (changing the style reloads the whole map).
  const styleKey = selectedPacks.map((p) => `${p.id}@${installed[p.id]?.version}`).join('|');
  const mapStyle = useMemo(
    () =>
      buildOfflineStyle(
        selectedPacks.map((p) => ({ id: p.id, version: installed[p.id]?.version ?? '0', maxZoom: p.maxZoom })),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [styleKey],
  );

  // Map overlay data. Memoised so the WebView only gets updates when a position changes.
  const routeData = useMemo(() => lineCollection(rescuer, victim), [rescuer, victim]);
  const rescuerData = useMemo(() => pointCollection(rescuer), [rescuer]);
  const victimData = useMemo(() => pointCollection(victim), [victim]);

  // Call this whenever a new location packet for the victim arrives (BLE / backend).
  const onVictimLocationUpdate = useCallback((c: VictimCoordinates) => {
    setEmergencyRequest((r) => ({ ...r, coordinates: c }));
    setLastUpdate(Date.now());
  }, []);

  // Coordinates -> readable address (re-runs when the victim moves).
  useEffect(() => {
    let active = true;
    resolveAddressFromCoordinates(victim).then((a) => active && setAddress(a));
    return () => {
      active = false;
    };
  }, [victim.latitude, victim.longitude]);

  // Rescuer's own live position.
  useEffect(() => {
    let sub: Location.LocationSubscription | undefined;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionDenied(true);
        return;
      }
      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 10 },
        (p) => setRescuer({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
      );
    })();
    return () => sub?.remove();
  }, []);

  // Refresh the "last updated" text.
  useEffect(() => {
    const i = setInterval(() => setTick((n) => n + 1), 15000);
    return () => clearInterval(i);
  }, []);

  // Show rescuer + victim together.
  const fitRoute = useCallback(() => {
    const camera = mapRef.current;
    if (!camera) return;

    // No rescuer fix yet, or both are at (almost) the same spot: just centre on the victim.
    if (!rescuer || distanceMeters(rescuer, victim) < 30) {
      camera.easeTo({ center: lngLat(victim), zoom: DEFAULT_ZOOM, duration: 500 });
      return;
    }
    camera.fitBounds(
      [
        Math.min(rescuer.longitude, victim.longitude),
        Math.min(rescuer.latitude, victim.latitude),
        Math.max(rescuer.longitude, victim.longitude),
        Math.max(rescuer.latitude, victim.latitude),
      ],
      { padding: { top: 120, right: 60, bottom: 60, left: 60 }, duration: 500 },
    );
  }, [rescuer, victim]);

  useEffect(() => {
    if (tracking) fitRoute();
  }, [tracking, fitRoute]);

  const distance = rescuer ? distanceMeters(rescuer, victim) : null;
  const secondsAgo = Math.round((Date.now() - lastUpdate) / 1000);
  const updatedText = secondsAgo < 30 ? 'Just now' : `${Math.round(secondsAgo / 60) || 1} min ago`;

  const handleViewLocation = useCallback(() => {
    setTracking(false);
    mapRef.current?.easeTo({ center: lngLat(victim), zoom: DEFAULT_ZOOM, duration: 500 });
  }, [victim]);

  const priorityStyle = PRIORITY_STYLES[emergencyRequest.priority];

  return (
    <View style={styles.container}>
      <OfflineMap
        ref={mapRef}
        style={styles.map}
        mapStyle={mapStyle}
        initialCenter={lngLat(victim)}
        initialZoom={14}
        maxZoom={18}
        route={routeData}
        rescuer={rescuerData}
        victim={victimData}
        // Stop auto-following as soon as the rescuer drags or pinches the map.
        onUserInteraction={() => setTracking(false)}
      />

      <SafeAreaView style={styles.headerSafeArea} edges={['top']} pointerEvents="box-none">
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Emergency Map</Text>

          <TouchableOpacity
            style={styles.mapsChip}
            onPress={() => setPacksOpen(true)}
            activeOpacity={0.85}
            accessibilityLabel="Manage offline maps"
          >
            <Ionicons name="cloud-download-outline" size={16} color={COLORS.navy} />
            <Text style={styles.mapsChipText}>Offline maps</Text>
          </TouchableOpacity>

          {__DEV__ && (
            <TouchableOpacity
              style={styles.devChip}
              onPress={() =>
                onVictimLocationUpdate({
                  latitude: victim.latitude + 0.0006,
                  longitude: victim.longitude + 0.0006,
                })
              }
            >
              <Text style={styles.devChipText}>Simulate victim moving</Text>
            </TouchableOpacity>
          )}
        </View>

        {ready && !victimCovered && (
          <TouchableOpacity style={styles.banner} onPress={() => setPacksOpen(true)} activeOpacity={0.9}>
            <Ionicons name="warning-outline" size={20} color={COLORS.critical} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>No offline map for this area</Text>
              <Text style={styles.bannerText}>
                You can still follow the line, distance and direction. Tap to download a map pack.
              </Text>
            </View>
          </TouchableOpacity>
        )}
      </SafeAreaView>

      <View style={[styles.card, { paddingBottom: 16 + insets.bottom }]}>
        <View style={styles.locationBlock}>
          <View style={styles.locationTitleRow}>
            <Text style={styles.emoji}>🚨</Text>
            <Text style={styles.locationTitle}>Emergency Location</Text>
          </View>
          <Text style={styles.addressText}>{address ?? 'Address unavailable offline'}</Text>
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
            label="Distance"
            value={
              distance == null || !rescuer
                ? permissionDenied
                  ? 'Enable location access'
                  : 'Locating you...'
                : `${formatDistance(distance)} ${bearingLabel(rescuer, victim)} · ${formatEta(distance)}`
            }
          />
          <InfoRow label="Last updated" value={updatedText} />
          <InfoRow
            label="Location"
            value={emergencyRequest.locationAvailable ? 'Available' : 'Unavailable'}
            badgeFg={emergencyRequest.locationAvailable ? COLORS.teal : COLORS.critical}
            badgeBg={emergencyRequest.locationAvailable ? COLORS.badgeBg : COLORS.criticalBg}
          />
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.secondaryButton} onPress={handleViewLocation} activeOpacity={0.85}>
            <Ionicons name="locate-outline" size={18} color={COLORS.navy} />
            <Text style={styles.secondaryButtonText}>Locate</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryButton, tracking && styles.trackActive]}
            onPress={() => setTracking((v) => !v)}
            activeOpacity={0.85}
          >
            <Ionicons name={tracking ? 'radio-button-on' : 'git-compare-outline'} size={18} color={COLORS.navy} />
            <Text style={styles.secondaryButtonText}>{tracking ? 'Tracking' : 'Track'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <MapPacksSheet visible={packsOpen} onClose={() => setPacksOpen(false)} />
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
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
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
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  mapsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  mapsChipText: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  devChip: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  devChipText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.criticalBg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  bannerTitle: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  bannerText: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 2, lineHeight: 17 },
  trackActive: {
    borderWidth: 2,
    borderColor: COLORS.teal,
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
});