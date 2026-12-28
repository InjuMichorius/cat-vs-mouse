import { ArrowLeft, Volume2, Vibrate } from 'lucide-react-native';
import type { Dispatch } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import Button3D from '../components/Button3D';
import type { GameAction, GameState } from '../game/types';
import { colors, radius, spacing, typography } from '../theme';

type Props = {
  state: GameState;
  dispatch: Dispatch<GameAction>;
};

export default function SettingsScreen({ state, dispatch }: Props) {
  const { soundEnabled, hapticsEnabled } = state.settings;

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
        <Text style={styles.title}>SETTINGS</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.iconBadge, styles.iconBadgeSky]}>
              <Volume2 size={18} color={colors.text} strokeWidth={2.4} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>SOUNDS</Text>
              <Text style={styles.rowHint}>Play sound cues during the search.</Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={(value) => dispatch({ type: 'UPDATE_SETTINGS', settings: { soundEnabled: value } })}
              trackColor={{ false: colors.border, true: colors.mintDark }}
              thumbColor={colors.surface}
              ios_backgroundColor={colors.border}
              accessibilityLabel="Toggle sounds"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={[styles.iconBadge, styles.iconBadgeButter]}>
              <Vibrate size={18} color={colors.text} strokeWidth={2.4} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>HAPTICS</Text>
              <Text style={styles.rowHint}>Vibrate on taps and key moments.</Text>
            </View>
            <Switch
              value={hapticsEnabled}
              onValueChange={(value) => dispatch({ type: 'UPDATE_SETTINGS', settings: { hapticsEnabled: value } })}
              trackColor={{ false: colors.border, true: colors.mintDark }}
              thumbColor={colors.surface}
              ios_backgroundColor={colors.border}
              accessibilityLabel="Toggle haptics"
            />
          </View>
        </View>

        <Text style={styles.note}>More settings coming later.</Text>
      </ScrollView>

      <View style={styles.footer}>
        <Button3D
          variant="primary"
          size="lg"
          accessibilityRole="button"
          accessibilityLabel="Done"
          onPress={() => dispatch({ type: 'BACK' })}
        >
          <Text style={styles.doneText}>DONE</Text>
        </Button3D>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, marginBottom: spacing.xl },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerSpacer: { width: 44, height: 44 },
  title: { ...typography.heading, color: colors.text, textAlign: 'center', flex: 1 },
  content: { paddingBottom: spacing.xl, gap: spacing.lg },
  card: { backgroundColor: colors.band, borderRadius: radius.lg, padding: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconBadge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  iconBadgeSky: { backgroundColor: colors.sky, borderColor: colors.skyDark },
  iconBadgeButter: { backgroundColor: colors.butter, borderColor: colors.butterDark },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { ...typography.label, color: colors.text },
  rowHint: { ...typography.body, color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  divider: { height: 2, backgroundColor: colors.border, marginVertical: spacing.lg, borderRadius: 1 },
  note: { ...typography.body, color: colors.textMuted, textAlign: 'center', fontSize: 14 },
  footer: { paddingTop: spacing.sm, paddingBottom: spacing.lg },
  doneText: { ...typography.heading, color: colors.onPrimary },
});
