import { Clock, EyeOff, Lock, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import type { Dispatch } from 'react';
import type { GestureResponderEvent } from 'react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Button3D from '../components/Button3D';
import { MOMENT_STEP_SEC, POINTS_PER_SOUND } from '../game/gameReducer';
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
  const hider = state.players[state.currentHiderIndex];
  const hiderName = hider?.name ?? 'PLAYER';
  const total = state.rules.searchTimeSec;
  const isManual = state.rules.scheduleMode === 'manual';

  const addMoment = (event: GestureResponderEvent) => {
    if (!isManual) return;
    const ratio = timelineWidth > 0 ? event.nativeEvent.locationX / timelineWidth : 0;
    const snapped = Math.round((ratio * total) / MOMENT_STEP_SEC) * MOMENT_STEP_SEC;
    dispatch({ type: 'ADD_SCHEDULED_MOMENT', momentSec: snapped });
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.badge}>
        <EyeOff size={16} color={colors.text} strokeWidth={2.5} />
        <Text style={styles.badgeText}>HIDER TURN</Text>
      </View>

      <Text style={styles.heading}>HIDE THE PHONE!</Text>
      <Text style={styles.subheading}>
        <Text style={styles.highlight}>{hiderName.toUpperCase()}</Text>, hide it somewhere sneaky.
      </Text>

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

        <Button3D
          variant="tile"
          size="sm"
          accessibilityRole="button"
          accessibilityLabel="Add scheduled sound moment on timeline"
          onPress={addMoment}
          disabled={!isManual}
          onLayout={(event) => setTimelineWidth(event.nativeEvent.layout.width)}
          style={styles.timeline}
          contentStyle={styles.timelineContent}
        >
          <View style={styles.timelineFill} />
          {state.scheduledMomentsSec.map((moment) => (
            <View key={moment} pointerEvents="none" style={[styles.marker, { left: `${(moment / total) * 100}%` }]}>
              <View style={styles.markerDot} />
            </View>
          ))}
        </Button3D>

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
          <View style={styles.chipRow}>
            {state.scheduledMomentsSec.map((moment) => (
              <View key={moment} style={styles.chip}>
                <Text style={styles.chipText}>{formatTime(moment)}</Text>
                {isManual && (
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
                )}
              </View>
            ))}
          </View>
        )}
      </View>

      <Button3D
        variant="primary"
        size="lg"
        accessibilityRole="button"
        accessibilityLabel="Lock Moments and Start Search"
        onPress={() => dispatch({ type: 'LOCK_SCHEDULED_MOMENTS' })}
        style={styles.primaryButton}
      >
        <Lock size={21} color={colors.onPrimary} strokeWidth={2.5} />
        <Text style={styles.primaryButtonText}>LOCK & START SEARCH</Text>
      </Button3D>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xxxl },
  badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.peach, borderWidth: 2, borderColor: colors.peachDark },
  badgeText: { ...typography.caption, color: colors.text },
  heading: { ...typography.title, color: colors.text, marginTop: spacing.xl },
  subheading: { ...typography.body, color: colors.textMuted, marginTop: spacing.sm },
  highlight: { color: colors.text },
  card: { marginTop: spacing.xl, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.band },
  cardTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  iconBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.butter, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.butterDark },
  iconBadgeSky: { backgroundColor: colors.sky, borderColor: colors.skyDark },
  cardTitleText: { ...typography.heading, color: colors.text },
  hint: { ...typography.body, color: colors.textMuted, marginTop: spacing.sm, fontSize: 14, lineHeight: 20 },
  timeline: { minHeight: 74, marginTop: spacing.lg },
  timelineContent: { height: 74, justifyContent: 'flex-end', overflow: 'hidden' },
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
  primaryButton: { marginTop: spacing.xxl },
  primaryButtonText: { ...typography.heading, color: colors.onPrimary },
});
