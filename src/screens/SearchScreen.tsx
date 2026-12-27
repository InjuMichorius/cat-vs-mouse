import { Flag, Volume2 } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import BottomFade from '../components/BottomFade';
import Button3D from '../components/Button3D';
import { CatAvatarCard, NAME_PILL_COLORS } from '../components/CatAvatar';
import type { GameAction, GameState, RoundOutcome } from '../game/types';
import { playSound, startSearchLockScreen, stopSearchLockScreen, unlockAudio } from '../services/soundEngine';
import { colors, radius, spacing, typography } from '../theme';

type Props = {
  state: GameState;
  dispatch: Dispatch<GameAction>;
};

export default function SearchScreen({ state, dispatch }: Props) {
  const { rules, scheduledMomentsSec } = state;

  const startTimeRef = useRef<number | null>(null);
  const firedRef = useRef<Set<number>>(new Set());
  const finishedRef = useRef(false);
  const flashTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const progress = useRef(new Animated.Value(1)).current;
  const menuAnim = useRef(new Animated.Value(0)).current;

  const [flash, setFlash] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedFinderId, setSelectedFinderId] = useState<string | null>(null);

  const finish = useCallback(
    (outcome: RoundOutcome, finderId?: string) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      stopSearchLockScreen();
      const now = Date.now();
      const elapsed = (now - (startTimeRef.current ?? now)) / 1000;
      dispatch({
        type: 'FINISH_ROUND',
        outcome,
        durationSec: Math.min(rules.searchTimeSec, elapsed),
        finderId,
      });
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
    Animated.timing(menuAnim, {
      toValue: menuOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [menuAnim, menuOpen]);

  useEffect(() => {
    const timers = flashTimersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const lineWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  const hunters = state.players
    .map((player, index) => ({ player, index }))
    .filter(({ index }) => index !== state.currentHiderIndex);

  const hunterRows: typeof hunters[] = [];
  for (let i = 0; i < hunters.length; i += 3) {
    hunterRows.push(hunters.slice(i, i + 3));
  }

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
        <View style={styles.headerSpacer} />
        <Text style={styles.title}>FOUND IT!</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open menu"
          onPress={() => setMenuOpen((open) => !open)}
          hitSlop={10}
          style={styles.menuButton}
        >
          <View style={styles.bars} pointerEvents="none">
            <Animated.View
              style={[
                styles.bar,
                {
                  transform: [
                    { translateY: menuAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 8] }) },
                    { rotate: menuAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) },
                  ],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.bar,
                { opacity: menuAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) },
              ]}
            />
            <Animated.View
              style={[
                styles.bar,
                {
                  transform: [
                    { translateY: menuAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) },
                    { rotate: menuAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-45deg'] }) },
                  ],
                },
              ]}
            />
          </View>
        </Pressable>
      </View>

      {menuOpen && (
        <View style={styles.menuPopover}>
          <Button3D
            variant="secondary"
            size="md"
            accessibilityRole="button"
            accessibilityLabel="Main menu"
            onPress={() => {
              setMenuOpen(false);
              dispatch({ type: 'RESET_TO_MENU' });
            }}
          >
            <Text style={styles.menuText}>MAIN MENU</Text>
          </Button3D>
        </View>
      )}

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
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

        <Text style={styles.selectionTitle}>WHO FOUND THE PHONE?</Text>
        <View style={styles.grid}>
          {hunterRows.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.gridRow}>
              {row.map(({ player, index }) => (
                <CatAvatarCard
                  key={player.id}
                  name={player.name}
                  colorIndex={index % NAME_PILL_COLORS.length}
                  selected={selectedFinderId === player.id}
                  outlineAvatar
                  onPress={() => setSelectedFinderId(player.id)}
                  style={styles.avatarCard}
                />
              ))}
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footerArea}>
        <BottomFade />
        <View style={styles.footer}>
          <Button3D
            variant="primary"
            size="lg"
            accessibilityRole="button"
            accessibilityLabel="I FOUND IT!"
            disabled={!selectedFinderId}
            onPress={() => finish('found', selectedFinderId ?? undefined)}
          >
            <Flag size={24} color={colors.onPrimary} fill={colors.onPrimary} strokeWidth={2} />
            <Text style={styles.foundButtonText}>I FOUND IT!</Text>
          </Button3D>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  flash: { ...StyleSheet.absoluteFill, zIndex: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.overlay },
  flashCard: { backgroundColor: colors.butter, paddingHorizontal: spacing.xxl, paddingVertical: spacing.lg, borderRadius: radius.lg, borderWidth: 3, borderColor: colors.butterDark, transform: [{ rotate: '-5deg' }] },
  flashText: { ...typography.hero, color: colors.text },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, marginBottom: spacing.md },
  headerSpacer: { width: 44, height: 44 },
  menuButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  menuPopover: { position: 'absolute', top: 64, right: spacing.xl, width: 180, zIndex: 5 },
  menuText: { ...typography.heading, color: colors.text, fontSize: 14 },
  bars: { width: 24, gap: 5 },
  bar: { height: 3, borderRadius: 2, backgroundColor: colors.text },
  title: { ...typography.heading, color: colors.text, textAlign: 'center', flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: spacing.lg },
  progressCard: { width: '100%', backgroundColor: colors.band, padding: spacing.lg, borderRadius: radius.lg },
  progressLabel: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.md, textAlign: 'center' },
  progressTrack: { width: '100%', height: 18, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.mint },
  soundsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, marginTop: spacing.lg },
  soundsIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.lavenderDark },
  soundsText: { ...typography.label, color: colors.text },
  selectionTitle: { ...typography.heading, color: colors.text, textAlign: 'center', marginTop: spacing.xl, marginBottom: spacing.md },
  grid: { gap: spacing.md },
  gridRow: { flexDirection: 'row', gap: spacing.sm },
  avatarCard: { flex: 1 },
  footerArea: { zIndex: 2 },
  footer: { paddingTop: spacing.sm, paddingBottom: spacing.lg },
  foundButtonText: { ...typography.heading, fontSize: 22, color: colors.onPrimary },
});
