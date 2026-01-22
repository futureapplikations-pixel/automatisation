import 'react-native-url-polyfill/auto';
import React from 'react';
import { SafeAreaView, StyleSheet, StatusBar } from 'react-native';
import { AuthProvider, useAuth } from './context/AuthContext';
import Auth from './components/Auth';
import Unlock from './components/Unlock';
import Notes from './components/Notes';

function AppContent() {
  const { session, encryptionKey } = useAuth();

  if (!session) {
    return <Auth />;
  }

  if (!encryptionKey) {
    return <Unlock />;
  }

  return <Notes />;
}

export default function App() {
  return (
    <AuthProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <AppContent />
      </SafeAreaView>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
