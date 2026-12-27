import { AlarmClock, ArrowLeft, Minus, Play, Plus } from 'lucide-react-native';
import type { Dispatch } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import BottomFade from '../components/BottomFade';
import Button3D from '../components/Button3D';
import type { GameAction, GameState, ScheduleMode } from '../game/types';
import { colors, radius, spacing, typography } from '../theme';

type Props = {
  state: GameState;
  dispatch: Dispatch<GameAction>;
};

const MIN_MINUTES = 1;
const MAX_MINUTES = 10;
const TABS: { value: ScheduleMode; label: string }[] = [
  { value: 'manual', label: 'SELF' },
  { value: 15, label: 'EVERY 15S' },
  { value: 30, label: 'EVERY 30S' },
  { value: 45, label: 'EVERY 45S' },
  { value: 60, label: 'EVERY 60S' },
];

export default function RulesScreen({ state, dispatch }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(menuAnim, {
      toValue: menuOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [menuAnim, menuOpen]);

  const updateRules = (rules: Partial<GameState['rules']>) => dispatch({ type: 'UPDATE_RULES', rules });
  const minutes = Math.round(state.rules.searchTimeSec / 60);

  const setMinutes = (next: number) => {
    const clamped = Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, next));
    updateRules({ searchTimeSec: clamped * 60 });
  };

  const setMode = (mode: ScheduleMode) => {
    updateRules({ scheduleMode: mode });
    state.scheduledMomentsSec.forEach((moment) =>
      dispatch({ type: 'REMOVE_SCHEDULED_MOMENT', momentSec: moment }),
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => dispatch({ type: 'BACK' })}
          hitSlop={10}
          style={styles.backButton}
        >
          <ArrowLeft size={22} color={colors.text} strokeWidth={2.4} />
        </Pressable>
        <Text style={styles.title}>GAME SETTINGS</Text>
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
        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <View style={styles.iconBadge}>
              <AlarmClock size={18} color={colors.text} strokeWidth={2.4} />
            </View>
            <Text style={styles.sectionTitleText}>SEARCH TIME</Text>
          </View>
          <Text style={styles.hint}>How long the hunters have to search.</Text>
          <View style={styles.stepper}>
            <Button3D
              variant="secondary"
              size="square"
              accessibilityRole="button"
              accessibilityLabel="Decrease search time"
              disabled={minutes <= MIN_MINUTES}
              onPress={() => setMinutes(minutes - 1)}
              style={styles.stepperButton}
            >
              <Minus size={22} color={colors.text} strokeWidth={2.6} />
            </Button3D>
            <View style={styles.stepperCenter}>
              <Text style={styles.stepperValue}>{minutes}</Text>
              <Text style={styles.stepperUnit}>MINUTES</Text>
            </View>
            <Button3D
              variant="secondary"
              size="square"
              accessibilityRole="button"
              accessibilityLabel="Increase search time"
              disabled={minutes >= MAX_MINUTES}
              onPress={() => setMinutes(minutes + 1)}
              style={styles.stepperButton}
            >
              <Plus size={22} color={colors.text} strokeWidth={2.6} />
            </Button3D>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <View style={[styles.iconBadge, styles.iconBadgeLavender]}>
              <Play size={16} color={colors.text} strokeWidth={2.4} />
            </View>
            <Text style={styles.sectionTitleText}>SOUND SCHEDULE</Text>
          </View>
          <Text style={styles.hint}>Choose how often a sound plays, or place them yourself.</Text>
          <View style={styles.tabs}>
            {TABS.map((tab) => {
              const active = state.rules.scheduleMode === tab.value;
              return (
                <Pressable
                  key={String(tab.value)}
                  accessibilityRole="button"
                  accessibilityLabel={tab.label}
                  onPress={() => setMode(tab.value)}
                  style={[styles.option, styles.tab, active && styles.optionSelected]}
                >
                  <Text style={[styles.tabText, !active && styles.inactiveText]}>{tab.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footerArea}>
        <BottomFade />
        <View style={styles.footer}>
          <Button3D
            variant="primary"
            size="lg"
            accessibilityRole="button"
            accessibilityLabel="Start Game"
            onPress={() => dispatch({ type: 'START_GAME' })}
          >
            <Play size={21} color={colors.onPrimary} fill={colors.onPrimary} strokeWidth={2} />
            <Text style={styles.primaryButtonText}>START GAME</Text>
          </Button3D>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, marginBottom: spacing.xl },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  menuButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  menuPopover: { position: 'absolute', top: 80, right: spacing.xl, width: 180, zIndex: 5 },
  menuText: { ...typography.heading, color: colors.text, fontSize: 14 },
  bars: { width: 24, gap: 5 },
  bar: { height: 3, borderRadius: 2, backgroundColor: colors.text },
  title: { ...typography.heading, color: colors.text, textAlign: 'center', flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: spacing.lg },
  section: { padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.band, marginBottom: spacing.lg },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  iconBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.butter, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.butterDark },
  iconBadgeLavender: { backgroundColor: colors.lavender, borderColor: colors.lavenderDark },
  sectionTitleText: { ...typography.heading, color: colors.text },
  hint: { ...typography.body, color: colors.textMuted, marginTop: spacing.sm, fontSize: 14, lineHeight: 20 },
  option: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderStyle: 'dashed', borderColor: 'transparent', borderRadius: radius.md },
  optionSelected: { borderColor: colors.text },
  inactiveText: { color: colors.textMuted },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg, marginTop: spacing.lg },
  stepperButton: { width: 56, height: 56, minHeight: 56, borderRadius: radius.pill },
  stepperCenter: { minWidth: 120, alignItems: 'center' },
  stepperValue: { ...typography.score, color: colors.text, textAlign: 'center' },
  stepperUnit: { ...typography.caption, color: colors.textMuted },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  tab: { minHeight: 44, paddingHorizontal: spacing.md },
  tabText: { ...typography.caption, color: colors.text },
  footerArea: { zIndex: 2 },
  footer: { paddingTop: spacing.sm, paddingBottom: spacing.lg },
  primaryButtonText: { ...typography.heading, color: colors.onPrimary },
});
