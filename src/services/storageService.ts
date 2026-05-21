import AsyncStorage from '@react-native-async-storage/async-storage';
import { StormEvent } from '../models/StormEvent';

const KEY = 'STORM_EVENTS';

export async function loadEvents(): Promise<StormEvent[]> {
    try {
        const raw = await AsyncStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (error) {
        console.error('Error loading events:', error);
        return [];
    }
}

export async function saveEvents(events: StormEvent[]): Promise<void> {
    try {
        const json = JSON.stringify(events);
        await AsyncStorage.setItem(KEY, json);
    } catch (error) {
        console.error('Error saving events:', error);
    }
}

export async function deleteEvent(id: string): Promise<void> {
    try {
        const events = await loadEvents();
        const filtered = events.filter(event => event.id !== id);
        await saveEvents(filtered);
    } catch (error) {
        console.error('Error deleting event:', error);
    }
}