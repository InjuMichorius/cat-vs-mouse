import { Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { Nunito_700Bold } from '@expo-google-fonts/nunito';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useReducer } from 'react';
import type { Dispatch } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { gameReducer, initialState } from './src/game/gameReducer';
import type { GameAction, GameState } from './src/game/types';
import HideSetupScreen from './src/screens/HideSetupScreen';
import HowToPlayScreen from './src/screens/HowToPlayScreen';
import LanguageScreen from './src/screens/LanguageScreen';
import MenuScreen from './src/screens/MenuScreen';
import PlayersScreen from './src/screens/PlayersScreen';
import RulesScreen from './src/screens/RulesScreen';
import SearchScreen from './src/screens/SearchScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SummaryScreen from './src/screens/SummaryScreen';
import WinnerScreen from './src/screens/WinnerScreen';
import { setHapticsEnabled, setSoundEnabled } from './src/services/soundEngine';
import { colors } from './src/theme';

function renderScreen(state: GameState, dispatch: Dispatch<GameAction>) {
  switch (state.phase) {
    case 'MENU':
      return <MenuScreen dispatch={dispatch} />;
    case 'HOW_TO_PLAY':
      return <HowToPlayScreen dispatch={dispatch} />;
    case 'SETTINGS':
      return <SettingsScreen state={state} dispatch={dispatch} />;
    case 'LANGUAGE':
      return <LanguageScreen state={state} dispatch={dispatch} />;
    case 'SETUP_PLAYERS':
      return <PlayersScreen state={state} dispatch={dispatch} />;
    case 'SETUP_RULES':
      return <RulesScreen state={state} dispatch={dispatch} />;
    case 'PLAYER_HIDE_SETUP':
      return <HideSetupScreen state={state} dispatch={dispatch} />;
    case 'SEARCHING':
      return <SearchScreen state={state} dispatch={dispatch} />;
    case 'ROUND_SUMMARY':
      return <SummaryScreen state={state} dispatch={dispatch} />;
    case 'GAME_OVER':
      return <WinnerScreen state={state} dispatch={dispatch} />;
    default:
      return null;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [fontsLoaded] = useFonts({ Fredoka_600SemiBold, Fredoka_700Bold, Nunito_700Bold });

  useEffect(() => {
    setSoundEnabled(state.settings.soundEnabled);
    setHapticsEnabled(state.settings.hapticsEnabled);
  }, [state.settings.hapticsEnabled, state.settings.soundEnabled]);

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root}>
        <StatusBar style="dark" />
        {renderScreen(state, dispatch)}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
