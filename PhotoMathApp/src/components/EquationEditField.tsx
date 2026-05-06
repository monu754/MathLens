import React from 'react';
import {StyleSheet, TextInput} from 'react-native';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
};

export function EquationEditField({value, onChangeText}: Props): React.JSX.Element {
  return (
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
      placeholder="Detected equation"
      autoCapitalize="none"
      autoCorrect={false}
      multiline
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: '#FFFDF8',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#D7D1C7',
    padding: 16,
    color: '#1E252B',
    fontSize: 18,
  },
});
