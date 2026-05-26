import React, { useEffect, useState } from 'react';
import { FlatList, View, Text, Image, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { loadEvents } from '../services/storageService';
import { StormEvent } from '../models/StormEvent';
import { useFocusEffect } from '@react-navigation/native';

export default function StormLogScreen() {
  const [events, setEvents] = useState<StormEvent[]>([]);

  const load = async () => setEvents(await loadEvents());

  useFocusEffect(React.useCallback(() => { load(); }, []));

  return (
    <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>No storms documented yet.</Text>}
        renderItem={({ item }) => (
        <View style={styles.card}>
            <Image source={{ uri: item.photoUri }} style={styles.thumb} />
            <View style={styles.info}>
                <Text style={styles.type}>{item.stormType}</Text>
                <Text style={styles.date}>{new Date(item.timestamp).toLocaleDateString()}</Text>
                <Text style={styles.coords}>{item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}</Text>
                {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}
            </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
    empty: { padding: 20, textAlign: 'center', color: '#666' },
    card: { flexDirection: 'row', padding: 12, borderBottomWidth: 1, borderColor: '#eee' },
    thumb: { width: 80, height: 80, borderRadius: 6, marginRight: 12 },
    info: { flex: 1, justifyContent: 'center' },
    type: { fontWeight: '600', marginBottom: 4 },
    date: { color: '#666', fontSize: 12 },
    coords: { color: '#666', fontSize: 12, marginTop: 4 },
    notes: { marginTop: 6, color: '#333' },
});