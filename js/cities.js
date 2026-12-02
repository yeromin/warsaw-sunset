import { WARSAW_TIME_ZONE } from './time.js';

export const CITIES = [
  { id: 'warsaw', name: 'Warsaw', country: 'Poland', lat: 52.2297, lon: 21.0122, zone: WARSAW_TIME_ZONE, reference: 'poland/warsaw' },
  { id: 'krakow', name: 'Kraków', country: 'Poland', lat: 50.0647, lon: 19.9450, zone: WARSAW_TIME_ZONE, reference: 'poland/krakow' },
  { id: 'kyiv', name: 'Kyiv', country: 'Ukraine', lat: 50.4501, lon: 30.5234, zone: 'Europe/Kyiv', reference: 'ukraine/kyiv' },
  { id: 'lviv', name: 'Lviv', country: 'Ukraine', lat: 49.8397, lon: 24.0297, zone: 'Europe/Kyiv', reference: 'ukraine/lviv' },
  { id: 'berlin', name: 'Berlin', country: 'Germany', lat: 52.5200, lon: 13.4050, zone: 'Europe/Berlin', reference: 'germany/berlin' },
  { id: 'london', name: 'London', country: 'UK', lat: 51.5074, lon: -0.1278, zone: 'Europe/London', reference: 'uk/london' },
  { id: 'paris', name: 'Paris', country: 'France', lat: 48.8566, lon: 2.3522, zone: 'Europe/Paris', reference: 'france/paris' },
  { id: 'lisbon', name: 'Lisbon', country: 'Portugal', lat: 38.7223, lon: -9.1393, zone: 'Europe/Lisbon', reference: 'portugal/lisbon' },
  { id: 'new-york', name: 'New York', country: 'USA', lat: 40.7128, lon: -74.0060, zone: 'America/New_York', reference: 'usa/new-york' },
  { id: 'los-angeles', name: 'Los Angeles', country: 'USA', lat: 34.0522, lon: -118.2437, zone: 'America/Los_Angeles', reference: 'usa/los-angeles' },
  { id: 'tokyo', name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, zone: 'Asia/Tokyo', reference: 'japan/tokyo' },
  { id: 'sydney', name: 'Sydney', country: 'Australia', lat: -33.8688, lon: 151.2093, zone: 'Australia/Sydney', reference: 'australia/sydney' }
];

export const DEFAULT_CITY = CITIES[0];
