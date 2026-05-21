export type StormType =
  | 'Tornado'
  | 'Thunderstorm'
  | 'Hurricane'
  | 'Hail'
  | 'Blizzard'
  | 'Other';

export interface StormEvent {
  id: string;
  photoUri: string;
  stormType: StormType;
  notes: string;
  temperature: number;
  windSpeed: number;
  precipitation: number;
  latitude: number;
  longitude: number;
  timestamp: string; // ISO string
}