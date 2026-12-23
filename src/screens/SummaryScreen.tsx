import { ArrowRight, Clock, Trophy, Volume2 } from 'lucide-react-native';
import type { Dispatch } from 'react';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Button3D from '../components/Button3D';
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

export default function SummaryScreen({ state, dispatch }: Props) {
  const lastResult = state.roundResults[state.roundResults.length - 1];
  const leaderboard = [...state.players].sort((a, b) => b.score - a.score);
  const nextHider = state.players[(state.currentHiderIndex + 1) % state.players.length];
  const found = lastResult?.outcome === 'found';
  const points = lastResult?.points;
  const soundsPlayed = lastResult?.soundsPlayed ?? 0;
  const allTurnsDone = state.roundResults.length >= state.players.length;
  const [displayedSounds, setDisplayedSounds] = useState(found ? 0 : soundsPlayed);

  useEffect(() => {
    if (!found || soundsPlayed <= 0) {
      setDisplayedSounds(soundsPlayed);
      return;
    }
    setDisplayedSounds(0);
    let current = 0;
    const timer = setInterval(() => {
      current += 1;
      setDisplayedSounds(current);
      if (current >= soundsPlayed) {
        clearInterval(timer);
      }
    }, 140);
    return () => clearInterval(timer);
  }, [found, soundsPlayed]);

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.eyebrowBadge}>
        <Text style={styles.eyebrow}>ROUND {lastResult?.round ?? 1} COMPLETE</Text>
      </View>
      <Text style={styles.title}>
        {found ? 'PHONE FOUND!' : "TIME'S UP!"}
      </Text>
      <Text style={styles.subtitle}>
        {found ? 'Nice spotting, hunter!' : 'The hider wins this round.'}
      </Text>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: colors.sky }]}>
            <Volume2 size={20} color={colors.text} strokeWidth={2.4} />
          </View>
          <Text style={styles.statValue}>{displayedSounds}</Text>
          <Text style={styles.statLabel}>SOUNDS PLAYED</Text>
        </View>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: colors.butter }]}>
            <Clock size={20} color={colors.text} strokeWidth={2.4} />
          </View>
          <Text style={styles.statValue}>{formatTime(lastResult?.durationSec ?? 0)}</Text>
          <Text style={styles.statLabel}>TIME HIDDEN</Text>
        </View>
      </View>

      <View style={styles.band}>
        <Text style={styles.sectionTitle}>POINTS THIS ROUND</Text>
        <View style={styles.breakdownRow}><Text style={styles.breakdownLabel}>SOUNDS</Text><Text style={styles.breakdownValue}>+{points?.sounds ?? 0}</Text></View>
        <View style={styles.breakdownRow}><Text style={styles.breakdownLabel}>TIME HIDDEN</Text><Text style={styles.breakdownValue}>+{points?.hiddenTime ?? 0}</Text></View>
        <View style={styles.breakdownRow}><Text style={styles.breakdownLabel}>NOT FOUND BONUS</Text><Text style={styles.breakdownValue}>+{points?.notFound ?? 0}</Text></View>
        <View style={[styles.breakdownRow, styles.totalRow]}><Text style={styles.totalLabel}>TOTAL</Text><Text style={styles.totalValue}>+{points?.total ?? 0}</Text></View>
      </View>

      <View style={styles.band}>
        <View style={styles.leaderboardTitle}>
          <View style={styles.trophyBadge}>
            <Trophy size={17} color={colors.text} strokeWidth={2.4} />
          </View>
          <Text style={styles.sectionTitle}>LEADERBOARD</Text>
        </View>
        {leaderboard.map((player, index) => (
          <View key={player.id} style={styles.leaderRow}>
            <View style={[styles.rankBadge, index === 0 && styles.rankBadgeTop]}>
              <Text style={styles.rankText}>{index + 1}</Text>
            </View>
            <Text style={styles.playerName} numberOfLines={1}>{player.name.toUpperCase()}</Text>
            <Text style={styles.playerScore}>{player.score} <Text style={styles.scoreUnit}>PTS</Text></Text>
          </View>
        ))}
      </View>

      {allTurnsDone ? (
        <Button3D
          variant="primary"
          size="lg"
          accessibilityRole="button"
          accessibilityLabel="Finish Game and Show Winner"
          onPress={() => dispatch({ type: 'FINISH_GAME' })}
          style={styles.primaryButton}
        >
          <Trophy size={20} color={colors.onPrimary} strokeWidth={2.4} />
          <Text style={styles.primaryButtonText}>SHOW WINNER</Text>
        </Button3D>
      ) : (
        <Button3D
          variant="primary"
          size="lg"
          accessibilityRole="button"
          accessibilityLabel={`Next Turn: ${nextHider?.name ?? 'Next Player'}`}
          onPress={() => dispatch({ type: 'NEXT_TURN' })}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>NEXT: {nextHider?.name.toUpperCase() ?? 'NEXT'}</Text>
          <ArrowRight size={20} color={colors.onPrimary} strokeWidth={2.6} />
        </Button3D>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xxxl },
  eyebrowBadge: { alignSelf: 'flex-start', backgroundColor: colors.peach, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.peachDark },
  eyebrow: { ...typography.caption, color: colors.text },
  title: { ...typography.title, marginTop: spacing.md, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: spacing.sm },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xl },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: spacing.lg, paddingHorizontal: spacing.sm, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border },
  statIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, borderWidth: 2, borderColor: colors.borderStrong },
  statValue: { ...typography.score, color: colors.text, marginTop: spacing.md },
  statLabel: { ...typography.caption, color: colors.textMuted, textAlign: 'center', fontSize: 10 },
  band: { marginTop: spacing.xl, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.band },
  sectionTitle: { ...typography.heading, color: colors.text },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, marginTop: spacing.xs },
  breakdownLabel: { ...typography.caption, color: colors.textMuted },
  breakdownValue: { ...typography.label, color: colors.text },
  totalRow: { marginTop: spacing.sm, paddingTop: spacing.md, borderTopWidth: 2, borderTopColor: colors.border },
  totalLabel: { ...typography.label, color: colors.text },
  totalValue: { ...typography.heading, color: colors.text },
  leaderboardTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  trophyBadge: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.butter, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.butterDark },
  leaderRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 52, paddingVertical: spacing.xs },
  rankBadge: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border },
  rankBadgeTop: { backgroundColor: colors.butter, borderColor: colors.butterDark },
  rankText: { ...typography.label, color: colors.text },
  playerName: { ...typography.label, color: colors.text, flex: 1 },
  playerScore: { ...typography.heading, color: colors.text },
  scoreUnit: { ...typography.caption, color: colors.textMuted },
  primaryButton: { marginTop: spacing.xl },
  primaryButtonText: { ...typography.heading, color: colors.onPrimary, fontSize: 17 },
});
