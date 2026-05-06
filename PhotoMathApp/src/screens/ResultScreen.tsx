import React, {useMemo, useRef, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {EquationEditField} from '../components/EquationEditField';
import {LearningModeToggle} from '../components/LearningModeToggle';
import {StepCard} from '../components/StepCard';
import {solveEquation} from '../services/api';
import {useAppStore} from '../store/useAppStore';
import {RootStackParamList} from '../types';
import {buildHistoryRecord} from '../utils/history';

type Props = NativeStackScreenProps<RootStackParamList, 'Result'>;

export function ResultScreen({navigation, route}: Props): React.JSX.Element {
  const latestResult = useAppStore(store => store.latestResult);
  const learningModeEnabled = useAppStore(store => store.learningModeEnabled);
  const setLearningModeEnabled = useAppStore(store => store.setLearningModeEnabled);
  const setLatestResult = useAppStore(store => store.setLatestResult);
  const appendHistory = useAppStore(store => store.appendHistory);
  const latestScanThumbnail = useAppStore(store => store.latestScanThumbnail);
  const lastSavedResultRef = useRef<typeof latestResult>(null);

  const [equation, setEquation] = useState(latestResult?.equation ?? '');
  const [revealedSteps, setRevealedSteps] = useState(1);
  const [showAnswer, setShowAnswer] = useState(!learningModeEnabled);

  React.useEffect(() => {
    setEquation(latestResult?.equation ?? '');
    setRevealedSteps(1);
    setShowAnswer(!learningModeEnabled);
  }, [latestResult, learningModeEnabled, route.params?.historyId]);

  React.useEffect(() => {
    if (!latestResult || route.params?.historyId) {
      return;
    }

    if (lastSavedResultRef.current === latestResult) {
      return;
    }

    const record = buildHistoryRecord({
      result: latestResult,
      equationRaw: equation || latestResult.equation,
      imageThumbnail: latestScanThumbnail,
    });
    appendHistory(record);
    lastSavedResultRef.current = latestResult;
  }, [latestResult, route.params?.historyId, equation, latestScanThumbnail, appendHistory]);

  const visibleSteps = useMemo(() => {
    if (!latestResult) {
      return [];
    }
    return learningModeEnabled ? latestResult.steps.slice(0, revealedSteps) : latestResult.steps;
  }, [latestResult, learningModeEnabled, revealedSteps]);

  async function handleResubmit(): Promise<void> {
    const result = await solveEquation({ocr_text: equation, confidence: latestResult?.confidence ?? 1});
    setLatestResult(result);
    if (route.params?.historyId) {
      navigation.setParams({historyId: undefined});
    }
    setRevealedSteps(1);
    setShowAnswer(!learningModeEnabled);
  }

  if (!latestResult) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>No result yet</Text>
        <Text style={styles.emptyText}>Capture a problem first to see the solution flow.</Text>
      </View>
    );
  }

  const canRevealAnswer = !learningModeEnabled || revealedSteps >= latestResult.steps.length;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.sectionLabel}>Detected Equation</Text>
      <EquationEditField value={equation} onChangeText={setEquation} />

      <Pressable style={styles.retryButton} onPress={handleResubmit}>
        <Text style={styles.retryLabel}>Re-solve Edited Equation</Text>
      </Pressable>

      <LearningModeToggle
        enabled={learningModeEnabled}
        onToggle={() => {
          const nextValue = !learningModeEnabled;
          setLearningModeEnabled(nextValue);
          setShowAnswer(!nextValue);
          setRevealedSteps(1);
        }}
      />

      <Text style={styles.prompt}>Is this correct? Review the steps before revealing the answer.</Text>

      {visibleSteps.map((step, index) => (
        <StepCard key={`${index}-${step}`} index={index + 1} text={step} />
      ))}

      {learningModeEnabled && revealedSteps < latestResult.steps.length ? (
        <Pressable style={styles.secondaryButton} onPress={() => setRevealedSteps(value => value + 1)}>
          <Text style={styles.secondaryLabel}>Next Step</Text>
        </Pressable>
      ) : null}

      {canRevealAnswer ? (
        <Pressable style={styles.primaryButton} onPress={() => setShowAnswer(true)}>
          <Text style={styles.primaryLabel}>Reveal Answer</Text>
        </Pressable>
      ) : (
        <View style={styles.lockedAnswer}>
          <Text style={styles.lockedText}>Reveal Answer unlocks after all steps are viewed.</Text>
        </View>
      )}

      {showAnswer ? (
        <View style={styles.answerCard}>
          <Text style={styles.answerLabel}>Final Answer</Text>
          <Text style={styles.answerText}>{latestResult.answer}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#114B5F',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  prompt: {
    color: '#6D747A',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  retryButton: {
    marginTop: 12,
    marginBottom: 10,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: '#F4B942',
  },
  retryLabel: {
    fontWeight: '700',
    color: '#1E252B',
  },
  primaryButton: {
    backgroundColor: '#114B5F',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  primaryLabel: {
    color: '#FFFDF8',
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryButton: {
    backgroundColor: '#FFFDF8',
    borderWidth: 1,
    borderColor: '#D7D1C7',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  secondaryLabel: {
    color: '#1E252B',
    fontSize: 16,
    fontWeight: '700',
  },
  lockedAnswer: {
    borderRadius: 18,
    padding: 16,
    marginTop: 12,
    backgroundColor: '#ECE7DE',
  },
  lockedText: {
    color: '#6D747A',
    textAlign: 'center',
  },
  answerCard: {
    marginTop: 16,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#2D936C',
  },
  answerLabel: {
    color: '#DFF3EA',
    textTransform: 'uppercase',
    fontWeight: '700',
    fontSize: 12,
    marginBottom: 6,
  },
  answerText: {
    color: '#FFFDF8',
    fontSize: 22,
    fontWeight: '800',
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
    lineHeight: 22,
  },
});
