import { useState, useRef, useEffect } from 'react';
import * as Location from 'expo-location';

// Hook contract:
// - startTracking(): requests permissions and begins watchPositionAsync (5s interval)
// - stopTracking(): stops the watch
// - location: latest { latitude, longitude, accuracy, timestamp }
// - hasPermission: 'granted' | 'denied' | 'unknown'
// - error: string|null

export default function useLocation(onLocation) {
  const [location, setLocation] = useState(null);
  const [hasPermission, setHasPermission] = useState('unknown');
  const [error, setError] = useState(null);
  const subscriptionRef = useRef(null);

  useEffect(() => {
    return () => {
      // cleanup on unmount
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
      }
    };
  }, []);

  async function requestPermission() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setHasPermission(status === 'granted' ? 'granted' : 'denied');
      return status === 'granted';
    } catch (err) {
      setError(err.message || 'Permission request failed');
      setHasPermission('denied');
      return false;
    }
  }

  async function startTracking() {
    const ok = await requestPermission();
    if (!ok) return false;

    try {
      // Use watchPositionAsync with a timeInterval of 5000 ms (5s)
      const sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Highest,
          timeInterval: 5000,
          distanceInterval: 0,
        },
        (loc) => {
          if (!loc) return;
          const { coords } = loc;
          const newLoc = {
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracy: coords.accuracy,
            timestamp: loc.timestamp ? new Date(loc.timestamp).toISOString() : new Date().toISOString(),
          };
          setLocation(newLoc);
          if (typeof onLocation === 'function') onLocation(newLoc);
        }
      );

      subscriptionRef.current = sub;
      return true;
    } catch (err) {
      setError(err.message || 'Error starting location tracking');
      return false;
    }
  }

  async function stopTracking() {
    try {
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
      }
      return true;
    } catch (err) {
      setError(err.message || 'Error stopping tracking');
      return false;
    }
  }

  return {
    startTracking,
    stopTracking,
    location,
    hasPermission,
    error,
  };
}
