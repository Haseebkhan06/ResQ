import type { ConnectionInfo, LocationInfo, RescueRequest, RescuerProfile } from '../types';

const ago = (m: number) => new Date(Date.now() - m * 60000).toISOString();

export const MOCK_REQUESTS: RescueRequest[] = [
  { id: 'REQ-1042', priority: 'critical', category: 'trapped', status: 'pending', source: 'BLE',
    location: 'Sector 4, Banjara Hills', distanceKm: 0.8, receivedAt: ago(3), people: 3,
    description: 'Family trapped on 2nd floor after partial wall collapse. One person has a leg injury.',
    contact: 'Anonymous (BLE ID 7F3A)', coords: { lat: 17.4126, lng: 78.4482 } },
  { id: 'REQ-1041', priority: 'critical', category: 'medical', status: 'assigned', source: 'BLE',
    location: 'Road No. 12, Jubilee Hills', distanceKm: 1.6, receivedAt: ago(9), people: 1,
    description: 'Elderly patient with chest pain, no transport available. Needs urgent medical support.',
    contact: 'Anonymous (BLE ID 2C91)', coords: { lat: 17.4318, lng: 78.4071 } },
  { id: 'REQ-1039', priority: 'high', category: 'flood', status: 'pending', source: 'Mesh',
    location: 'Musi River Bank, Chaderghat', distanceKm: 3.2, receivedAt: ago(18), people: 6,
    description: 'Water level rising around low-lying houses. Group needs boat evacuation.',
    contact: 'Relayed via mesh node M-14', coords: { lat: 17.3753, lng: 78.5003 } },
  { id: 'REQ-1037', priority: 'high', category: 'fire', status: 'en_route', source: 'BLE',
    location: 'Warehouse Lane, Secunderabad', distanceKm: 4.1, receivedAt: ago(26), people: 2,
    description: 'Fire spreading in storage unit. Two workers reported near the exit.',
    contact: 'Anonymous (BLE ID A802)', coords: { lat: 17.4399, lng: 78.4983 } },
  { id: 'REQ-1033', priority: 'medium', category: 'food_water', status: 'pending', source: 'Mesh',
    location: 'Relief Camp B, Ameerpet', distanceKm: 2.4, receivedAt: ago(47), people: 40,
    description: 'Camp running low on drinking water and baby food. Supplies needed within hours.',
    contact: 'Camp coordinator', coords: { lat: 17.4375, lng: 78.4482 } },
  { id: 'REQ-1030', priority: 'medium', category: 'missing', status: 'pending', source: 'BLE',
    location: 'Near Public Garden, Nampally', distanceKm: 5.0, receivedAt: ago(75), people: 1,
    description: 'Child separated from family during evacuation. Wearing a blue jacket.',
    contact: 'Anonymous (BLE ID D5E0)', coords: { lat: 17.3984, lng: 78.4676 } },
  { id: 'REQ-1026', priority: 'low', category: 'shelter', status: 'assigned', source: 'Mesh',
    location: 'Tolichowki Main Road', distanceKm: 6.3, receivedAt: ago(130), people: 5,
    description: 'Family displaced, looking for a nearby shelter with space for children.',
    contact: 'Relayed via mesh node M-09', coords: { lat: 17.3992, lng: 78.4146 } },
  { id: 'REQ-1018', priority: 'high', category: 'medical', status: 'resolved', source: 'BLE',
    location: 'Mehdipatnam Bus Stop', distanceKm: 4.7, receivedAt: ago(210), people: 1,
    description: 'Minor injuries treated on site by volunteer medic.',
    contact: 'Anonymous (BLE ID 91B4)', coords: { lat: 17.3957, lng: 78.4400 } },
];

export const MOCK_RESCUER: RescuerProfile = { name: 'Rescuer', team: 'Team Alpha · Unit 7', available: true };
export const MOCK_CONNECTION: ConnectionInfo = { mode: 'BLE', connected: true, nearbyDevices: 5, offline: true, lastSync: ago(2) };
export const MOCK_LOCATION: LocationInfo = { label: 'Ameerpet, Hyderabad', accuracy: '±12 m', updatedAt: ago(4) };
