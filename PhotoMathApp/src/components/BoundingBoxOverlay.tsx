import React from 'react';
import {StyleSheet, View} from 'react-native';

type Props = {
  ready?: boolean;
};

export function BoundingBoxOverlay({ready = false}: Props): React.JSX.Element {
  return <View style={[styles.box, ready && styles.ready]} />;
}

const styles = StyleSheet.create({
  box: {
    width: '78%',
    height: 160,
    borderWidth: 3,
    borderRadius: 24,
    borderColor: '#3A86FF',
    backgroundColor: 'transparent',
  },
  ready: {
    borderColor: '#2D936C',
  },
});
