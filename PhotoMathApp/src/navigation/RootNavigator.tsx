import React, {useEffect} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {HomeScreen} from '../screens/HomeScreen';
import {HistoryScreen} from '../screens/HistoryScreen';
import {OnboardingScreen} from '../screens/OnboardingScreen';
import {ResultScreen} from '../screens/ResultScreen';
import {ScannerScreen} from '../screens/ScannerScreen';
import {useAppStore} from '../store/useAppStore';
import {RootStackParamList} from '../types';
import {getSettings} from '../services/storage';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator(): React.JSX.Element {
  const loadBootstrapData = useAppStore(state => state.loadBootstrapData);
  const settings = getSettings();

  useEffect(() => {
    loadBootstrapData();
  }, [loadBootstrapData]);

  return (
    <Stack.Navigator
      initialRouteName={settings.onboarding_complete ? 'Home' : 'Onboarding'}
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: {backgroundColor: '#F4F1EA'},
        headerTintColor: '#1E252B',
        contentStyle: {backgroundColor: '#F4F1EA'},
      }}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{headerShown: false}} />
      <Stack.Screen name="Home" component={HomeScreen} options={{title: 'MathLens'}} />
      <Stack.Screen name="Scanner" component={ScannerScreen} options={{title: 'Scan Problem'}} />
      <Stack.Screen name="Result" component={ResultScreen} options={{title: 'Solution'}} />
      <Stack.Screen name="History" component={HistoryScreen} options={{title: 'History'}} />
    </Stack.Navigator>
  );
}
