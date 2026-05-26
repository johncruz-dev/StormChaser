import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { getCurrentLocation } from '../services/locationService';
import { fetchWeather, WeatherData } from '../services/weatherService';

export default function WeatherScreen() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      setError(false);
      const coords = await getCurrentLocation();
      const data = await fetchWeather(coords.latitude, coords.longitude);
      setWeather(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;
  if (error || !weather) return (
    <View style={styles.center}>
      <Text style={styles.notFound}>⚠️ Weather data not found</Text>
      <Text style={styles.sub}>Check your connection and try again</Text>
    </View>
  );

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
    >
      <Text style={styles.desc}>{weather.description}</Text>
      <View style={styles.grid}>
        <Stat label="Temp" value={`${weather.temperature}°C`} />
        <Stat label="Wind" value={`${weather.windSpeed} km/h`} />
        <Stat label="Rain" value={`${weather.precipitation} mm`} />
      </View>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  notFound: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  sub: { color: '#666' },
  desc: { fontSize: 28, fontWeight: '700', marginBottom: 24 },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { alignItems: 'center', backgroundColor: '#f0f4ff', borderRadius: 12, padding: 16, flex: 1, marginHorizontal: 4 },
  statValue: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 12, color: '#666', marginTop: 4 },
});