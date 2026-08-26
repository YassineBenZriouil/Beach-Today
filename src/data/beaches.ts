import type { Beach } from '@/types/beach';

export const beaches: Beach[] = [
  // Morocco
  { id: 'rabat', name: 'Rabat Beach', city: 'Rabat', country: 'Morocco', latitude: 34.014, longitude: -6.832, timezone: 'Africa/Casablanca', orientation: 270 },
  { id: 'taghazout', name: 'Taghazout', city: 'Taghazout', country: 'Morocco', latitude: 30.547, longitude: -9.714, timezone: 'Africa/Casablanca', orientation: 270 },
  { id: 'essaouira', name: 'Essaouira Beach', city: 'Essaouira', country: 'Morocco', latitude: 31.508, longitude: -9.770, timezone: 'Africa/Casablanca', orientation: 270 },
  { id: 'agadir', name: 'Agadir Beach', city: 'Agadir', country: 'Morocco', latitude: 30.421, longitude: -9.598, timezone: 'Africa/Casablanca', orientation: 270 },
  { id: 'eljadida', name: 'El Jadida Beach', city: 'El Jadida', country: 'Morocco', latitude: 33.234, longitude: -8.511, timezone: 'Africa/Casablanca', orientation: 270 },

  // Portugal
  { id: 'nazare', name: 'Nazaré', city: 'Nazaré', country: 'Portugal', latitude: 39.606, longitude: -9.072, timezone: 'Europe/Lisbon', orientation: 270 },
  { id: 'cascias', name: 'Carcavelos Beach', city: 'Cascais', country: 'Portugal', latitude: 38.683, longitude: -9.338, timezone: 'Europe/Lisbon', orientation: 270 },
  { id: 'supertubos', name: 'Supertubos', city: 'Peniche', country: 'Portugal', latitude: 39.342, longitude: -9.378, timezone: 'Europe/Lisbon', orientation: 270 },
  { id: 'sagres', name: 'Sagres', city: 'Sagres', country: 'Portugal', latitude: 37.012, longitude: -8.995, timezone: 'Europe/Lisbon', orientation: 200 },
  { id: 'portimao', name: 'Praia da Rocha', city: 'Portimão', country: 'Portugal', latitude: 37.119, longitude: -8.537, timezone: 'Europe/Lisbon', orientation: 200 },

  // Spain
  { id: 'sitges', name: 'Sitges Beach', city: 'Sitges', country: 'Spain', latitude: 41.237, longitude: 1.806, timezone: 'Europe/Madrid', orientation: 180 },
  { id: 'sansebastian', name: 'La Concha', city: 'San Sebastián', country: 'Spain', latitude: 43.318, longitude: -2.0, timezone: 'Europe/Madrid', orientation: 350 },
  { id: 'tarifa', name: 'Los Lances', city: 'Tarifa', country: 'Spain', latitude: 36.015, longitude: -5.605, timezone: 'Europe/Madrid', orientation: 200 },
  { id: 'barceloneta', name: 'Barceloneta', city: 'Barcelona', country: 'Spain', latitude: 41.378, longitude: 2.193, timezone: 'Europe/Madrid', orientation: 180 },
  { id: 'mundaka', name: 'Mundaka', city: 'Mundaka', country: 'Spain', latitude: 43.407, longitude: -2.698, timezone: 'Europe/Madrid', orientation: 320 },

  // France
  { id: 'biarritz', name: 'Grande Plage', city: 'Biarritz', country: 'France', latitude: 43.483, longitude: -1.559, timezone: 'Europe/Paris', orientation: 270 },
  { id: 'hossegor', name: 'Hossegor', city: 'Soorts-Hossegor', country: 'France', latitude: 43.662, longitude: -1.435, timezone: 'Europe/Paris', orientation: 270 },
  { id: 'nice', name: 'Promenade des Anglais', city: 'Nice', country: 'France', latitude: 43.696, longitude: 7.272, timezone: 'Europe/Paris', orientation: 180 },
  { id: 'lacanau', name: 'Lacanau-Océan', city: 'Lacanau', country: 'France', latitude: 45.568, longitude: -1.113, timezone: 'Europe/Paris', orientation: 270 },
  { id: 'cannes', name: 'Cros de Cagnes', city: 'Cagnes-sur-Mer', country: 'France', latitude: 43.663, longitude: 7.151, timezone: 'Europe/Paris', orientation: 180 },

  // United States
  { id: 'malibu', name: 'Malibu Surfrider', city: 'Malibu', country: 'United States', latitude: 34.038, longitude: -118.680, timezone: 'America/Los_Angeles', orientation: 220 },
  { id: 'huntington', name: 'Huntington Beach', city: 'Huntington Beach', country: 'United States', latitude: 33.660, longitude: -118.003, timezone: 'America/Los_Angeles', orientation: 220 },
  { id: 'mavericks', name: 'Mavericks', city: 'Half Moon Bay', country: 'United States', latitude: 37.495, longitude: -122.499, timezone: 'America/Los_Angeles', orientation: 270 },
  { id: 'southbeach', name: 'South Beach', city: 'Miami', country: 'United States', latitude: 25.768, longitude: -80.131, timezone: 'America/New_York', orientation: 90 },
  { id: 'waikiki', name: 'Waikiki Beach', city: 'Honolulu', country: 'United States', latitude: 21.277, longitude: -157.829, timezone: 'Pacific/Honolulu', orientation: 270 },
  { id: 'santacruz', name: 'Steamer Lane', city: 'Santa Cruz', country: 'United States', latitude: 36.951, longitude: -122.024, timezone: 'America/Los_Angeles', orientation: 220 },
  { id: 'coronado', name: 'Coronado Beach', city: 'San Diego', country: 'United States', latitude: 32.575, longitude: -117.172, timezone: 'America/Los_Angeles', orientation: 220 },

  // Australia
  { id: 'bondi', name: 'Bondi Beach', city: 'Sydney', country: 'Australia', latitude: -33.891, longitude: 151.279, timezone: 'Australia/Sydney', orientation: 90 },
  { id: 'bellsbeach', name: 'Bells Beach', city: 'Torquay', country: 'Australia', latitude: -38.370, longitude: 144.282, timezone: 'Australia/Melbourne', orientation: 200 },
  { id: 'snapper', name: 'Snapper Rocks', city: 'Coolangatta', country: 'Australia', latitude: -28.165, longitude: 153.536, timezone: 'Australia/Brisbane', orientation: 90 },
  { id: 'manly', name: 'Manly Beach', city: 'Sydney', country: 'Australia', latitude: -33.798, longitude: 151.288, timezone: 'Australia/Sydney', orientation: 90 },
  { id: 'margaret-river', name: 'Mainbreak Margaret River', city: 'Margaret River', country: 'Australia', latitude: -34.099, longitude: 115.214, timezone: 'Australia/Perth', orientation: 270 },

  // Brazil
  { id: 'copacabana', name: 'Copacabana', city: 'Rio de Janeiro', country: 'Brazil', latitude: -22.971, longitude: -43.179, timezone: 'America/Sao_Paulo', orientation: 180 },
  { id: 'ipanema', name: 'Ipanema', city: 'Rio de Janeiro', country: 'Brazil', latitude: -22.984, longitude: -43.200, timezone: 'America/Sao_Paulo', orientation: 180 },
  { id: 'floripa', name: 'Praia Mole', city: 'Florianópolis', country: 'Brazil', latitude: -27.596, longitude: -48.438, timezone: 'America/Sao_Paulo', orientation: 90 },
  { id: 'ittacare', name: 'Praia da Tiririca', city: 'Itacaré', country: 'Brazil', latitude: -14.275, longitude: -38.999, timezone: 'America/Bahia', orientation: 90 },
  { id: 'saquarema', name: 'Saquarema', city: 'Saquarema', country: 'Brazil', latitude: -22.926, longitude: -42.472, timezone: 'America/Sao_Paulo', orientation: 90 },

  // South Africa
  { id: 'durban', name: 'North Beach', city: 'Durban', country: 'South Africa', latitude: -29.859, longitude: 31.027, timezone: 'Africa/Johannesburg', orientation: 90 },
  { id: 'jeffreysbay', name: 'Jeffreys Bay', city: 'Jeffreys Bay', country: 'South Africa', latitude: -34.051, longitude: 24.929, timezone: 'Africa/Johannesburg', orientation: 180 },
  { id: 'campsbay', name: 'Camps Bay', city: 'Cape Town', country: 'South Africa', latitude: -33.953, longitude: 18.380, timezone: 'Africa/Johannesburg', orientation: 270 },
  { id: 'muizenberg', name: 'Muizenberg', city: 'Cape Town', country: 'South Africa', latitude: -34.107, longitude: 18.471, timezone: 'Africa/Johannesburg', orientation: 180 },

  // Japan
  { id: 'shonan', name: 'Shonan Beach', city: 'Kamakura', country: 'Japan', latitude: 35.312, longitude: 139.544, timezone: 'Asia/Tokyo', orientation: 180 },
  { id: 'chiba', name: 'Ichinomiya', city: 'Chiba', country: 'Japan', latitude: 35.361, longitude: 140.358, timezone: 'Asia/Tokyo', orientation: 90 },
  { id: 'miyazaki', name: 'Aoshima Beach', city: 'Miyazaki', country: 'Japan', latitude: 31.837, longitude: 131.475, timezone: 'Asia/Tokyo', orientation: 90 },
  { id: 'okinawa', name: 'Sunabe Beach', city: 'Chatan', country: 'Japan', latitude: 26.341, longitude: 127.740, timezone: 'Asia/Tokyo', orientation: 270 },

  // Indonesia
  { id: 'uluwatu', name: 'Uluwatu', city: 'Bali', country: 'Indonesia', latitude: -8.829, longitude: 115.087, timezone: 'Asia/Makassar', orientation: 270 },
  { id: 'kuta', name: 'Kuta Beach', city: 'Bali', country: 'Indonesia', latitude: -8.718, longitude: 115.169, timezone: 'Asia/Makassar', orientation: 270 },
  { id: 'canggu', name: 'Canggu Beach', city: 'Bali', country: 'Indonesia', latitude: -8.660, longitude: 115.139, timezone: 'Asia/Makassar', orientation: 270 },
  { id: 'lakeypeak', name: 'Lacky Peak', city: 'Sumbawa', country: 'Indonesia', latitude: -8.365, longitude: 117.345, timezone: 'Asia/Makassar', orientation: 180 },

  // Mexico
  { id: 'puerto', name: 'Playa Zicatela', city: 'Puerto Escondido', country: 'Mexico', latitude: 15.840, longitude: -97.407, timezone: 'America/Mexico_City', orientation: 220 },
  { id: 'sayulita', name: 'Sayulita', city: 'Sayulita', country: 'Mexico', latitude: 20.857, longitude: -105.441, timezone: 'America/Mexico_City', orientation: 270 },
  { id: 'tulum', name: 'Tulum Beach', city: 'Tulum', country: 'Mexico', latitude: 20.211, longitude: -87.465, timezone: 'America/Cancun', orientation: 90 },
  { id: 'ensenada', name: 'Playa Hermosa', city: 'Ensenada', country: 'Mexico', latitude: 31.865, longitude: -116.628, timezone: 'America/Tijuana', orientation: 270 },

  // Greece
  { id: 'mykonos', name: 'Super Paradise', city: 'Mykonos', country: 'Greece', latitude: 37.425, longitude: 25.368, timezone: 'Europe/Athens', orientation: 180 },
  { id: 'santorini', name: 'Perissa Beach', city: 'Santorini', country: 'Greece', latitude: 36.316, longitude: 25.479, timezone: 'Europe/Athens', orientation: 180 },
  { id: 'navagio', name: 'Navagio Beach', city: 'Zakynthos', country: 'Greece', latitude: 37.859, longitude: 20.627, timezone: 'Europe/Athens', orientation: 180 },
  { id: 'naxos', name: 'Agios Prokopios', city: 'Naxos', country: 'Greece', latitude: 37.063, longitude: 25.383, timezone: 'Europe/Athens', orientation: 180 },

  // Italy
  { id: 'amalfi', name: 'Marina Grande', city: 'Amalfi', country: 'Italy', latitude: 40.634, longitude: 14.602, timezone: 'Europe/Rome', orientation: 270 },
  { id: 'sardinia', name: 'La Pelosa', city: 'Stintino', country: 'Italy', latitude: 40.965, longitude: 8.229, timezone: 'Europe/Rome', orientation: 270 },
  { id: 'positano', name: 'Spiaggia Grande', city: 'Positano', country: 'Italy', latitude: 40.626, longitude: 14.729, timezone: 'Europe/Rome', orientation: 270 },
  { id: 'san-benedetto', name: 'Riviera delle Palme', city: 'San Benedetto del Tronto', country: 'Italy', latitude: 43.940, longitude: 13.876, timezone: 'Europe/Rome', orientation: 90 },

  // United Kingdom
  { id: 'newquay', name: 'Fistral Beach', city: 'Newquay', country: 'United Kingdom', latitude: 50.417, longitude: -5.103, timezone: 'Europe/London', orientation: 270 },
  { id: 'bournemouth', name: 'Bournemouth Beach', city: 'Bournemouth', country: 'United Kingdom', latitude: 50.716, longitude: -1.874, timezone: 'Europe/London', orientation: 180 },
  { id: 'llandudno', name: 'Llandudno Beach', city: 'Llandudno', country: 'United Kingdom', latitude: 53.324, longitude: -3.831, timezone: 'Europe/London', orientation: 270 },
  { id: 'waxham', name: 'Waxham Beach', city: 'Norfolk', country: 'United Kingdom', latitude: 52.773, longitude: 1.605, timezone: 'Europe/London', orientation: 90 },
];

export function findBeachById(id: string): Beach | undefined {
  return beaches.find((b) => b.id === id);
}

export function searchBeaches(query: string, limit = 8): Beach[] {
  const q = query.trim().toLowerCase();
  if (!q) return beaches.slice(0, limit);
  const scored = beaches
    .map((b) => {
      const name = b.name.toLowerCase();
      const city = b.city.toLowerCase();
      const country = b.country.toLowerCase();
      let score = 0;
      if (name === q) score += 100;
      else if (name.startsWith(q)) score += 70;
      else if (name.includes(q)) score += 40;
      if (city === q) score += 60;
      else if (city.startsWith(q)) score += 50;
      else if (city.includes(q)) score += 30;
      if (country === q) score += 45;
      else if (country.startsWith(q)) score += 35;
      else if (country.includes(q)) score += 20;
      return { beach: b, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((r) => r.beach);
}
