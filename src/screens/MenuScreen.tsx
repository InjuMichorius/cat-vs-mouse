import { Globe, HelpCircle, Play, Settings } from 'lucide-react-native';
import type { Dispatch } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Button3D from '../components/Button3D';
import type { GameAction } from '../game/types';
import { unlockAudio } from '../services/soundEngine';
import { colors, spacing, typography } from '../theme';

type Props = {
  dispatch: Dispatch<GameAction>;
};

export default function MenuScreen({ dispatch }: Props) {
  const start = () => {
    void unlockAudio();
    dispatch({ type: 'START_GAME' });
  };

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Image
          source={require('../../assets/images/mouse-vs-cat.png')}
          style={styles.heroImage}
          resizeMode="contain"
          accessibilityLabel="Mouse vs Cat"
        />
        <Text style={styles.subtitle}>Hide the phone. Find the sound.</Text>
      </View>

      <View style={styles.panel}>
        <Button3D
          variant="primary"
          size="lg"
          accessibilityRole="button"
          accessibilityLabel="Start game"
          onPress={start}
        >
          <Play size={22} color={colors.onPrimary} fill={colors.onPrimary} strokeWidth={2} />
          <Text style={styles.primaryButtonText}>START GAME</Text>
        </Button3D>

        <Button3D
          accessibilityRole="button"
          accessibilityLabel="How to play"
          onPress={() => dispatch({ type: 'SHOW_HOW_TO_PLAY' })}
        >
          <HelpCircle size={20} color={colors.text} strokeWidth={2.4} />
          <Text style={styles.secondaryButtonText}>HOW TO PLAY</Text>
        </Button3D>

        <Button3D
          accessibilityRole="button"
          accessibilityLabel="Settings"
          onPress={() => dispatch({ type: 'SHOW_SETTINGS' })}
        >
          <Settings size={20} color={colors.text} strokeWidth={2.4} />
          <Text style={styles.secondaryButtonText}>SETTINGS</Text>
        </Button3D>

        <Button3D
          accessibilityRole="button"
          accessibilityLabel="Languages"
          onPress={() => dispatch({ type: 'SHOW_LANGUAGE' })}
        >
          <Globe size={20} color={colors.text} strokeWidth={2.4} />
          <Text style={styles.secondaryButtonText}>LANGUAGES</Text>
        </Button3D>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  hero: {
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  heroImage: {
    width: '100%',
    maxWidth: 420,
    maxHeight: 200,
    aspectRatio: 1344 / 756,
    resizeMode: 'contain',
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  panel: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 280,
    gap: spacing.md,
  },
  primaryButtonText: {
    ...typography.heading,
    color: colors.onPrimary,
  },
  secondaryButtonText: {
    ...typography.heading,
    color: colors.text,
  },
});
