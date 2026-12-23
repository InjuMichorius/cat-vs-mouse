import { AlarmClock, ArrowLeft, Minus, Play, Plus, Trash2 } from 'lucide-react-native';
import type { Dispatch } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Button3D from '../components/Button3D';
import { MOMENT_STEP_SEC } from '../game/gameReducer';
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
];

function formatTime(seconds: number) {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const remainder = total % 60;
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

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
  const isManual = state.rules.scheduleMode === 'manual';
  const total = state.rules.searchTimeSec;
  const minutes = Math.round(total / 60);

  const setMinutes = (next: number) => {
    const clamped = Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, next));
    updateRules({ searchTimeSec: clamped * 60 });
    if (isManual) {
      state.scheduledMomentsSec
        .filter((moment) => moment > clamped * 60)
        .forEach((moment) => dispatch({ type: 'REMOVE_SCHEDULED_MOMENT', momentSec: moment }));
    }
  };

  const setMode = (mode: ScheduleMode) => {
    updateRules({ scheduleMode: mode });
    if (mode !== 'manual') {
      state.scheduledMomentsSec.forEach((moment) => dispatch({ type: 'REMOVE_SCHEDULED_MOMENT', momentSec: moment }));
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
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

        <View style={styles.manualBox}>
          <Text style={styles.hint}>
            {isManual
              ? `Tap the timeline to add sounds in ${MOMENT_STEP_SEC}s steps.`
              : `Auto: a sound every ${state.rules.scheduleMode} seconds.`}
          </Text>
          <View
            pointerEvents="none"
            style={[styles.timeline, !isManual && styles.timelineDisabled]}
          >
            <View style={styles.timelineFill} />
            {state.scheduledMomentsSec.map((moment) => (
              <View key={moment} style={[styles.marker, { left: `${(moment / total) * 100}%` }]}>
                <View style={styles.markerDot} />
              </View>
            ))}
          </View>
          <View style={styles.timelineLabels}>
            <Text style={styles.timelineLabel}>0:00</Text>
            <Text style={styles.timelineLabel}>{formatTime(total)}</Text>
          </View>
          {state.scheduledMomentsSec.length === 0 ? (
            <Text style={styles.empty}>No moments yet.</Text>
          ) : (
            <View style={styles.chipRow}>
              {state.scheduledMomentsSec.map((moment) => (
                <View key={moment} style={styles.chip}>
                  <Text style={styles.chipText}>{formatTime(moment)}</Text>
                  <Button3D
                    variant="danger"
                    size="square"
                    accessibilityRole="button"
                    accessibilityLabel={`Remove moment ${formatTime(moment)}`}
                    onPress={() => dispatch({ type: 'REMOVE_SCHEDULED_MOMENT', momentSec: moment })}
                    hitSlop={8}
                    style={styles.trashButton}
                  >
                    <Trash2 size={15} color={colors.text} strokeWidth={2.4} />
                  </Button3D>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>

      <Button3D
        variant="primary"
        size="lg"
        accessibilityRole="button"
        accessibilityLabel="Start Game"
        onPress={() => {
          if (isManual && state.scheduledMomentsSec.length === 0) {
            dispatch({ type: 'ADD_SCHEDULED_MOMENT', momentSec: MOMENT_STEP_SEC });
          }
          dispatch({ type: 'START_GAME' });
        }}
        style={styles.primaryButton}
      >
        <Play size={21} color={colors.onPrimary} fill={colors.onPrimary} strokeWidth={2} />
        <Text style={styles.primaryButtonText}>START GAME</Text>
      </Button3D>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xxxl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, marginBottom: spacing.xl },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  menuButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  menuPopover: { position: 'absolute', top: 64, right: spacing.xl, width: 180, zIndex: 5 },
  menuText: { ...typography.heading, color: colors.text, fontSize: 14 },
  bars: { width: 24, gap: 5 },
  bar: { height: 3, borderRadius: 2, backgroundColor: colors.text },
  title: { ...typography.heading, color: colors.text, textAlign: 'center', flex: 1 },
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
  manualBox: { marginTop: spacing.lg },
  timeline: { minHeight: 70, marginTop: spacing.lg, justifyContent: 'flex-end', paddingHorizontal: spacing.sm, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border },
  timelineDisabled: { opacity: 0.45 },
  timelineFill: { height: 8, width: '100%', backgroundColor: colors.border, borderRadius: 4 },
  marker: { position: 'absolute', bottom: 0, top: 0, width: 3, backgroundColor: colors.text },
  markerDot: { position: 'absolute', top: 8, left: -7, width: 16, height: 16, borderRadius: 8, backgroundColor: colors.butter, borderWidth: 2, borderColor: colors.butterDark },
  timelineLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  timelineLabel: { ...typography.caption, color: colors.textMuted },
  empty: { ...typography.caption, color: colors.textMuted, marginTop: spacing.lg },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  chip: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 42, paddingHorizontal: spacing.md, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border },
  chipText: { ...typography.label, color: colors.text },
  trashButton: { width: 28, height: 28, minHeight: 28, borderRadius: 14 },
  primaryButton: { marginTop: spacing.md },
  primaryButtonText: { ...typography.heading, color: colors.onPrimary },
});
