import axios from 'axios';

// Replace the placeholder with your Raspberry Pi IP (or keep injection via setToken)
const RASPBERRY_IP = 'AQUÍ_VA_TU_IP';

const baseURL = `http://${RASPBERRY_IP}:3000`; // Adjust port if needed

const api = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let cadeteToken = 'AQUÍ_VA_EL_TOKEN_DEL_SEED';

export function setToken(token) {
  cadeteToken = token;
}

export function clearToken() {
  cadeteToken = null;
}

// Attach token if present
api.interceptors.request.use(
  (config) => {
    if (cadeteToken) {
      config.headers.Authorization = `Bearer ${cadeteToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export async function enviarUbicacion({ latitude, longitude, accuracy = null, timestamp = null }) {
  try {
    const payload = {
      lat: latitude,
      lon: longitude,
      accuracy,
      timestamp: timestamp || new Date().toISOString(),
    };

    const resp = await api.post('/api/ubicacion/actualizar', payload);
    return resp.data;
  } catch (err) {
    // Re-throw so callers can handle or log
    throw err;
  }
}

export default api;
