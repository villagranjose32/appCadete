import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Card, Button, ActivityIndicator, Switch } from 'react-native-paper';
import useLocation from '../hooks/useLocation';
import { enviarUbicacion } from '../api/api';

export default function HomeScreen() {
  const [tracking, setTracking] = useState(false);
  const [sending, setSending] = useState(false);
  const [lastResponse, setLastResponse] = useState(null);

  const mapRef = useRef(null);

  const { startTracking, stopTracking, location, hasPermission, error } = useLocation(async (loc) => {
    // onLocation callback: send the location when tracking is active
    if (tracking) {
      await sendLocation(loc);
    }
  });

  useEffect(() => {
    // center map whenever location changes
    if (location && mapRef.current) {
      const region = {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };
      try {
        mapRef.current.animateToRegion(region, 500);
      } catch (e) {
        // ignore animation errors
      }
    }
  }, [location]);

  async function sendLocation(loc) {
    if (!loc) return;
    setSending(true);
    try {
      const resp = await enviarUbicacion({
        latitude: loc.latitude,
        longitude: loc.longitude,
        accuracy: loc.accuracy,
        timestamp: loc.timestamp,
      });
      setLastResponse({ ok: true, data: resp });
    } catch (err) {
      setLastResponse({ ok: false, err: err.message || String(err) });
    } finally {
      setSending(false);
    }
  }

  async function toggleTracking() {
    if (tracking) {
      await stopTracking();
      setTracking(false);
    } else {
      const ok = await startTracking();
      if (ok) setTracking(true);
    }
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        showsUserLocation={false}
        initialRegion={{
          latitude: -34.6037,
          longitude: -58.3816,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
      >
        {location && (
          <Marker
            coordinate={{ latitude: location.latitude, longitude: location.longitude }}
            title="Mi posición"
            description={`Precisión: ${location.accuracy ?? 'n/a'} m`}
          />
        )}
      </MapView>

      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Estado del turno</Text>
              <Text style={styles.sub}>{tracking ? 'En curso' : 'Detenido'}</Text>
              <Text style={styles.small}>Permiso: {hasPermission}</Text>
              {error ? <Text style={styles.error}>Error: {error}</Text> : null}
            </View>

            <View style={styles.controls}>
              <Button
                mode={tracking ? 'contained' : 'outlined'}
                onPress={toggleTracking}
                style={{ marginBottom: 8 }}
              >
                {tracking ? 'Detener turno' : 'Iniciar turno'}
              </Button>

              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ marginRight: 8 }}>Enviando</Text>
                {sending ? <ActivityIndicator animating={true} size={20} /> : <Switch value={sending} disabled />}
              </View>
            </View>
          </View>

          <View style={{ marginTop: 12 }}>
            {location ? (
              <Text style={styles.small}>Lat: {location.latitude.toFixed(6)} Lon: {location.longitude.toFixed(6)}</Text>
            ) : (
              <Text style={styles.small}>Ubicación no disponible</Text>
            )}

            {lastResponse && (
              <Text style={[styles.small, { marginTop: 6 }]}>Última respuesta: {lastResponse.ok ? 'OK' : `ERR ${lastResponse.err}`}</Text>
            )}
          </View>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7fb',
  },
  map: {
    flex: 1,
  },
  card: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    elevation: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controls: {
    width: 140,
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  sub: {
    fontSize: 14,
    color: '#2a2a2a',
  },
  small: {
    fontSize: 12,
    color: '#666',
  },
  error: {
    color: 'red',
    marginTop: 6,
  },
});
