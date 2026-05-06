import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {RootStackParamList} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({navigation}: Props): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.kicker}>Printed math, explained properly</Text>
      <Text style={styles.title}>Point your camera at any math problem</Text>
      <Text style={styles.subtitle}>
        Scan, correct the equation if needed, then walk through each solving step.
      </Text>

      <Pressable
        style={styles.primaryButton}
        onPress={() => navigation.navigate('Scanner', {source: 'camera'})}>
        <Text style={styles.primaryLabel}>Scan With Camera</Text>
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={() => navigation.navigate('Scanner', {source: 'gallery'})}>
        <Text style={styles.secondaryLabel}>Upload From Gallery</Text>
      </Pressable>

      <Pressable style={styles.linkButton} onPress={() => navigation.navigate('History')}>
        <Text style={styles.linkLabel}>View History</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  kicker: {
    color: '#114B5F',
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    color: '#1E252B',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#6D747A',
    marginBottom: 28,
  },
  primaryButton: {
    backgroundColor: '#114B5F',
    borderRadius: 22,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 14,
  },
  primaryLabel: {
    color: '#FFFDF8',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#F4B942',
    borderRadius: 22,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 18,
  },
  secondaryLabel: {
    color: '#1E252B',
    fontSize: 18,
    fontWeight: '700',
  },
  linkButton: {
    alignItems: 'center',
  },
  linkLabel: {
    color: '#114B5F',
    fontSize: 16,
    fontWeight: '700',
  },
});
