import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {getSettings, saveSettings} from '../services/storage';
import {RootStackParamList} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

export function OnboardingScreen({navigation}: Props): React.JSX.Element {
  function finishOnboarding(): void {
    const settings = getSettings();
    saveSettings({...settings, onboarding_complete: true});
    navigation.replace('Home');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Learn the path, not just the answer</Text>
      <Text style={styles.body}>
        Scan a printed problem, review the detected equation, and move through each solving step at
        your own pace.
      </Text>
      <Text style={styles.body}>
        You can capture or upload a problem image, then correct the equation manually whenever OCR
        needs help.
      </Text>
      <Pressable style={styles.button} onPress={finishOnboarding}>
        <Text style={styles.buttonText}>Get Started</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#114B5F',
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    color: '#FFFDF8',
    marginBottom: 16,
  },
  body: {
    color: '#E6EEF0',
    fontSize: 17,
    lineHeight: 25,
    marginBottom: 16,
  },
  button: {
    marginTop: 12,
    backgroundColor: '#F4B942',
    borderRadius: 20,
    paddingVertical: 18,
    alignItems: 'center',
  },
  buttonText: {
    color: '#1E252B',
    fontSize: 17,
    fontWeight: '800',
  },
});
