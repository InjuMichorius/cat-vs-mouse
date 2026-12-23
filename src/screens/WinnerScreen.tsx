import { Home, RotateCcw, Sparkles, Trophy } from 'lucide-react-native';
import type { Dispatch } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Button3D from '../components/Button3D';
import { getWinner } from '../game/gameReducer';
import type { GameAction, GameState } from '../game/types';
import { colors, radius, spacing, typography } from '../theme';

type Props = {
  state: GameState;
  dispatch: Dispatch<GameAction>;
};

export default function WinnerScreen({ state, dispatch }: Props) {
  const winner = getWinner(state);
  const ranked = [...state.players].sort((a, b) => b.score - a.score);

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.celebration}>
        <Sparkles size={22} color={colors.lavenderDark} strokeWidth={2.4} />
        <Text style={styles.eyebrow}>GAME OVER</Text>
        <Sparkles size={22} color={colors.butterDark} strokeWidth={2.4} />
      </View>

      <View style={styles.trophyRing}>
        <Trophy size={82} color={colors.text} strokeWidth={1.8} />
      </View>

      <Text style={styles.winnerLabel}>WINNER</Text>
      <Text style={styles.winnerName} numberOfLines={2}>
        {winner?.name ?? 'Nobody'}
      </Text>
      <View style={styles.pointsBadge}>
        <Text style={styles.winnerScore}>{winner?.score ?? 0} POINTS TOTAL</Text>
      </View>

      <View style={styles.leaderboard}>
        <Text style={styles.leaderboardTitle}>FINAL LEADERBOARD</Text>
        {ranked.map((player, index) => (
          <View key={player.id} style={styles.leaderRow}>
            <View style={[styles.rankBadge, index === 0 && styles.rankBadgeTop]}>
              <Text style={styles.rankText}>{index + 1}</Text>
            </View>
            <Text style={[styles.playerName, index === 0 && styles.playerNameTop]}>
              {player.name.toUpperCase()}
            </Text>
            <Text style={[styles.playerScore, index === 0 && styles.playerScoreTop]}>
              {player.score}
            </Text>
          </View>
        ))}
      </View>

      <Button3D
        variant="primary"
        size="lg"
        accessibilityRole="button"
        accessibilityLabel="Play Again"
        onPress={() => dispatch({ type: 'REPLAY' })}
        style={styles.primaryButton}
      >
        <RotateCcw size={21} color={colors.onPrimary} strokeWidth={2.5} />
        <Text style={styles.primaryButtonText}>PLAY AGAIN</Text>
      </Button3D>

      <Button3D
        accessibilityRole="button"
        accessibilityLabel="Main Menu"
        onPress={() => dispatch({ type: 'RESET_TO_MENU' })}
        style={styles.secondaryButton}
      >
        <Home size={19} color={colors.text} strokeWidth={2.3} />
        <Text style={styles.secondaryButtonText}>MAIN MENU</Text>
      </Button3D>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
    alignItems: 'center',
  },
  celebration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  eyebrow: {
    ...typography.caption,
    color: colors.textMuted,
    letterSpacing: 2,
  },
  trophyRing: {
    width: 150,
    height: 150,
    marginTop: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 75,
    backgroundColor: colors.butter,
    borderWidth: 3,
    borderColor: colors.butterDark,
  },
  winnerLabel: {
    ...typography.caption,
    color: colors.textMuted,
    letterSpacing: 3,
    marginTop: spacing.xl,
  },
  winnerName: {
    ...typography.hero,
    color: colors.text,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  pointsBadge: {
    marginTop: spacing.md,
    backgroundColor: colors.mint,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.mintDark,
  },
  winnerScore: {
    ...typography.label,
    color: colors.text,
  },
  leaderboard: {
    width: '100%',
    marginTop: spacing.xxl,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.band,
  },
  leaderboardTitle: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.md,
  },
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 52,
    paddingVertical: spacing.xs,
  },
  rankBadge: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
  },
  rankBadgeTop: {
    backgroundColor: colors.butter,
    borderColor: colors.butterDark,
  },
  rankText: {
    ...typography.label,
    color: colors.text,
  },
  playerName: {
    ...typography.label,
    color: colors.text,
    flex: 1,
  },
  playerNameTop: {
    color: colors.text,
  },
  playerScore: {
    ...typography.heading,
    color: colors.textMuted,
  },
  playerScoreTop: {
    color: colors.text,
  },
  primaryButton: {
    marginTop: spacing.xl,
  },
  primaryButtonText: {
    ...typography.heading,
    color: colors.onPrimary,
  },
  secondaryButton: {
    marginTop: spacing.md,
  },
  secondaryButtonText: {
    ...typography.heading,
    color: colors.text,
  },
});
