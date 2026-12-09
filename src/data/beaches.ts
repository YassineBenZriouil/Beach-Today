import type { Beach } from '@/types/beach';
import { rankBeaches } from '@/services/searchText';

export const beaches: Beach[] = [
  // Morocco
  { id: 'rabat', name: 'Rabat Beach', city: 'Rabat', country: 'Morocco', latitude: 34.014, longitude: -6.832, timezone: 'Africa/Casablanca', orientation: 300 },
  { id: 'taghazout', name: 'Taghazout', city: 'Taghazout', country: 'Morocco', latitude: 30.547, longitude: -9.714, timezone: 'Africa/Casablanca', orientation: 270 },
  { id: 'essaouira', name: 'Essaouira Beach', city: 'Essaouira', country: 'Morocco', latitude: 31.508, longitude: -9.770, timezone: 'Africa/Casablanca', orientation: 270 },
  { id: 'agadir', name: 'Agadir Beach', city: 'Agadir', country: 'Morocco', latitude: 30.421, longitude: -9.598, timezone: 'Africa/Casablanca', orientation: 270 },
  { id: 'eljadida', name: 'El Jadida Beach', city: 'El Jadida', country: 'Morocco', latitude: 33.234, longitude: -8.511, timezone: 'Africa/Casablanca', orientation: 315 },

  // Portugal
  { id: 'nazare', name: 'Nazaré', city: 'Nazaré', country: 'Portugal', latitude: 39.606, longitude: -9.072, timezone: 'Europe/Lisbon', orientation: 270 },
  { id: 'carcavelos', name: 'Carcavelos Beach', city: 'Cascais', country: 'Portugal', latitude: 38.678, longitude: -9.336, timezone: 'Europe/Lisbon', orientation: 200 },
  { id: 'supertubos', name: 'Supertubos', city: 'Peniche', country: 'Portugal', latitude: 39.345, longitude: -9.364, timezone: 'Europe/Lisbon', orientation: 230 },
  { id: 'sagres', name: 'Sagres', city: 'Sagres', country: 'Portugal', latitude: 37.012, longitude: -8.995, timezone: 'Europe/Lisbon', orientation: 200 },
  { id: 'portimao', name: 'Praia da Rocha', city: 'Portimão', country: 'Portugal', latitude: 37.119, longitude: -8.537, timezone: 'Europe/Lisbon', orientation: 200 },

  // Spain
  { id: 'sitges', name: 'Sitges Beach', city: 'Sitges', country: 'Spain', latitude: 41.237, longitude: 1.806, timezone: 'Europe/Madrid', orientation: 180 },
  { id: 'sansebastian', name: 'La Concha', city: 'San Sebastián', country: 'Spain', latitude: 43.318, longitude: -2.0, timezone: 'Europe/Madrid', orientation: 350 },
  { id: 'tarifa', name: 'Los Lances', city: 'Tarifa', country: 'Spain', latitude: 36.015, longitude: -5.605, timezone: 'Europe/Madrid', orientation: 200 },
  { id: 'barceloneta', name: 'Barceloneta', city: 'Barcelona', country: 'Spain', latitude: 41.378, longitude: 2.193, timezone: 'Europe/Madrid', orientation: 135 },
  { id: 'mundaka', name: 'Mundaka', city: 'Mundaka', country: 'Spain', latitude: 43.407, longitude: -2.698, timezone: 'Europe/Madrid', orientation: 320 },

  // France
  { id: 'biarritz', name: 'Grande Plage', city: 'Biarritz', country: 'France', latitude: 43.483, longitude: -1.559, timezone: 'Europe/Paris', orientation: 270 },
  { id: 'hossegor', name: 'Hossegor', city: 'Soorts-Hossegor', country: 'France', latitude: 43.662, longitude: -1.444, timezone: 'Europe/Paris', orientation: 270 },
  { id: 'nice', name: 'Promenade des Anglais', city: 'Nice', country: 'France', latitude: 43.696, longitude: 7.272, timezone: 'Europe/Paris', orientation: 180 },
  { id: 'lacanau', name: 'Lacanau-Océan', city: 'Lacanau', country: 'France', latitude: 44.996, longitude: -1.202, timezone: 'Europe/Paris', orientation: 270 },
  { id: 'cagnes', name: 'Cros de Cagnes', city: 'Cagnes-sur-Mer', country: 'France', latitude: 43.655, longitude: 7.165, timezone: 'Europe/Paris', orientation: 180 },

  // United States
  { id: 'malibu', name: 'Malibu Surfrider', city: 'Malibu', country: 'United States', latitude: 34.038, longitude: -118.680, timezone: 'America/Los_Angeles', orientation: 220 },
  { id: 'huntington', name: 'Huntington Beach', city: 'Huntington Beach', country: 'United States', latitude: 33.660, longitude: -118.003, timezone: 'America/Los_Angeles', orientation: 220 },
  { id: 'mavericks', name: 'Mavericks', city: 'Half Moon Bay', country: 'United States', latitude: 37.495, longitude: -122.499, timezone: 'America/Los_Angeles', orientation: 270 },
  { id: 'southbeach', name: 'South Beach', city: 'Miami', country: 'United States', latitude: 25.768, longitude: -80.131, timezone: 'America/New_York', orientation: 90 },
  { id: 'waikiki', name: 'Waikiki Beach', city: 'Honolulu', country: 'United States', latitude: 21.277, longitude: -157.829, timezone: 'Pacific/Honolulu', orientation: 200 },
  { id: 'santacruz', name: 'Steamer Lane', city: 'Santa Cruz', country: 'United States', latitude: 36.951, longitude: -122.024, timezone: 'America/Los_Angeles', orientation: 220 },
  { id: 'coronado', name: 'Coronado Beach', city: 'San Diego', country: 'United States', latitude: 32.682, longitude: -117.181, timezone: 'America/Los_Angeles', orientation: 240 },

  // Australia
  { id: 'bondi', name: 'Bondi Beach', city: 'Sydney', country: 'Australia', latitude: -33.891, longitude: 151.279, timezone: 'Australia/Sydney', orientation: 90 },
  { id: 'bellsbeach', name: 'Bells Beach', city: 'Torquay', country: 'Australia', latitude: -38.370, longitude: 144.282, timezone: 'Australia/Melbourne', orientation: 160 },
  { id: 'snapper', name: 'Snapper Rocks', city: 'Coolangatta', country: 'Australia', latitude: -28.163, longitude: 153.550, timezone: 'Australia/Brisbane', orientation: 90 },
  { id: 'manly', name: 'Manly Beach', city: 'Sydney', country: 'Australia', latitude: -33.798, longitude: 151.288, timezone: 'Australia/Sydney', orientation: 90 },
  { id: 'margaret-river', name: 'Mainbreak Margaret River', city: 'Margaret River', country: 'Australia', latitude: -33.975, longitude: 114.985, timezone: 'Australia/Perth', orientation: 270 },

  // Brazil
  { id: 'copacabana', name: 'Copacabana', city: 'Rio de Janeiro', country: 'Brazil', latitude: -22.971, longitude: -43.179, timezone: 'America/Sao_Paulo', orientation: 180 },
  { id: 'ipanema', name: 'Ipanema', city: 'Rio de Janeiro', country: 'Brazil', latitude: -22.984, longitude: -43.200, timezone: 'America/Sao_Paulo', orientation: 180 },
  { id: 'floripa', name: 'Praia Mole', city: 'Florianópolis', country: 'Brazil', latitude: -27.596, longitude: -48.438, timezone: 'America/Sao_Paulo', orientation: 90 },
  { id: 'itacare', name: 'Praia da Tiririca', city: 'Itacaré', country: 'Brazil', latitude: -14.275, longitude: -38.999, timezone: 'America/Bahia', orientation: 90 },
  { id: 'saquarema', name: 'Saquarema', city: 'Saquarema', country: 'Brazil', latitude: -22.934, longitude: -42.484, timezone: 'America/Sao_Paulo', orientation: 170 },

  // South Africa
  { id: 'durban', name: 'North Beach', city: 'Durban', country: 'South Africa', latitude: -29.852, longitude: 31.040, timezone: 'Africa/Johannesburg', orientation: 90 },
  { id: 'jeffreysbay', name: 'Jeffreys Bay', city: 'Jeffreys Bay', country: 'South Africa', latitude: -34.051, longitude: 24.929, timezone: 'Africa/Johannesburg', orientation: 135 },
  { id: 'campsbay', name: 'Camps Bay', city: 'Cape Town', country: 'South Africa', latitude: -33.953, longitude: 18.380, timezone: 'Africa/Johannesburg', orientation: 270 },
  { id: 'muizenberg', name: 'Muizenberg', city: 'Cape Town', country: 'South Africa', latitude: -34.107, longitude: 18.471, timezone: 'Africa/Johannesburg', orientation: 180 },

  // Japan
  { id: 'shonan', name: 'Shonan Beach', city: 'Kamakura', country: 'Japan', latitude: 35.312, longitude: 139.544, timezone: 'Asia/Tokyo', orientation: 180 },
  { id: 'chiba', name: 'Ichinomiya', city: 'Chiba', country: 'Japan', latitude: 35.375, longitude: 140.398, timezone: 'Asia/Tokyo', orientation: 90 },
  { id: 'miyazaki', name: 'Aoshima Beach', city: 'Miyazaki', country: 'Japan', latitude: 31.805, longitude: 131.474, timezone: 'Asia/Tokyo', orientation: 90 },
  { id: 'okinawa', name: 'Sunabe Beach', city: 'Chatan', country: 'Japan', latitude: 26.341, longitude: 127.740, timezone: 'Asia/Tokyo', orientation: 270 },

  // Indonesia
  { id: 'uluwatu', name: 'Uluwatu', city: 'Bali', country: 'Indonesia', latitude: -8.829, longitude: 115.087, timezone: 'Asia/Makassar', orientation: 270 },
  { id: 'kuta', name: 'Kuta Beach', city: 'Bali', country: 'Indonesia', latitude: -8.718, longitude: 115.169, timezone: 'Asia/Makassar', orientation: 270 },
  { id: 'canggu', name: 'Canggu Beach', city: 'Bali', country: 'Indonesia', latitude: -8.660, longitude: 115.139, timezone: 'Asia/Makassar', orientation: 270 },
  { id: 'lakeypeak', name: 'Lakey Peak', city: 'Sumbawa', country: 'Indonesia', latitude: -8.797, longitude: 118.366, timezone: 'Asia/Makassar', orientation: 200 },

  // Mexico
  { id: 'puerto', name: 'Playa Zicatela', city: 'Puerto Escondido', country: 'Mexico', latitude: 15.855, longitude: -97.062, timezone: 'America/Mexico_City', orientation: 220 },
  { id: 'sayulita', name: 'Sayulita', city: 'Sayulita', country: 'Mexico', latitude: 20.857, longitude: -105.441, timezone: 'America/Mexico_City', orientation: 270 },
  { id: 'tulum', name: 'Tulum Beach', city: 'Tulum', country: 'Mexico', latitude: 20.205, longitude: -87.433, timezone: 'America/Cancun', orientation: 90 },
  { id: 'ensenada', name: 'Playa Hermosa', city: 'Ensenada', country: 'Mexico', latitude: 31.835, longitude: -116.617, timezone: 'America/Tijuana', orientation: 270 },

  // Greece
  { id: 'mykonos', name: 'Super Paradise', city: 'Mykonos', country: 'Greece', latitude: 37.413, longitude: 25.372, timezone: 'Europe/Athens', orientation: 180 },
  { id: 'santorini', name: 'Perissa Beach', city: 'Santorini', country: 'Greece', latitude: 36.355, longitude: 25.477, timezone: 'Europe/Athens', orientation: 120 },
  { id: 'navagio', name: 'Navagio Beach', city: 'Zakynthos', country: 'Greece', latitude: 37.859, longitude: 20.625, timezone: 'Europe/Athens', orientation: 260 },
  { id: 'naxos', name: 'Agios Prokopios', city: 'Naxos', country: 'Greece', latitude: 37.072, longitude: 25.351, timezone: 'Europe/Athens', orientation: 250 },

  // Italy
  { id: 'amalfi', name: 'Marina Grande', city: 'Amalfi', country: 'Italy', latitude: 40.633, longitude: 14.602, timezone: 'Europe/Rome', orientation: 180 },
  { id: 'sardinia', name: 'La Pelosa', city: 'Stintino', country: 'Italy', latitude: 40.965, longitude: 8.229, timezone: 'Europe/Rome', orientation: 270 },
  { id: 'positano', name: 'Spiaggia Grande', city: 'Positano', country: 'Italy', latitude: 40.627, longitude: 14.488, timezone: 'Europe/Rome', orientation: 180 },
  { id: 'san-benedetto', name: 'Riviera delle Palme', city: 'San Benedetto del Tronto', country: 'Italy', latitude: 42.950, longitude: 13.887, timezone: 'Europe/Rome', orientation: 90 },

  // United Kingdom
  { id: 'newquay', name: 'Fistral Beach', city: 'Newquay', country: 'United Kingdom', latitude: 50.417, longitude: -5.103, timezone: 'Europe/London', orientation: 270 },
  { id: 'bournemouth', name: 'Bournemouth Beach', city: 'Bournemouth', country: 'United Kingdom', latitude: 50.716, longitude: -1.874, timezone: 'Europe/London', orientation: 180 },
  { id: 'llandudno', name: 'Llandudno Beach', city: 'Llandudno', country: 'United Kingdom', latitude: 53.324, longitude: -3.831, timezone: 'Europe/London', orientation: 10 },
  { id: 'waxham', name: 'Waxham Beach', city: 'Norfolk', country: 'United Kingdom', latitude: 52.785, longitude: 1.618, timezone: 'Europe/London', orientation: 60 },
];

/**
 * Ids that were renamed (typos fixed). Old ids may still be stored in
 * favourites, so they keep resolving to the same beach.
 */
export const LEGACY_BEACH_IDS: Readonly<Record<string, string>> = {
  cascias: 'carcavelos',
  ittacare: 'itacare',
  cannes: 'cagnes',
};

/** The current id for `id`, following renames. */
export function canonicalBeachId(id: string): string {
  return LEGACY_BEACH_IDS[id] ?? id;
}

export function findBeachById(id: string): Beach | undefined {
  const canonical = canonicalBeachId(id);
  return beaches.find((b) => b.id === canonical);
}

/**
 * Accent- and case-insensitive search ("nazare" finds Nazaré).
 * Kept here for existing imports; new code can use searchBeaches from '@/services/search'.
 */
export function searchBeaches(query: string, limit = 8): Beach[] {
  return rankBeaches(beaches, query, limit);
}
