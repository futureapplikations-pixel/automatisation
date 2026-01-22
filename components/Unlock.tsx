import React, { useState } from 'react';
import { StyleSheet, View, TextInput, Button, Text } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function Unlock() {
  const [password, setPassword] = useState('');
  const { setEncryptionKeyFromPassword, signOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Unlock your data</Text>
      <Text style={styles.subtitle}>Enter your password to derive the decryption key locally.</Text>
      <View style={styles.verticallySpaced}>
        <TextInput
          onChangeText={(text) => setPassword(text)}
          value={password}
          secureTextEntry={true}
          placeholder="Password"
          autoCapitalize={'none'}
          style={styles.input}
        />
      </View>
      <View style={[styles.verticallySpaced, styles.mt20]}>
        <Button title="Unlock" onPress={() => setEncryptionKeyFromPassword(password)} />
      </View>
      <View style={styles.verticallySpaced}>
        <Button title="Sign Out" onPress={() => signOut()} color="red" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 40,
    padding: 12,
  },
  verticallySpaced: {
    paddingTop: 4,
    paddingBottom: 4,
    alignSelf: 'stretch',
  },
  mt20: {
    marginTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: 'gray',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    padding: 8,
    borderRadius: 4,
  }
});
