import React, {useMemo, useState} from 'react';
import {FlatList, StyleSheet, Text, TextInput, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {HistoryCard} from '../components/HistoryCard';
import {useAppStore} from '../store/useAppStore';
import {RootStackParamList} from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'History'>;

export function HistoryScreen({navigation}: Props): React.JSX.Element {
  const history = useAppStore(store => store.history);
  const setLatestResult = useAppStore(store => store.setLatestResult);
  const setLatestScanThumbnail = useAppStore(store => store.setLatestScanThumbnail);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return history;
    }
    return history.filter(item => item.equation_final.toLowerCase().includes(normalized));
  }, [history, query]);

  if (history.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>No problems solved yet</Text>
        <Text style={styles.emptyText}>Start scanning to build your history.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        value={query}
        onChangeText={setQuery}
        placeholder="Search equations"
      />
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <HistoryCard
            item={item}
            onPress={() => {
              setLatestResult({
                equation: item.equation_final,
                solve_type: item.solve_type,
                steps: item.steps,
                answer: item.answer,
                confidence: null,
              });
              setLatestScanThumbnail(item.image_thumbnail || null);
              navigation.navigate('Result', {historyId: item.id});
            }}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  search: {
    backgroundColor: '#FFFDF8',
    borderWidth: 1,
    borderColor: '#D7D1C7',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
    color: '#1E252B',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1E252B',
    marginBottom: 8,
  },
  emptyText: {
    color: '#6D747A',
    textAlign: 'center',
  },
});
