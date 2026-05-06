import React from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';

import {HistoryRecord} from '../types';

type Props = {
  item: HistoryRecord;
  onPress: () => void;
};

export function HistoryCard({item, onPress}: Props): React.JSX.Element {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Text style={styles.equation}>{item.equation_final}</Text>
      <Text style={styles.meta}>{`${item.solve_type} | ${new Date(item.created_at).toLocaleDateString()}`}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFDF8',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#D7D1C7',
    padding: 16,
    marginBottom: 12,
  },
  equation: {
    fontSize: 17,
    color: '#1E252B',
    fontWeight: '700',
    marginBottom: 6,
  },
  meta: {
    color: '#6D747A',
    fontSize: 13,
  },
});
