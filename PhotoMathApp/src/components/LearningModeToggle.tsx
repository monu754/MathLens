import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';

type Props = {
  enabled: boolean;
  onToggle: () => void;
};

export function LearningModeToggle({enabled, onToggle}: Props): React.JSX.Element {
  return (
    <Pressable style={styles.container} onPress={onToggle}>
      <View style={[styles.knob, enabled && styles.knobEnabled]} />
      <Text style={styles.text}>Learning Mode {enabled ? 'On' : 'Off'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  knob: {
    width: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: '#D7D1C7',
  },
  knobEnabled: {
    backgroundColor: '#2D936C',
  },
  text: {
    fontSize: 16,
    color: '#1E252B',
    fontWeight: '600',
  },
});
