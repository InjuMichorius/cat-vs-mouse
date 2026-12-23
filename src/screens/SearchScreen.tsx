import { Flag, Search, Volume2 } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Button3D from '../components/Button3D';
import type { GameAction, GameState, RoundOutcome } from '../game/types';
import { playSound, startSearchLockScreen, stopSearchLockScreen, unlockAudio } from '../services/soundEngine';
import { colors, radius, spacing, typography } from '../theme';

type Props = {
  state: GameState;
  dispatch: Dispatch<GameAction>;
};

export default function SearchScreen({ state, dispatch }: Props) {
  const { rules, scheduledMomentsSec } = state;
  const seeker = state.players[state.currentSeekerIndex];
  const seekerName = seeker?.name ?? 'HUNTER';

  const startTimeRef = useRef<number | null>(null);
  const firedRef = useRef<Set<number>>(new Set());
  const finishedRef = useRef(false);
  const flashTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const progress = useRef(new Animated.Value(1)).current;

  const [flash, setFlash] = useState(false);

  const finish = useCallback(
    (outcome: RoundOutcome) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      stopSearchLockScreen();
      const now = Date.now();
      const elapsed = (now - (startTimeRef.current ?? now)) / 1000;
      dispatch({ type: 'FINISH_ROUND', outcome, durationSec: Math.min(rules.searchTimeSec, elapsed) });
    },
    [dispatch, rules.searchTimeSec],
  );

  useEffect(() => {
    progress.setValue(1);
    const animation = Animated.timing(progress, {
      toValue: 0,
      duration: Math.max(1, rules.searchTimeSec * 1000),
      easing: Easing.linear,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, rules.searchTimeSec]);

  useEffect(() => {
    void unlockAudio().then(() => startSearchLockScreen(() => finish('found')));
    startTimeRef.current = Date.now();

    const tick = () => {
      const now = Date.now();
      const elapsed = (now - (startTimeRef.current ?? now)) / 1000;
      const left = Math.max(0, Math.ceil(rules.searchTimeSec - elapsed));

      scheduledMomentsSec.forEach((moment) => {
        if (elapsed >= moment && !firedRef.current.has(moment)) {
          firedRef.current.add(moment);
          void playSound(rules.soundType);
          dispatch({ type: 'RECORD_SOUND' });
          setFlash(true);
          flashTimersRef.current.push(setTimeout(() => setFlash(false), 280));
        }
      });

      if (left <= 0) {
        finish('timeUp');
      }
    };

    const interval = setInterval(tick, 100);
    tick();
    return () => {
      clearInterval(interval);
      stopSearchLockScreen();
    };
  }, [dispatch, finish, rules.searchTimeSec, rules.soundType, scheduledMomentsSec]);

  useEffect(() => {
    const timers = flashTimersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const lineWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      {flash && (
        <View pointerEvents="none" style={styles.flash}>
          <View style={styles.flashCard}>
            <Text style={styles.flashText}>SOUND!</Text>
          </View>
        </View>
      )}

      <View style={styles.header}>
        <View style={styles.badge}>
          <Search size={16} color={colors.text} strokeWidth={2.5} />
          <Text style={styles.badgeText}>SEARCH IN PROGRESS</Text>
        </View>
        <Text style={styles.seeker}>
          SEEKER: <Text style={styles.highlight}>{seekerName.toUpperCase()}</Text>
        </Text>
      </View>

      <View style={styles.center}>
        <View style={styles.progressCard}>
          <Text style={styles.progressLabel}>TIME LEFT</Text>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: lineWidth }]} />
          </View>
        </View>

        <View style={styles.soundsRow}>
          <View style={styles.soundsIcon}>
            <Volume2 size={18} color={colors.text} strokeWidth={2.4} />
          </View>
          <Text style={styles.soundsText}>
            {state.soundsPlayedThisRound} SOUND{state.soundsPlayedThisRound === 1 ? '' : 'S'} PLAYED
          </Text>
        </View>
      </View>

      <Button3D
        variant="primary"
        size="lg"
        accessibilityRole="button"
        accessibilityLabel="I FOUND IT!"
        onPress={() => finish('found')}
      >
        <Flag size={24} color={colors.onPrimary} fill={colors.onPrimary} strokeWidth={2} />
        <Text style={styles.foundButtonText}>I FOUND IT!</Text>
      </Button3D>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  flash: { ...StyleSheet.absoluteFill, zIndex: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.overlay },
  flashCard: { backgroundColor: colors.butter, paddingHorizontal: spacing.xxl, paddingVertical: spacing.lg, borderRadius: radius.lg, borderWidth: 3, borderColor: colors.butterDark, transform: [{ rotate: '-5deg' }] },
  flashText: { ...typography.hero, color: colors.text },
  header: { paddingTop: spacing.lg, gap: spacing.md },
  badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.sky, borderWidth: 2, borderColor: colors.skyDark },
  badgeText: { ...typography.caption, color: colors.text },
  seeker: { ...typography.body, color: colors.textMuted },
  highlight: { color: colors.text },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  progressCard: { width: '100%', backgroundColor: colors.band, padding: spacing.lg, borderRadius: radius.lg },
  progressLabel: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.md, textAlign: 'center' },
  progressTrack: { width: '100%', height: 18, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.mint },
  soundsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xl },
  soundsIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.lavenderDark },
  soundsText: { ...typography.label, color: colors.text },
  foundButtonText: { ...typography.heading, fontSize: 22, color: colors.onPrimary },
});
