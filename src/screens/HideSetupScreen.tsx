import { Clock, Lock, Plus, Sparkles, Trash2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import type { Dispatch } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { GestureResponderEvent } from 'react-native';
import BottomFade from '../components/BottomFade';
import Button3D from '../components/Button3D';
import { CatAvatarCard, NAME_PILL_COLORS } from '../components/CatAvatar';
import { MOMENT_STEP_SEC, POINTS_PER_SOUND, calculateRoundPoints } from '../game/gameReducer';
import type { GameAction, GameState } from '../game/types';
import { colors, radius, spacing, typography } from '../theme';

type Props = {
  state: GameState;
  dispatch: Dispatch<GameAction>;
};

function formatTime(seconds: number) {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const remainder = total % 60;
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

export default function HideSetupScreen({ state, dispatch }: Props) {
  const [timelineWidth, setTimelineWidth] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuAnim = useRef(new Animated.Value(0)).current;
  const hider = state.players[state.currentHiderIndex];
  const hiderName = hider?.name ?? 'PLAYER';
  const hiderColorIndex = state.currentHiderIndex % NAME_PILL_COLORS.length;
  const total = state.rules.searchTimeSec;
  const isManual = state.rules.scheduleMode === 'manual';
  const potentialPoints = calculateRoundPoints(state.scheduledMomentsSec.length, total, 'timeUp').total;

  useEffect(() => {
    Animated.timing(menuAnim, {
      toValue: menuOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [menuAnim, menuOpen]);

  const addMoment = (event: GestureResponderEvent) => {
    if (!isManual) return;
    const ratio = timelineWidth > 0 ? event.nativeEvent.locationX / timelineWidth : 0;
    const raw = Math.round((ratio * total) / MOMENT_STEP_SEC) * MOMENT_STEP_SEC;
    const snapped = Math.min(total, Math.max(MOMENT_STEP_SEC, raw));
    dispatch({ type: 'ADD_SCHEDULED_MOMENT', momentSec: snapped });
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerSpacer} />
          <Text style={styles.title}>HIDE THE PHONE!</Text>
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

        <CatAvatarCard
          name={hiderName}
          colorIndex={hiderColorIndex}
          style={styles.hiderAvatar}
        />

        <View style={styles.card}>
          <View style={styles.cardTitle}>
            <View style={styles.iconBadge}>
              <Clock size={18} color={colors.text} strokeWidth={2.4} />
            </View>
            <Text style={styles.cardTitleText}>SOUND SCHEDULE</Text>
          </View>
          <Text style={styles.hint}>
            {isManual
              ? `Tap the timeline to add a sound. Steps of ${MOMENT_STEP_SEC} seconds.`
              : `Auto: a sound every ${state.rules.scheduleMode} seconds.`}
          </Text>

          <View style={styles.timelineBox}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add scheduled sound moment on timeline"
              onPress={addMoment}
              disabled={!isManual}
              onLayout={(event) => setTimelineWidth(event.nativeEvent.layout.width)}
              style={styles.timeline}
            >
              <View style={styles.timelineFill} />
              {state.scheduledMomentsSec.map((moment) => (
                <View key={moment} pointerEvents="none" style={[styles.marker, { left: `${(moment / total) * 100}%` }]}>
                  <View style={styles.markerDot} />
                </View>
              ))}
            </Pressable>
          </View>

          <View style={styles.timelineLabels}>
            <Text style={styles.timelineLabel}>0:00</Text>
            <Text style={styles.timelineLabel}>{formatTime(total)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardTitle}>
            <View style={[styles.iconBadge, styles.iconBadgeSky]}>
              <Plus size={18} color={colors.text} strokeWidth={2.4} />
            </View>
            <Text style={styles.cardTitleText}>MOMENTS ({state.scheduledMomentsSec.length})</Text>
          </View>
          <Text style={styles.hint}>Each sound = +{POINTS_PER_SOUND} point for the hider.</Text>

          {state.scheduledMomentsSec.length === 0 ? (
            <Text style={styles.empty}>No sounds scheduled yet.</Text>
          ) : (
            <View style={styles.momentList}>
              {state.scheduledMomentsSec.map((moment) => (
                <View key={moment} style={styles.momentRow}>
                  <Text style={styles.momentText}>{formatTime(moment)}</Text>
                  {isManual && (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove moment ${formatTime(moment)}`}
                      onPress={() => dispatch({ type: 'REMOVE_SCHEDULED_MOMENT', momentSec: moment })}
                      hitSlop={10}
                      style={styles.trashButton}
                    >
                      <Trash2 size={18} color={colors.red} strokeWidth={2.4} />
                    </Pressable>
                  )}
                </View>
              ))}
            </View>
          )}

          <View style={styles.pointsRow}>
            <Sparkles size={16} color={colors.text} strokeWidth={2.4} />
            <Text style={styles.pointsLabel}>POTENTIAL POINTS</Text>
            <Text style={styles.pointsValue}>{potentialPoints} PTS</Text>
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
            accessibilityLabel="Lock Moments and Start Search"
            onPress={() => dispatch({ type: 'LOCK_SCHEDULED_MOMENTS' })}
          >
            <Lock size={21} color={colors.onPrimary} strokeWidth={2.5} />
            <Text style={styles.primaryButtonText}>LOCK & START SEARCH</Text>
          </Button3D>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.xl },
  scroll: { flex: 1 },
  scrollContent: { paddingTop: spacing.lg, paddingBottom: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, marginBottom: spacing.xl },
  headerSpacer: { width: 44, height: 44 },
  menuButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  menuPopover: { position: 'absolute', top: 80, right: 0, width: 180, zIndex: 5 },
  menuText: { ...typography.heading, color: colors.text, fontSize: 14 },
  bars: { width: 24, gap: 5 },
  bar: { height: 3, borderRadius: 2, backgroundColor: colors.text },
  title: { ...typography.heading, color: colors.text, textAlign: 'center', flex: 1 },
  hiderAvatar: { width: 148, alignSelf: 'center', marginBottom: spacing.xl },
  card: { padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.band, marginBottom: spacing.lg },
  cardTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  iconBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.butter, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.butterDark },
  iconBadgeSky: { backgroundColor: colors.sky, borderColor: colors.skyDark },
  cardTitleText: { ...typography.heading, color: colors.text },
  hint: { ...typography.body, color: colors.textMuted, marginTop: spacing.sm, fontSize: 14, lineHeight: 20 },
  timelineBox: { width: '100%', marginTop: spacing.lg, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border },
  timeline: { width: '100%', height: 56, justifyContent: 'flex-end' },
  timelineFill: { height: 10, width: '100%', backgroundColor: colors.border, borderRadius: 4 },
  marker: { position: 'absolute', bottom: 0, top: 0, width: 3, backgroundColor: colors.text },
  markerDot: { position: 'absolute', top: 4, left: -7, width: 16, height: 16, borderRadius: 8, backgroundColor: colors.butter, borderWidth: 2, borderColor: colors.butterDark },
  timelineLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  timelineLabel: { ...typography.caption, color: colors.textMuted },
  empty: { ...typography.caption, color: colors.textMuted, marginTop: spacing.lg },
  momentList: { marginTop: spacing.lg, gap: spacing.sm },
  momentRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border },
  momentText: { ...typography.label, color: colors.text },
  trashButton: { padding: spacing.xs, alignItems: 'center', justifyContent: 'center' },
  pointsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.mint, borderWidth: 2, borderColor: colors.mintDark },
  pointsLabel: { ...typography.caption, color: colors.text, flex: 1 },
  pointsValue: { ...typography.label, color: colors.text },
  footerArea: { zIndex: 2 },
  footer: { paddingTop: spacing.sm, paddingBottom: spacing.lg },
  primaryButtonText: { ...typography.heading, color: colors.onPrimary },
});
