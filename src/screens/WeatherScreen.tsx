import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  RefreshControl,
  FlatList,
} from 'react-native';
import { getCurrentLocation } from '../services/locationService';
import { fetchWeather, fetchForecast, WeatherData, ForecastDay } from '../services/weatherService';

// ---------------------------------------------------------------------------
// Skeleton placeholder
// ---------------------------------------------------------------------------
function SkeletonBox({ width, height, style }: { width: number | string; height: number; style?: object }) {
  return <View style={[{ width, height, backgroundColor: '#e0e0e0', borderRadius: 8 }, style]} />;
}

function WeatherSkeleton() {
  return (
    <View style={styles.container}>
      <SkeletonBox width="60%" height={36} style={{ marginBottom: 24 }} />
      <View style={styles.grid}>
        <SkeletonBox width={100} height={80} />
        <SkeletonBox width={100} height={80} />
        <SkeletonBox width={100} height={80} />
      </View>
      <SkeletonBox width="40%" height={18} style={{ marginTop: 32, marginBottom: 12 }} />
      {[0, 1, 2, 3, 4].map((i) => (
        <SkeletonBox key={i} width="100%" height={48} style={{ marginBottom: 8 }} />
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Stat card
// ---------------------------------------------------------------------------
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Forecast row
// ---------------------------------------------------------------------------
function ForecastRow({ day }: { day: ForecastDay }) {
  const date = new Date(day.date);
  const label = date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  return (
    <View style={styles.forecastRow}>
      <Text style={styles.forecastDate}>{label}</Text>
      <Text style={styles.forecastDesc}>{day.description}</Text>
      <Text style={styles.forecastTemp}>
        {Math.round(day.minTemp)}° / {Math.round(day.maxTemp)}°
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------
export default function WeatherScreen() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      setError(false);
      const coords = await getCurrentLocation();
      const [current, days] = await Promise.all([
        fetchWeather(coords.latitude, coords.longitude),
        fetchForecast(coords.latitude, coords.longitude),
      ]);
      setWeather(current);
      setForecast(days);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <WeatherSkeleton />;

  if (error || !weather) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>⚠️ Weather data not found</Text>
        <Text style={styles.sub}>Check your connection and try again</Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />
      }
    >
      <Text style={styles.desc}>{weather.description}</Text>

      <View style={styles.grid}>
        <Stat label="Temp" value={`${weather.temperature}°C`} />
        <Stat label="Wind" value={`${weather.windSpeed} km/h`} />
        <Stat label="Rain" value={`${weather.precipitation} mm`} />
      </View>

      {forecast.length > 0 && (
        <>
          <Text style={styles.forecastTitle}>7-Day Forecast</Text>
          {forecast.map((day) => (
            <ForecastRow key={day.date} day={day} />
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  notFound: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  sub: { color: '#666' },
  desc: { fontSize: 28, fontWeight: '700', marginBottom: 24 },
  grid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  stat: {
    alignItems: 'center',
    backgroundColor: '#f0f4ff',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    marginHorizontal: 4,
  },
  statValue: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 12, color: '#666', marginTop: 4 },
  forecastTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12, color: '#333' },
  forecastRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  forecastDate: { fontSize: 13, color: '#444', width: 110 },
  forecastDesc: { fontSize: 13, color: '#666', flex: 1, textAlign: 'center' },
  forecastTemp: { fontSize: 13, fontWeight: '600', color: '#333' },
});
