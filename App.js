import React, { createContext, useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import HomeScreen from './src/screens/HomeScreen';
import { setToken as apiSetToken } from './src/api/api';

// Simple AuthContext to hold token and cadete info
export const AuthContext = createContext({ token: null, setToken: () => {} });

export default function App() {
  // Start with placeholder token; replace in production
  const [token, setToken] = useState('AQUÍ_VA_EL_TOKEN_DEL_SEED');

  useEffect(() => {
    // Inject token into API module so Axios sends Authorization header
    apiSetToken(token);
  }, [token]);

  return (
    <AuthContext.Provider value={{ token, setToken }}>
      <PaperProvider>
        <SafeAreaView style={{ flex: 1 }}>
          <HomeScreen />
        </SafeAreaView>
      </PaperProvider>
    </AuthContext.Provider>
  );
}
