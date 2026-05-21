export type StormType =
    | 'Tornado'
    | 'Thunderstorm'
    | 'Hurricane'
    | 'Hail'
    | 'Blizzard'
    | 'Other';

export interface StormEvent {
    id: string;
    photoUrl: string;
    stormType: StormType;
    notes: string;
    temperature: number;
    windSpeed: number;
    precipitation: number;
    latitude: number;
    longitude: number;
    timestamp: string; // ISO 8601 format
}