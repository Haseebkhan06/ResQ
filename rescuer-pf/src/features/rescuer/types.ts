export type PriorityLevel = 'critical' | 'high' | 'medium' | 'low';
export type RequestStatus = 'pending' | 'assigned' | 'en_route' | 'resolved';
export type RequestCategory =
  | 'medical' | 'trapped' | 'fire' | 'flood' | 'food_water' | 'shelter' | 'missing';
export type RequestSource = 'BLE' | 'Mesh';
export type RequestFilter = 'all' | 'critical' | 'high' | 'medium' | 'resolved';

// Every data source (SQLite row, API response, BLE packet) should be mapped to this shape.
export interface RescueRequest {
  id: string;
  priority: PriorityLevel;
  category: RequestCategory;
  status: RequestStatus;
  source: RequestSource;
  location: string; // approximate, human-readable
  distanceKm: number;
  receivedAt: string; // ISO timestamp
  people: number;
  description: string;
  contact: string;
  coords: { lat: number; lng: number };
}

export interface RescuerProfile { name: string; team: string; available: boolean }
export interface ConnectionInfo {
  mode: 'BLE' | 'Mesh'; connected: boolean; nearbyDevices: number; offline: boolean; lastSync: string;
}
export interface LocationInfo { label: string; accuracy: string; updatedAt: string }
