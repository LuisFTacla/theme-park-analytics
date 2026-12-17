// src/config/parksCatalog.ts

export type ParkOwner =
  | 'The Walt Disney Company'
  | 'Six Flags Entertainment Corporation'
  | 'Universal Parks & Resorts'
  | 'United Parks & Resorts'
  | 'Independentes';

export interface ParkMeta {
  parkId: number;
  name: string;
  country: string;
  countryCode: 'us' | 'fr' | 'gb' | 'br';
  flag: string;
  city: string;
  owner: ParkOwner;
  lat: number;
  lng: number;
}

export const OWNER_ORDER: ParkOwner[] = [
  'The Walt Disney Company',
  'Universal Parks & Resorts',
  'Six Flags Entertainment Corporation',
  'United Parks & Resorts',
  'Independentes',
];

export const PARKS_CATALOG: ParkMeta[] = [
  // ── Estados Unidos ──────────────────────────────────────────────────────────
  {
    parkId: 6, name: 'Magic Kingdom', country: 'Estados Unidos', flag: '🇺🇸', city: 'Orlando, FL', owner: 'The Walt Disney Company', lat: 28.4177, lng: -81.5812,
    countryCode: "us"
  },
  {
    parkId: 5, name: 'Epcot', country: 'Estados Unidos', flag: '🇺🇸', city: 'Orlando, FL', owner: 'The Walt Disney Company', lat: 28.3747, lng: -81.5494,
    countryCode: "us"
  },
  {
    parkId: 7, name: 'Hollywood Studios', country: 'Estados Unidos', flag: '🇺🇸', city: 'Orlando, FL', owner: 'The Walt Disney Company', lat: 28.3575, lng: -81.5583,
    countryCode: "us"
  },
  {
    parkId: 8, name: 'Animal Kingdom', country: 'Estados Unidos', flag: '🇺🇸', city: 'Orlando, FL', owner: 'The Walt Disney Company', lat: 28.3553, lng: -81.5901,
    countryCode: "us"
  },
  {
    parkId: 16, name: 'Disneyland', country: 'Estados Unidos', flag: '🇺🇸', city: 'Anaheim, CA', owner: 'The Walt Disney Company', lat: 33.8121, lng: -117.9190,
    countryCode: "us"
  },
  {
    parkId: 17, name: 'California Adventure', country: 'Estados Unidos', flag: '🇺🇸', city: 'Anaheim, CA', owner: 'The Walt Disney Company', lat: 33.8062, lng: -117.9206,
    countryCode: "us"
  },

  {
    parkId: 65, name: 'Universal Studios Orlando', country: 'Estados Unidos', flag: '🇺🇸', city: 'Orlando, FL', owner: 'Universal Parks & Resorts', lat: 28.4743, lng: -81.4678,
    countryCode: "us"
  },
  {
    parkId: 64, name: 'Islands Of Adventure', country: 'Estados Unidos', flag: '🇺🇸', city: 'Orlando, FL', owner: 'Universal Parks & Resorts', lat: 28.4722, lng: -81.4712,
    countryCode: "us"
  },
  {
    parkId: 334, name: 'Epic Universe', country: 'Estados Unidos', flag: '🇺🇸', city: 'Orlando, FL', owner: 'Universal Parks & Resorts', lat: 28.4398, lng: -81.4480,
    countryCode: "us"
  },
  {
    parkId: 66, name: 'Universal Studios Hollywood', country: 'Estados Unidos', flag: '🇺🇸', city: 'Los Angeles, CA', owner: 'Universal Parks & Resorts', lat: 34.1381, lng: -118.3534,
    countryCode: "us"
  },

  {
    parkId: 21, name: 'Seaworld Orlando', country: 'Estados Unidos', flag: '🇺🇸', city: 'Orlando, FL', owner: 'United Parks & Resorts', lat: 28.4115, lng: -81.4612,
    countryCode: "us"
  },
  {
    parkId: 24, name: 'Busch Gardens Tampa', country: 'Estados Unidos', flag: '🇺🇸', city: 'Tampa, FL', owner: 'United Parks & Resorts', lat: 28.0373, lng: -82.4214,
    countryCode: "us"
  },

  {
    parkId: 32, name: 'Six Flags Magic Mountain', country: 'Estados Unidos', flag: '🇺🇸', city: 'Valencia, CA', owner: 'Six Flags Entertainment Corporation', lat: 34.4253, lng: -118.5972,
    countryCode: "us"
  },
  {
    parkId: 61, name: "Knott's Berry Farm", country: 'Estados Unidos', flag: '🇺🇸', city: 'Buena Park, CA', owner: 'Six Flags Entertainment Corporation', lat: 33.8442, lng: -117.9986,
    countryCode: "us"
  },

  {
    parkId: 15, name: 'Hersheypark', country: 'Estados Unidos', flag: '🇺🇸', city: 'Hershey, PA', owner: 'Independentes', lat: 40.2877, lng: -76.6547,
    countryCode: "us"
  },

  // ── França ──────────────────────────────────────────────────────────────────
  {
    parkId: 4, name: 'Disneyland Paris', country: 'França', flag: '🇫🇷', city: 'Marne-la-Vallée', owner: 'The Walt Disney Company', lat: 48.8722, lng: 2.7758,
    countryCode: "fr"
  },
  {
    parkId: 28, name: 'Disney Adventure World', country: 'França', flag: '🇫🇷', city: 'Marne-la-Vallée', owner: 'The Walt Disney Company', lat: 48.8673, lng: 2.7790,
    countryCode: "fr"
  },
  {
    parkId: 9, name: 'Parc Asterix', country: 'França', flag: '🇫🇷', city: 'Plailly', owner: 'Independentes', lat: 49.1342, lng: 2.5714,
    countryCode: "fr"
  },

  // ── Reino Unido ─────────────────────────────────────────────────────────────
  {
    parkId: 2, name: 'Thorpe Park', country: 'Reino Unido', flag: '🇬🇧', city: 'Chertsey', owner: 'Independentes', lat: 51.4055, lng: -0.5138,
    countryCode: "gb"
  },

  // ── Brasil ──────────────────────────────────────────────────────────────────
  {
    parkId: 319, name: 'Beto Carrero World', country: 'Brasil', flag: '🇧🇷', city: 'Penha, SC', owner: 'Independentes', lat: -26.8006, lng: -48.6139,
    countryCode: "br"
  },
];