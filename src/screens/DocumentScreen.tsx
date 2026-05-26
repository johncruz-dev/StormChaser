import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { getCurrentLocation } from '../services/locationService';
import { saveEvent } from '../services/storageService'; // FIX: was saveEvents (wrong signature)
import { fetchWeather } from '../services/weatherService';
import { StormEvent, StormType } from '../models/StormEvent';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

const STORM_TYPES: StormType[] = ['Tornado', 'Thunderstorm', 'Hurricane', 'Hail', 'Blizzard', 'Other'];

export default function DocumentScreen() {
  const [photo, setPhoto] = useState<string | null>(null);
  const [stormType, setStormType] = useState<StormType>('Thunderstorm');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return Alert.alert('Camera permission required');
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8, allowsEditing: false });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPhoto(result.assets[0].uri);
    }
  };

  const submit = async () => {
    if (!photo) return Alert.alert('Please take a photo first');
    setSaving(true);
    try {
      const coords = await getCurrentLocation();

      // Attempt to enrich the event with live weather at the captured location
      let temperature = 0;
      let windSpeed = 0;
      let precipitation = 0;
      try {
        const weather = await fetchWeather(coords.latitude, coords.longitude);
        temperature = weather.temperature;
        windSpeed = weather.windSpeed;
        precipitation = weather.precipitation;
      } catch {
        // Non-fatal — save with zeros if weather fetch fails
      }

      const event: StormEvent = {
        id: uuidv4(),
        photoUri: photo,
        stormType,
        notes,
        temperature,
        windSpeed,
        precipitation,
        latitude: coords.latitude,
        longitude: coords.longitude,
        timestamp: new Date().toISOString(),
      };

      await saveEvent(event); // FIX: was saveEvents(event) — wrong type, overwrote all data
      Alert.alert('Saved!', 'Storm event documented.');
      setPhoto(null);
      setNotes('');
    } catch (e) {
      Alert.alert('Error', 'Could not save event. Check location permissions.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Document Storm</Text>

      <TouchableOpacity style={styles.photoBox} onPress={takePhoto}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.photo} />
        ) : (
          <Text style={styles.photoPlaceholder}>📷  Tap to take photo</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.sectionLabel}>Storm Type</Text>
      <View style={styles.row}>
        {STORM_TYPES.map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.typeBtn, stormType === t && styles.typeBtnActive]}
            onPress={() => setStormType(t)}
          >
            <Text style={[styles.typeBtnText, stormType === t && styles.typeBtnTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Notes</Text>
      <TextInput
        style={styles.input}
        placeholder="Optional notes about this storm event…"
        value={notes}
        onChangeText={setNotes}
        multiline
        placeholderTextColor="#aaa"
      />

      <TouchableOpacity style={styles.saveBtn} onPress={submit} disabled={saving}>
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.saveBtnText}>Save Event</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 12 },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  photoBox: {
    height: 220,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  photoPlaceholder: { color: '#666' },
  photo: { width: '100%', height: '100%', resizeMode: 'cover' },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  typeBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 8,
    marginBottom: 8,
  },
  typeBtnActive: { backgroundColor: '#007aff', borderColor: '#007aff' },
  typeBtnText: { color: '#333', fontSize: 12 },
  typeBtnTextActive: { color: '#fff' },
  input: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 8,
    marginBottom: 16,
    textAlignVertical: 'top',
    color: '#333',
  },
  saveBtn: {
    backgroundColor: '#007aff',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '600' },
});
