import React, { useState } from 'react';
import {
  FlatList,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { loadEvents, deleteEvent } from '../services/storageService';
import { StormEvent } from '../models/StormEvent';
import { useFocusEffect } from '@react-navigation/native';

export default function StormLogScreen() {
  const [events, setEvents] = useState<StormEvent[]>([]);

  const load = async () => setEvents(await loadEvents());

  useFocusEffect(React.useCallback(() => { load(); }, []));

  const handleDelete = (id: string) => {
    Alert.alert('Delete event?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteEvent(id);
          load();
        },
      },
    ]);
  };

  return (
    <FlatList
      data={events}
      keyExtractor={(item) => item.id}
      contentContainerStyle={events.length === 0 ? styles.emptyContainer : undefined}
      ListEmptyComponent={
        <Text style={styles.empty}>No storms documented yet.</Text>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Image source={{ uri: item.photoUri }} style={styles.thumb} />
          <View style={styles.info}>
            <Text style={styles.type}>{item.stormType}</Text>
            <Text style={styles.date}>{new Date(item.timestamp).toLocaleString()}</Text>
            <Text style={styles.coords}>
              {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
            </Text>
            {item.temperature !== 0 && (
              <Text style={styles.meta}>
                {item.temperature}°C · {item.windSpeed} km/h · {item.precipitation} mm
              </Text>
            )}
            {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}
          </View>
          <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
            <Text style={styles.deleteText}>✕</Text>
          </TouchableOpacity>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  emptyContainer: { flex: 1, justifyContent: 'center' },
  empty: { padding: 20, textAlign: 'center', color: '#666' },
  card: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#eee',
    alignItems: 'flex-start',
  },
  thumb: { width: 80, height: 80, borderRadius: 6, marginRight: 12 },
  info: { flex: 1, justifyContent: 'center' },
  type: { fontWeight: '600', marginBottom: 2 },
  date: { color: '#666', fontSize: 12 },
  coords: { color: '#666', fontSize: 11, marginTop: 2 },
  meta: { color: '#007aff', fontSize: 11, marginTop: 2 },
  notes: { marginTop: 4, color: '#333', fontSize: 13 },
  deleteBtn: { padding: 6 },
  deleteText: { color: '#ff3b30', fontWeight: '700', fontSize: 16 },
});
