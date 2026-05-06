import React, {useRef, useState, useEffect} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Camera, useCameraDevice, useCameraPermission, useFrameProcessor} from 'react-native-vision-camera';
import {Asset, launchImageLibrary} from 'react-native-image-picker';
import {useTextRecognition} from 'react-native-vision-camera-text-recognition';
import {useRunOnJS} from 'react-native-worklets-core';

import {BoundingBoxOverlay} from '../components/BoundingBoxOverlay';
import {solveEquation} from '../services/api';
import {useAppStore} from '../store/useAppStore';
import {RootStackParamList} from '../types';
import {fileUriToBase64, normalizeImageUri} from '../utils/image';

type Props = NativeStackScreenProps<RootStackParamList, 'Scanner'>;

type ScannerState = 'detecting' | 'ready' | 'processing' | 'error' | 'permission-denied' | 'selecting-gallery';

export function ScannerScreen({navigation, route}: Props): React.JSX.Element {
  const [state, setState] = useState<ScannerState>('detecting');
  const [currentText, setCurrentText] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('Could not read image. Try again.');
  const setLatestResult = useAppStore(store => store.setLatestResult);
  const setLatestScanThumbnail = useAppStore(store => store.setLatestScanThumbnail);

  const source = route.params?.source ?? 'camera';
  const device = useCameraDevice('back');
  const {hasPermission, requestPermission} = useCameraPermission();
  const cameraRef = useRef<Camera>(null);
  const hasOpenedGalleryRef = useRef(false);

  useEffect(() => {
    if (source !== 'camera') {
      return;
    }

    if (!hasPermission) {
      requestPermission().then((granted) => {
        if (!granted) {
          setState('permission-denied');
        }
      });
    }
  }, [hasPermission, requestPermission, source]);

  const {scanText} = useTextRecognition({
    language: 'latin',
  });

  const handleDetectedText = useRunOnJS((text: string) => {
    if (state === 'processing') return;
    if (text && text.trim().length > 0) {
      setCurrentText(text);
      if (state !== 'ready') setState('ready');
    } else {
      if (state !== 'detecting') setState('detecting');
    }
  }, [state]);

  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    const data = scanText(frame);
    const recognizedText = data
      .map(item => item.resultText)
      .filter(Boolean)
      .join('\n');

    if (recognizedText) {
      handleDetectedText(recognizedText);
    } else {
      handleDetectedText('');
    }
  }, [scanText, handleDetectedText]);

  async function processSolve(params: {
    imageBase64: string;
    imageUri: string;
    detectedText?: string;
  }): Promise<void> {
    const {imageBase64, imageUri, detectedText} = params;

    const normalizedDetectedText = detectedText?.trim();
    try {
      const result = normalizedDetectedText && normalizedDetectedText.length > 2
        ? await solveEquation({
            ocr_text: normalizedDetectedText,
            confidence: 0.95,
          })
        : await solveEquation({
            image_b64: imageBase64,
          });

      setLatestResult(result);
      setLatestScanThumbnail(normalizeImageUri(imageUri));
      navigation.replace('Result');
      setState('detecting');
      setErrorMessage('Could not read image. Try again.');
      return;
    } catch (ocrFirstError) {
      if (!normalizedDetectedText || normalizedDetectedText.length <= 2) {
        throw ocrFirstError;
      }
    }

    const fallbackResult = await solveEquation({
      image_b64: imageBase64,
    });

    setLatestResult(fallbackResult);
    setLatestScanThumbnail(normalizeImageUri(imageUri));
    navigation.replace('Result');
    setState('detecting');
    setErrorMessage('Could not read image. Try again.');
  }

  async function handleGalleryPick(): Promise<void> {
    setState('selecting-gallery');
    setErrorMessage('Could not read image. Try again.');

    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        includeBase64: true,
      });

      if (result.didCancel) {
        navigation.goBack();
        return;
      }

      if (result.errorMessage) {
        throw new Error(result.errorMessage);
      }

      const asset: Asset | undefined = result.assets?.[0];
      if (!asset?.uri) {
        throw new Error('No image was selected.');
      }

      const imageBase64 = asset.base64 ?? await fileUriToBase64(asset.uri);
      await processSolve({
        imageBase64,
        imageUri: asset.uri,
      });
    } catch (error) {
      console.error('Gallery selection error:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Could not read image. Try again.');
      setState('error');
    }
  }

  useEffect(() => {
    if (source !== 'gallery' || hasOpenedGalleryRef.current) {
      return;
    }

    hasOpenedGalleryRef.current = true;
    handleGalleryPick();
  }, [source]);

  async function handleCapture(): Promise<void> {
    if (state === 'processing' || !cameraRef.current) return;

    setState('processing');
    setErrorMessage('Could not read image. Try again.');
    try {
      const photo = await cameraRef.current.takePhoto();

      const imageUri = normalizeImageUri(photo.path);
      const imageBase64 = await fileUriToBase64(imageUri);

      await processSolve({
        imageBase64,
        imageUri,
        detectedText: currentText,
      });
    } catch (error) {
      console.error('Capture error:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Could not read image. Try again.');
      setState('error');
    }
  }

  if (source === 'gallery' && state === 'selecting-gallery') {
    return (
      <View style={styles.container}>
        <Text style={styles.stateLabel}>Opening gallery...</Text>
      </View>
    );
  }

  if (source === 'gallery' && state === 'error') {
    return (
      <View style={styles.container}>
        <Text style={styles.stateLabel}>{errorMessage}</Text>
        <Pressable style={styles.captureButton} onPress={handleGalleryPick}>
          <Text style={styles.captureLabel}>Try Gallery Again</Text>
        </Pressable>
      </View>
    );
  }

  if (source === 'gallery') {
    return (
      <View style={styles.container}>
        <Text style={styles.stateLabel}>Preparing gallery upload...</Text>
      </View>
    );
  }

  if (state === 'permission-denied' || !device) {
    return (
      <View style={styles.container}>
        <Text style={styles.stateLabel}>Camera access needed.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.preview}>
        <Camera
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={state !== 'processing'}
          photo={true}
          frameProcessor={frameProcessor}
        />
        <BoundingBoxOverlay ready={state === 'ready'} />
      </View>

      <Text style={styles.stateLabel}>
        {state === 'processing'
          ? 'Reading equation...'
          : state === 'error'
            ? errorMessage
            : state === 'ready'
              ? 'Ready to capture'
              : 'Detecting equation'}
      </Text>

      <Pressable
        style={[styles.captureButton, state === 'processing' && styles.captureButtonDisabled]}
        disabled={state === 'processing'}
        onPress={handleCapture}>
        <Text style={styles.captureLabel}>Capture</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
    backgroundColor: '#FAF9F6',
  },
  preview: {
    flex: 1,
    backgroundColor: '#1E252B',
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 0,
  },
  stateLabel: {
    textAlign: 'center',
    color: '#1E252B',
    fontSize: 16,
    fontWeight: '600',
    marginVertical: 24,
  },
  captureButton: {
    height: 64,
    borderRadius: 32,
    backgroundColor: '#C3423F',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  captureButtonDisabled: {
    opacity: 0.65,
  },
  captureLabel: {
    color: '#FFFDF8',
    fontSize: 18,
    fontWeight: '800',
  },
});
