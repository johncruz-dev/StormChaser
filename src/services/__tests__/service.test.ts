jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadEvents, saveEvent, deleteEvent, saveEvents } from '../storageService';
import { StormEvent } from '../../models/StormEvent';
import { describeCode } from '../weatherService';

const mockGet = AsyncStorage.getItem as jest.Mock;
const mockSet = AsyncStorage.setItem as jest.Mock;

const makeEvent = (id: string): StormEvent => ({
  id,
  photoUri: `file://photo_${id}.jpg`,
  stormType: 'Thunderstorm',
  notes: 'Test note',
  temperature: 22,
  windSpeed: 40,
  precipitation: 5,
  latitude: 43.65,
  longitude: -79.38,
  timestamp: new Date().toISOString(),
});

beforeEach(() => {
  jest.clearAllMocks();
});

// --- loadEvents ---

describe('loadEvents', () => {
  it('returns an empty array when nothing is stored', async () => {
    mockGet.mockResolvedValueOnce(null);
    const events = await loadEvents();
    expect(events).toEqual([]);
  });

  it('parses and returns stored events', async () => {
    const stored = [makeEvent('a'), makeEvent('b')];
    mockGet.mockResolvedValueOnce(JSON.stringify(stored));
    const events = await loadEvents();
    expect(events).toHaveLength(2);
    expect(events[0].id).toBe('a');
  });

  it('returns an empty array on AsyncStorage error', async () => {
    mockGet.mockRejectedValueOnce(new Error('Storage error'));
    const events = await loadEvents();
    expect(events).toEqual([]);
  });
});

// --- saveEvent ---

describe('saveEvent', () => {
  it('prepends the new event to an existing list', async () => {
    const existing = [makeEvent('old')];
    mockGet.mockResolvedValueOnce(JSON.stringify(existing));
    mockSet.mockResolvedValueOnce(undefined);

    const newEvent = makeEvent('new');
    await saveEvent(newEvent);

    const setCallArg = JSON.parse(mockSet.mock.calls[0][1]) as StormEvent[];
    expect(setCallArg[0].id).toBe('new');
    expect(setCallArg[1].id).toBe('old');
    expect(setCallArg).toHaveLength(2);
  });

  it('saves successfully when no events exist yet', async () => {
    mockGet.mockResolvedValueOnce(null);
    mockSet.mockResolvedValueOnce(undefined);

    await saveEvent(makeEvent('first'));

    const setCallArg = JSON.parse(mockSet.mock.calls[0][1]) as StormEvent[];
    expect(setCallArg).toHaveLength(1);
    expect(setCallArg[0].id).toBe('first');
  });
});

// --- deleteEvent ---

describe('deleteEvent', () => {
  it('removes the event with the matching id', async () => {
    const stored = [makeEvent('keep'), makeEvent('remove')];
    mockGet.mockResolvedValueOnce(JSON.stringify(stored));
    mockSet.mockResolvedValueOnce(undefined);

    await deleteEvent('remove');

    const setCallArg = JSON.parse(mockSet.mock.calls[0][1]) as StormEvent[];
    expect(setCallArg).toHaveLength(1);
    expect(setCallArg[0].id).toBe('keep');
  });

  it('does nothing when id does not match any event', async () => {
    const stored = [makeEvent('a')];
    mockGet.mockResolvedValueOnce(JSON.stringify(stored));
    mockSet.mockResolvedValueOnce(undefined);

    await deleteEvent('nonexistent');

    const setCallArg = JSON.parse(mockSet.mock.calls[0][1]) as StormEvent[];
    expect(setCallArg).toHaveLength(1);
  });
});

describe('describeCode', () => {
  it('returns "Clear sky" for code 0', () => {
    expect(describeCode(0)).toBe('Clear sky');
  });

  it('returns "Partly cloudy" for codes 1–3', () => {
    expect(describeCode(1)).toBe('Partly cloudy');
    expect(describeCode(3)).toBe('Partly cloudy');
  });

  it('returns "Thunderstorm" for codes 95–99', () => {
    expect(describeCode(95)).toBe('Thunderstorm');
    expect(describeCode(99)).toBe('Thunderstorm');
  });

  it('returns "Unknown" for out-of-range codes', () => {
    expect(describeCode(200)).toBe('Unknown');
  });
});