/**
 * ACTIVE REQUEST DATA LAYER
 * -------------------------
 * This is the single source of truth the Map screen reads from.
 *
 * Data flow (current -> future):
 *   Victim GPS -> Request -> Backend/BLE -> Rescuer -> Map -> reverse geocode -> address
 *
 * Latitude/longitude are the ONLY source of truth for location. There is
 * intentionally no `address` field here — the human-readable address is
 * derived from lat/lng at display time via reverseGeocode() (see
 * src/utils/geocoding.ts), not stored alongside the coordinates. This
 * avoids the two ever going out of sync.
 *
 * Right now getActiveRequest() returns hardcoded mock data.
 * Later, replace ONLY the body of getActiveRequest() with a real fetch
 * from your backend/BLE layer — the shape (ActiveRequest) and everything
 * that consumes it (map.tsx) should not need to change.
 */

export type Priority = 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';

export interface ActiveRequest {
  requestId: string;
  latitude: number;
  longitude: number;
  priority: Priority;
  situation: string;
}

/**
 * MOCK DATA — replace the object below with a real backend/BLE response
 * once that layer exists. Keep the same ActiveRequest shape.
 */
const MOCK_ACTIVE_REQUEST: ActiveRequest = {
  requestId: 'RESQ-001',
  latitude: 17.385044,
  longitude: 78.486671,
  priority: 'CRITICAL',
  situation: 'Medical Help',
};

/**
 * Returns the currently active emergency request for the rescuer to view.
 *
 * TODO (future): replace this implementation with a real call, e.g.:
 *   export async function getActiveRequest(): Promise<ActiveRequest> {
 *     const raw = await fetchFromBackendOrBLE();
 *     return {
 *       requestId: raw.id,
 *       latitude: raw.lat,
 *       longitude: raw.lng,
 *       priority: raw.priority,
 *       situation: raw.situation,
 *     };
 *   }
 */
export function getActiveRequest(): ActiveRequest {
  return MOCK_ACTIVE_REQUEST;
}