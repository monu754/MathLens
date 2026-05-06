import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

type Props = {
  index: number;
  text: string;
};

export function StepCard({index, text}: Props): React.JSX.Element {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Step {index}</Text>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFDF8',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#D7D1C7',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: '#114B5F',
    marginBottom: 6,
  },
  text: {
    fontSize: 16,
    color: '#1E252B',
    lineHeight: 22,
  },
});
