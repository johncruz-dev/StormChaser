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

export async function saveEvent(event: StormEvent): Promise<void> {
  try {
    const existing = await loadEvents();
    const updated = [event, ...existing]; // newest first
    await AsyncStorage.setItem(KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving event:', error);
  }
}


export async function deleteEvent(id: string): Promise<void> {
  try {
    const events = await loadEvents();
    const filtered = events.filter((e) => e.id !== id);
    await AsyncStorage.setItem(KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting event:', error);
  }
}

export async function saveEvents(events: StormEvent[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(events));
  } catch (error) {
    console.error('Error saving events:', error);
  }
}