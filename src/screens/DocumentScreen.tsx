import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { getCurrentLocation } from '../services/locationService';
import { saveEvents } from '../services/storageService';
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
    if (!result.canceled && result.assets && result.assets.length > 0) setPhoto(result.assets[0].uri);
  };

  const submit = async () => {
    if (!photo) return Alert.alert('Please take a photo first');
    setSaving(true);
    try {
      const coords = await getCurrentLocation();
      const event: StormEvent = {
        id: uuidv4(),
        photoUri: photo,
        stormType,
        notes,
        temperature: 0, // enrich with live weather here
        windSpeed: 0,
        precipitation: 0,
        latitude: coords.latitude,
        longitude: coords.longitude,
        timestamp: new Date().toISOString(),
      };
      await saveEvents(event);
      Alert.alert('Saved!', 'Storm event documented.');
      setPhoto(null);
      setNotes('');
    } catch (e) {
      Alert.alert('Error', 'Could not save event.');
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
          <Text style={styles.photoPlaceholder}>Tap to take photo</Text>
        )}
      </TouchableOpacity>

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

      <TextInput
        style={styles.input}
        placeholder="Notes (optional)"
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <TouchableOpacity style={styles.saveBtn} onPress={submit} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Event</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 12 },
  photoBox: {
    height: 220,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    overflow: 'hidden',
  },
  photoPlaceholder: { color: '#666' },
  photo: { width: '100%', height: '100%', resizeMode: 'cover' },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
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
    marginBottom: 12,
    textAlignVertical: 'top',
  },
  saveBtn: {
    backgroundColor: '#007aff',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '600' },
});