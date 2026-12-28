import { ArrowLeft, Check } from 'lucide-react-native';
import type { Dispatch } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Button3D from '../components/Button3D';
import type { GameAction, GameState, Language } from '../game/types';
import { colors, radius, spacing, typography } from '../theme';

type Props = {
  state: GameState;
  dispatch: Dispatch<GameAction>;
};

const LANGUAGES: { value: Language; label: string; nativeLabel: string }[] = [
  { value: 'en', label: 'English', nativeLabel: 'English' },
];

export default function LanguageScreen({ state, dispatch }: Props) {
  const selected = state.settings.language;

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
        <Text style={styles.title}>LANGUAGE</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          {LANGUAGES.map((lang) => {
            const active = lang.value === selected;
            return (
              <Pressable
                key={lang.value}
                accessibilityRole="button"
                accessibilityLabel={`Select ${lang.label}`}
                accessibilityState={{ selected: active }}
                onPress={() => dispatch({ type: 'UPDATE_SETTINGS', settings: { language: lang.value } })}
                style={[styles.option, active && styles.optionActive]}
              >
                <View style={styles.optionText}>
                  <Text style={styles.optionLabel}>{lang.label}</Text>
                  <Text style={styles.optionNative}>{lang.nativeLabel}</Text>
                </View>
                {active ? (
                  <View style={styles.check}>
                    <Check size={16} color={colors.onPrimary} strokeWidth={2.8} />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.note}>More languages coming later.</Text>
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
  card: { backgroundColor: colors.band, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionActive: { borderColor: colors.text, backgroundColor: colors.surface },
  optionText: { gap: 2 },
  optionLabel: { ...typography.label, color: colors.text },
  optionNative: { ...typography.body, color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.mintDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: { ...typography.body, color: colors.textMuted, textAlign: 'center', fontSize: 14 },
  footer: { paddingTop: spacing.sm, paddingBottom: spacing.lg },
  doneText: { ...typography.heading, color: colors.onPrimary },
});
