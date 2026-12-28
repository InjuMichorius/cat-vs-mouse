import { ArrowLeft, Check, Home, X, ZoomIn } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import type { Dispatch } from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import Button3D from '../components/Button3D';
import type { GameAction } from '../game/types';
import { getHapticsEnabled } from '../services/soundEngine';
import { colors, radius, spacing, typography } from '../theme';

type PlaceholderImage = { label: string; color: string; icon: string };

type Page = {
  title: string;
  body: string;
  image: ImageSourcePropType | PlaceholderImage;
  aspectRatio: number;
  bare?: boolean;
  rules?: string[];
  note?: string;
};

const PAGES: Page[] = [
  {
    title: 'Add players',
    body: 'Add at least 2 players. Everyone gets a turn to hide the phone.',
    image: { label: 'Players setup', color: colors.sky, icon: '👥' },
    aspectRatio: 4 / 3,
  },
  {
    title: 'Pick the rules',
    body: 'Choose search time and how often the phone makes a sound.',
    image: { label: 'Rules setup', color: colors.lavender, icon: '⚙️' },
    aspectRatio: 4 / 3,
    note: 'Tip: shorter intervals make the phone easier to find.',
  },
  {
    title: 'Hide the phone',
    body: 'The hider hides the phone in a sneaky spot. When ready, start the search.',
    image: { label: 'Hide the phone', color: colors.peach, icon: '📱' },
    aspectRatio: 4 / 3,
    bare: true,
  },
  {
    title: 'Search & listen',
    body: 'Seekers listen for the sound clues and try to find the hidden phone.',
    image: { label: 'Searching', color: colors.mint, icon: '🔊' },
    aspectRatio: 4 / 3,
    rules: ['The phone plays sounds at the chosen moments.', 'Follow the sound to narrow down the hiding spot.'],
  },
  {
    title: 'Found or time up',
    body: 'When the phone is found, stop the round. If time runs out, the hider wins the round.',
    image: { label: 'Round result', color: colors.butter, icon: '⏱️' },
    aspectRatio: 4 / 3,
    rules: ['Points are earned for sounds played and time hidden.', 'A not-found bonus is awarded when time runs out.'],
  },
  {
    title: 'Take turns & win',
    body: 'Play the next turn until everyone has hidden the phone. Highest score wins.',
    image: { label: 'Winner', color: colors.sky, icon: '🏆' },
    aspectRatio: 4 / 3,
    rules: ['Each player gets a turn as the hider.', 'The player with the most points at the end wins.'],
  },
];

type Props = {
  dispatch: Dispatch<GameAction>;
};

export default function HowToPlayScreen({ dispatch }: Props) {
  const [step, setStep] = useState(0);
  const [pageWidth, setPageWidth] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const translateX = useRef(new Animated.Value(0)).current;
  const stepRef = useRef(step);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  useEffect(() => {
    console.debug('how_to_play_opened');
  }, []);

  const page = PAGES[step];
  const isFirst = step === 0;
  const isLast = step === PAGES.length - 1;

  const animateTo = (nextIndex: number, width: number) => {
    Animated.timing(translateX, {
      toValue: -nextIndex * width,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const haptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (!getHapticsEnabled()) return;
    void Haptics.impactAsync(style).catch(() => undefined);
  };

  const close = () => {
    haptic();
    dispatch({ type: 'BACK' });
  };

  const goToStep = (nextIndex: number) => {
    const clamped = Math.max(0, Math.min(PAGES.length - 1, nextIndex));
    setStep(clamped);
    if (pageWidth > 0) {
      animateTo(clamped, pageWidth);
    }
  };

  const goBack = () => {
    haptic();
    if (isFirst) {
      close();
      return;
    }
    goToStep(step - 1);
  };

  const goNext = () => {
    haptic(isLast ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
    if (isLast) {
      close();
      return;
    }
    goToStep(step + 1);
  };

  const onPagerLayout = (width: number) => {
    const nextWidth = Math.round(width);
    if (nextWidth <= 0 || nextWidth === pageWidth) {
      return;
    }
    setPageWidth(nextWidth);
    translateX.setValue(-stepRef.current * nextWidth);
  };

  return (
    <View style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Button3D
            variant="icon"
            size="square"
            iconOnly
            accessibilityRole="button"
            accessibilityLabel="Close how to play"
            onPress={close}
            style={styles.closeButton}
          >
            <X size={20} color={colors.text} strokeWidth={2.4} />
          </Button3D>
          <View
            style={styles.stepper}
            accessibilityRole="summary"
            accessibilityLabel={`Step ${step + 1} of ${PAGES.length}`}
          >
            {PAGES.map((item, index) => {
              const completed = index < step;
              const active = index === step;
              return (
                <View key={item.title} style={styles.stepperItem}>
                  <View
                    style={[
                      styles.dot,
                      completed && styles.dotCompleted,
                      active && styles.dotActive,
                    ]}
                  >
                    {completed ? (
                      <Check size={12} color={colors.onPrimary} strokeWidth={3} />
                    ) : (
                      <Text style={[styles.dotText, active && styles.dotTextActive]}>{index + 1}</Text>
                    )}
                  </View>
                  {index < PAGES.length - 1 ? (
                    <View style={[styles.line, completed && styles.lineCompleted]} />
                  ) : null}
                </View>
              );
            })}
          </View>
        </View>

        <View
          style={styles.pager}
          onLayout={(event) => onPagerLayout(event.nativeEvent.layout.width)}
        >
          {pageWidth > 0 ? (
            <Animated.View
              style={[
                styles.track,
                { width: pageWidth * PAGES.length, transform: [{ translateX }] },
              ]}
            >
              {PAGES.map((item, index) => {
                const active = index === step;
                const near = Math.abs(index - step) <= 1;
                return (
                  <View
                    key={item.title}
                    style={[styles.slide, { width: pageWidth }]}
                    accessibilityElementsHidden={!active}
                    importantForAccessibility={active ? 'yes' : 'no-hide-descendants'}
                  >
                    <ScrollView
                      bounces={false}
                      showsVerticalScrollIndicator={false}
                      contentContainerStyle={styles.slideContent}
                    >
                      {!item.bare ? <SlideHeader title={item.title} body={item.body} /> : null}

                      <View style={styles.imageWrap}>
                        {near ? (
                          <PageImage image={item.image} aspectRatio={item.aspectRatio} />
                        ) : (
                          <View style={[styles.imagePlaceholder, { aspectRatio: item.aspectRatio }]} />
                        )}
                        {!item.bare && near ? (
                          <Pressable
                            style={styles.zoomButton}
                            accessibilityRole="button"
                            accessibilityLabel={`Zoom ${item.title} image`}
                            onPress={() => setZoomed(true)}
                          >
                            <ZoomIn size={18} color={colors.text} strokeWidth={2.2} />
                          </Pressable>
                        ) : null}
                      </View>

                      {item.bare ? <SlideHeader title={item.title} body={item.body} compact /> : null}

                      {item.rules && item.rules.length > 0 ? (
                        <View style={styles.rulesCard}>
                          <Text style={styles.rulesTitle}>Remember</Text>
                          {item.rules.map((rule) => (
                            <View key={rule} style={styles.ruleRow}>
                              <View style={styles.bullet} />
                              <Text style={styles.ruleText}>{rule}</Text>
                            </View>
                          ))}
                        </View>
                      ) : null}

                      {item.note ? (
                        <View style={styles.noteCard}>
                          <Text style={styles.noteText}>{item.note}</Text>
                        </View>
                      ) : null}
                    </ScrollView>
                  </View>
                );
              })}
            </Animated.View>
          ) : null}
        </View>

        <View style={styles.footer}>
          <Button3D
            accessibilityRole="button"
            accessibilityLabel={isFirst ? 'Go home' : 'Previous step'}
            onPress={goBack}
            style={styles.footerButton}
            contentStyle={styles.footerButtonContent}
          >
            {isFirst ? <Home size={18} color={colors.text} strokeWidth={2.2} /> : <ArrowLeft size={18} color={colors.text} strokeWidth={2.2} />}
            <Text style={styles.footerSecondaryText}>{isFirst ? 'HOME' : 'BACK'}</Text>
          </Button3D>
          <Button3D
            variant="primary"
            accessibilityRole="button"
            accessibilityLabel={isLast ? 'Finish how to play' : 'Next step'}
            onPress={goNext}
            style={styles.footerButton}
            contentStyle={styles.footerButtonContent}
          >
            <Text style={styles.footerPrimaryText}>{isLast ? 'DONE' : 'NEXT'}</Text>
          </Button3D>
        </View>
      </View>

      <Modal visible={zoomed && !page.bare} transparent animationType="fade" onRequestClose={() => setZoomed(false)}>
        <Pressable style={styles.modalBackdrop} accessibilityRole="button" accessibilityLabel="Close image zoom" onPress={() => setZoomed(false)}>
          <Pressable style={styles.modalCard} onPress={(event) => event.stopPropagation()}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{page.title}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close zoomed image"
                onPress={() => setZoomed(false)}
                style={styles.modalClose}
              >
                <X size={20} color={colors.text} strokeWidth={2.2} />
              </Pressable>
            </View>
            <PageImage image={page.image} aspectRatio={page.aspectRatio} large />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function SlideHeader({ title, body, compact = false }: { title: string; body: string; compact?: boolean }) {
  return (
    <View style={[styles.header, compact && styles.headerCompact]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

function isPlaceholderImage(image: Page['image']): image is PlaceholderImage {
  return typeof image === 'object' && image !== null && 'label' in image && 'color' in image && 'icon' in image;
}

function PageImage({
  image,
  aspectRatio,
  large = false,
}: {
  image: Page['image'];
  aspectRatio: number;
  large?: boolean;
}) {
  if (!isPlaceholderImage(image)) {
    return <Image source={image} style={[styles.image, { aspectRatio }]} resizeMode="contain" />;
  }
  return (
    <View style={[styles.imagePlaceholder, { aspectRatio, backgroundColor: image.color }, large && styles.imagePlaceholderLarge]}>
      <Text style={styles.placeholderIcon}>{image.icon}</Text>
      <Text style={styles.placeholderLabel}>{image.label}</Text>
      <Text style={styles.placeholderHint}>Placeholder image</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  closeButton: {
    width: 44,
    alignSelf: 'flex-start',
  },
  stepper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: 44,
  },
  stepperItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotActive: {
    borderColor: colors.red,
    backgroundColor: colors.red,
  },
  dotCompleted: {
    borderColor: colors.mintDark,
    backgroundColor: colors.mintDark,
  },
  dotText: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 14,
  },
  dotTextActive: {
    color: colors.onPrimary,
  },
  line: {
    width: 14,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginHorizontal: 2,
  },
  lineCompleted: {
    backgroundColor: colors.mintDark,
  },
  pager: {
    flex: 1,
    overflow: 'hidden',
  },
  track: {
    flex: 1,
    flexDirection: 'row',
  },
  slide: {
    flex: 1,
    paddingHorizontal: spacing.xs,
  },
  slideContent: {
    paddingBottom: spacing.lg,
    gap: spacing.lg,
  },
  header: {
    gap: spacing.sm,
  },
  headerCompact: {
    marginTop: -spacing.xs,
  },
  title: {
    ...typography.title,
    color: colors.text,
    textAlign: 'center',
  },
  body: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: spacing.sm,
  },
  imageWrap: {
    position: 'relative',
  },
  image: {
    width: '100%',
    borderRadius: radius.lg,
  },
  imagePlaceholder: {
    width: '100%',
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.lg,
  },
  imagePlaceholderLarge: {
    minHeight: 280,
  },
  placeholderIcon: {
    fontSize: 48,
  },
  placeholderLabel: {
    ...typography.heading,
    color: colors.text,
    textAlign: 'center',
  },
  placeholderHint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  zoomButton: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rulesCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  rulesTitle: {
    ...typography.label,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.red,
    marginTop: 7,
  },
  ruleText: {
    ...typography.body,
    color: colors.textMuted,
    flex: 1,
  },
  noteCard: {
    backgroundColor: colors.butter,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.butterDark,
    padding: spacing.md,
  },
  noteText: {
    ...typography.body,
    color: colors.text,
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  footerButton: {
    flex: 1,
  },
  footerButtonContent: {
    gap: spacing.sm,
  },
  footerSecondaryText: {
    ...typography.heading,
    color: colors.text,
  },
  footerPrimaryText: {
    ...typography.heading,
    color: colors.onPrimary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  modalTitle: {
    ...typography.heading,
    color: colors.text,
    flex: 1,
  },
  modalClose: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
