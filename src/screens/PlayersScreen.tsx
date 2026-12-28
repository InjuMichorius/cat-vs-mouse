import { ArrowLeft, Check, Play, Plus, Trash2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import type { Dispatch } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ScrollViewInstance, TextInputInstance } from 'react-native';
import { SvgXml } from 'react-native-svg';
import Button3D from '../components/Button3D';
import { AVATAR_COLORS, CatAvatar, NAME_PILL_COLORS, avatarSmudgeXml } from '../components/CatAvatar';
import { MIN_PLAYERS } from '../game/gameReducer';
import type { GameAction, GameState, Player } from '../game/types';
import { colors, radius, spacing, typography } from '../theme';

type Props = {
  state: GameState;
  dispatch: Dispatch<GameAction>;
};

const PEN_TO_SQUARE_PATH =
  'M471.6 21.7c-21.9-21.9-57.3-21.9-79.2 0L362.3 51.7l97.9 97.9 30.1-30.1c21.9-21.9 21.9-57.3 0-79.2L471.6 21.7zm-299.2 220c-6.1 6.1-10.8 13.6-12.9 21.9l-29.6 88.8c-2.9 8.6-.6 18.1 5.8 24.5s15.9 8.7 24.5 5.8l88.8-29.6c8.2-2.1 15.7-6.7 21.9-12.9L437.7 137.5 339.8 39.6 172.4 241.7zM96 64C43 64 0 107 0 160V416c0 53 43 96 96 96H352c53 0 96-43 96-96V336c0-17.7-14.3-32-32-32s-32 14.3-32 32v80c0 8.8-7.2 16-16 16H96c-8.8 0-16-7.2-16-16V160c0-8.8 7.2-16 16-16h80c17.7 0 32-14.3 32-32s-14.3-32-32-32H96z';

const COLOR_NAMES = ['TANGERINE', 'SKY BLUE', 'LAVENDER', 'CARAMEL', 'MINT'];
const LOBBY_CAP = 10;

function PenToSquareIcon({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <SvgXml
      xml={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="${color}" d="${PEN_TO_SQUARE_PATH}" /></svg>`}
      width={13}
      height={13}
    />
  );
}

function polkaDotXml(tint: string, dot: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3" fill="${dot}" fill-opacity="0.38"/><circle cx="18" cy="18" r="3" fill="${dot}" fill-opacity="0.38"/></pattern></defs><rect width="120" height="120" fill="${tint}"/><rect width="120" height="120" fill="url(#dots)"/></svg>`;
}

function TradingCard({
  name,
  colorIndex,
  number,
  compact = false,
}: {
  name: string;
  colorIndex: number;
  number: number;
  compact?: boolean;
}) {
  const pillColor = NAME_PILL_COLORS[colorIndex];
  const tint = AVATAR_COLORS[colorIndex];
  const label = name.trim() || 'NEW CAT';
  const tag = `#${String(number).padStart(3, '0')}`;
  const seed = label.toLowerCase() + colorIndex;
  const stats = [
    { label: 'POUNCE', value: 60 + ((seed.length * 7 + colorIndex * 11) % 40) },
    { label: 'PURR', value: 60 + ((seed.length * 13 + colorIndex * 5) % 40) },
    { label: 'NAP', value: 60 + ((seed.length * 3 + colorIndex * 17) % 40) },
  ];

  return (
    <View style={[styles.card, { borderColor: pillColor }, compact && styles.cardCompact]}>
      <View style={[styles.cardTop, compact && styles.cardTopCompact]}>
        <View style={styles.cardPattern} pointerEvents="none">
          <SvgXml xml={polkaDotXml(tint, pillColor)} width="100%" height="100%" />
        </View>
        <View style={styles.cardTopRow}>
          <View style={[styles.rarityBadge, { borderColor: pillColor }]}>
            <Text style={styles.rarityText}>RARE</Text>
          </View>
          <View style={[styles.numberBadge, { borderColor: pillColor }]}>
            <Text style={styles.numberText}>{tag}</Text>
          </View>
        </View>
        <View style={styles.cardAvatarBox}>
          <SvgXml xml={avatarSmudgeXml(tint)} width="100%" height="100%" />
          <View style={styles.cardAvatarWrap} pointerEvents="none">
            <CatAvatar name={label} size="100%" />
          </View>
        </View>
      </View>
      <View style={styles.cardBottom}>
        <View style={styles.cardNameRow}>
          <Text style={[styles.cardName, compact && styles.cardNameCompact]} numberOfLines={1}>
            {label.toUpperCase()}
          </Text>
          <View style={[styles.cardColorDot, { backgroundColor: pillColor }]} />
        </View>
        {!compact && (
          <View style={styles.statsRow}>
            {stats.map((stat) => (
              <View key={stat.label} style={styles.statPill}>
                <Text style={styles.statLabel}>{stat.label}</Text>
                <Text style={styles.statValue}>{stat.value}</Text>
              </View>
            ))}
          </View>
        )}
        {!compact && (
          <Text style={styles.cardFooter}>{COLOR_NAMES[colorIndex] ?? 'CUSTOM'}</Text>
        )}
      </View>
    </View>
  );
}

export default function PlayersScreen({ state, dispatch }: Props) {
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Player | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [colorOverrides, setColorOverrides] = useState<Record<string, number>>({});
  const [pendingColor, setPendingColor] = useState<number | null>(null);
  const canContinue = state.players.length >= MIN_PLAYERS;
  const normalizedDraft = draft.trim().toLowerCase();
  const duplicateName = state.players.some(
    (player) => player.id !== editingId && player.name.toLowerCase() === normalizedDraft,
  );
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const inputRef = useRef<TextInputInstance | null>(null);
  const menuAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(menuAnim, {
      toValue: menuOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [menuAnim, menuOpen]);

  const colorIndexFor = (player: Player, index: number) =>
    colorOverrides[player.id] ?? index % NAME_PILL_COLORS.length;

  const editingIndex = editingId ? state.players.findIndex((p) => p.id === editingId) : -1;
  const activeColorIndex = editingIndex >= 0
    ? colorIndexFor(state.players[editingIndex], editingIndex)
    : (pendingColor ?? state.players.length % NAME_PILL_COLORS.length);
  const activeColor = NAME_PILL_COLORS[activeColorIndex];

  const addPlayer = () => {
    const name = draft.trim();
    if (!name || duplicateName) return;
    if (pendingColor !== null) {
      const nextId = `p${state.players.reduce((max, player) => {
        const match = /^p(\d+)$/.exec(player.id);
        return match ? Math.max(max, Number(match[1])) : max;
      }, 0) + 1}`;
      setColorOverrides((prev) => ({ ...prev, [nextId]: pendingColor }));
    }
    dispatch({ type: 'ADD_PLAYER', name });
    setDraft('');
    setPendingColor(null);
    setColorOpen(false);
  };

  const startEdit = (player: Player) => {
    setEditingId(player.id);
    setDraft('');
    setColorOpen(false);
    requestAnimationFrame(() => {
      setDraft(player.name);
      inputRef.current?.focus();
    });
  };

  const finishEdit = () => {
    setEditingId(null);
    setDraft('');
    setColorOpen(false);
  };

  const handleDraftChange = (value: string) => {
    setDraft(value);
    if (editingId) {
      const trimmed = value.trim();
      const taken = state.players.some(
        (player) => player.id !== editingId && player.name.toLowerCase() === trimmed.toLowerCase(),
      );
      if (trimmed && !taken) {
        dispatch({ type: 'RENAME_PLAYER', id: editingId, name: trimmed });
      }
    }
  };

  const handleSubmit = () => {
    if (editingId) {
      finishEdit();
    } else {
      addPlayer();
    }
  };

  const confirmDelete = () => {
    if (pendingDelete) {
      dispatch({ type: 'REMOVE_PLAYER', id: pendingDelete.id });
      setColorOverrides((prev) => {
        const next = { ...prev };
        delete next[pendingDelete.id];
        return next;
      });
      if (editingId === pendingDelete.id) finishEdit();
    }
    setPendingDelete(null);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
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
        <Text style={styles.title}>ADD HUNTERS</Text>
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

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.previewWrap}>
          <View style={styles.previewCard}>
            <TradingCard
              name={draft}
              colorIndex={activeColorIndex}
              number={editingIndex >= 0 ? editingIndex + 1 : state.players.length + 1}
            />
          </View>

          {state.players.length > 0 && (
            <View style={styles.rosterWrap}>
              <Text style={styles.rosterTitle}>IN LOBBY</Text>
              <View style={styles.grid}>
                {state.players.map((player, index) => {
                  const colorIndex = colorIndexFor(player, index);
                  const editing = editingId === player.id;
                  return (
                    <View key={player.id} style={styles.tileCard}>
                      <TradingCard name={player.name} colorIndex={colorIndex} number={index + 1} compact />
                      {editing && (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Delete ${player.name}`}
                          onPress={() => setPendingDelete(player)}
                          hitSlop={10}
                          style={styles.editTrashButton}
                        >
                          <Trash2 size={16} color={colors.red} strokeWidth={2.6} />
                        </Pressable>
                      )}
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${player.name}`}
                        onPress={() => startEdit(player)}
                        hitSlop={8}
                        style={styles.tileEditButton}
                      >
                        <PenToSquareIcon color={colors.text} />
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.sheet}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Add player</Text>
          <View style={styles.lobbyPill}>
            <Text style={styles.lobbyPillText}>{state.players.length}/{LOBBY_CAP} IN LOBBY</Text>
          </View>
        </View>

        <View style={styles.inputWrap}>
          <TextInput
            ref={inputRef}
            value={draft}
            onChangeText={handleDraftChange}
            onSubmitEditing={handleSubmit}
            onFocus={() => scrollRef.current?.scrollToEnd({ animated: true })}
            returnKeyType="done"
            placeholder="Hunter name"
            placeholderTextColor={colors.textMuted}
            maxLength={10}
            style={styles.input}
            accessibilityLabel="Hunter name"
          />
          <View style={styles.colorAnchor}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Choose hunter color"
              onPress={() => setColorOpen((open) => !open)}
              hitSlop={8}
              style={[styles.colorDot, { backgroundColor: activeColor }]}
            />
          </View>
          {colorOpen && (
            <>
              <View style={styles.bubbleWrap} pointerEvents="box-none">
                <View style={styles.colorBubble}>
                  {NAME_PILL_COLORS.map((color, index) => (
                    <Pressable
                      key={color}
                      accessibilityRole="button"
                      accessibilityLabel={`Choose color ${index + 1}`}
                      onPress={() => {
                        if (editingId) {
                          setColorOverrides((prev) => ({ ...prev, [editingId]: index }));
                        } else {
                          setPendingColor(index);
                        }
                        setColorOpen(false);
                      }}
                      style={styles.swatchWrap}
                    >
                      {index === activeColorIndex ? (
                        <View style={styles.swatchRing}>
                          <View style={[styles.colorSwatch, { backgroundColor: color }]} />
                        </View>
                      ) : (
                        <View style={[styles.colorSwatch, { backgroundColor: color }]} />
                      )}
                    </Pressable>
                  ))}
                </View>
              </View>
              <View style={styles.bubbleTail} pointerEvents="none" />
            </>
          )}
        </View>

        <View style={styles.actionRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={editingId ? 'Save name' : `Add ${draft.trim() || 'player'}`}
            disabled={!draft.trim() || duplicateName}
            onPress={handleSubmit}
            style={styles.addOuter}
          >
            <View pointerEvents="none" style={styles.addBase} />
            <View
              style={[
                styles.addFace,
                {
                  backgroundColor: !draft.trim() || duplicateName ? colors.placeholder : activeColor,
                },
              ]}
            >
              <View pointerEvents="none" style={styles.addGloss} />
              <View style={styles.addContent}>
                {editingId ? (
                  <Check size={20} color="#FFFFFF" strokeWidth={2.8} />
                ) : (
                  <Plus size={20} color="#FFFFFF" strokeWidth={2.8} />
                )}
                <Text style={styles.addText} numberOfLines={1}>
                  {editingId ? 'SAVE' : `+ ADD ${draft.trim().toUpperCase() || 'PLAYER'}`}
                </Text>
              </View>
            </View>
          </Pressable>

          <Button3D
            variant="secondary"
            size="md"
            accessibilityRole="button"
            accessibilityLabel="Start Game"
            disabled={!canContinue}
            onPress={() => dispatch({ type: 'PROCEED_TO_RULES' })}
            style={styles.startButton}
            contentStyle={styles.startButtonContent}
          >
            <Play size={18} color={canContinue ? colors.text : colors.textMuted} fill={canContinue ? colors.text : colors.textMuted} strokeWidth={2} />
            <Text style={styles.startText}>START</Text>
          </Button3D>
        </View>
      </View>

      <Modal visible={pendingDelete !== null} transparent animationType="fade" onRequestClose={() => setPendingDelete(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>DELETE PLAYER?</Text>
            <Text style={styles.modalBody}>
              Are you sure you want to remove {pendingDelete?.name.toUpperCase()}?
            </Text>
            <Button3D
              variant="primary"
              size="md"
              accessibilityRole="button"
              accessibilityLabel="Confirm delete"
              onPress={confirmDelete}
            >
              <Text style={styles.modalPrimaryText}>DELETE</Text>
            </Button3D>
            <Button3D
              variant="secondary"
              size="md"
              accessibilityRole="button"
              accessibilityLabel="Cancel delete"
              onPress={() => setPendingDelete(null)}
            >
              <Text style={styles.menuText}>CANCEL</Text>
            </Button3D>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  menuButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  menuPopover: { position: 'absolute', top: 64, right: spacing.xl, width: 180, zIndex: 5 },
  menuText: { ...typography.heading, color: colors.text, fontSize: 14 },
  bars: { width: 24, gap: 5 },
  bar: { height: 3, borderRadius: 2, backgroundColor: colors.text },
  title: { ...typography.heading, color: colors.text, textAlign: 'center', flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingTop: spacing.md, paddingBottom: spacing.xl, alignItems: 'center' },
  previewWrap: { width: '100%', maxWidth: 380, alignItems: 'center', paddingHorizontal: spacing.xl, gap: spacing.xl },
  previewCard: { width: '100%', maxWidth: 300 },
  card: {
    borderWidth: 5,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    alignSelf: 'stretch',
  },
  cardCompact: { borderWidth: 3, borderRadius: radius.md },
  cardTop: { overflow: 'hidden', paddingHorizontal: spacing.md, paddingTop: spacing.md },
  cardTopCompact: { paddingHorizontal: spacing.sm, paddingTop: spacing.sm },
  cardPattern: { ...StyleSheet.absoluteFill },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rarityBadge: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  rarityText: { ...typography.caption, color: colors.text, fontSize: 10 },
  numberBadge: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  numberText: { ...typography.caption, color: colors.text, fontSize: 10 },
  cardAvatarBox: { width: '76%', aspectRatio: 1, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm },
  cardAvatarWrap: { position: 'absolute', width: '84%', height: '84%', bottom: -2, alignItems: 'center', justifyContent: 'center' },
  cardBottom: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.md, gap: spacing.sm },
  cardNameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  cardName: { ...typography.heading, color: colors.text, flex: 1, fontSize: 24, lineHeight: 30 },
  cardNameCompact: { fontSize: 14, lineHeight: 20 },
  cardColorDot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.borderStrong },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  statPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.band,
  },
  statLabel: { ...typography.caption, color: colors.textMuted, fontSize: 9 },
  statValue: { ...typography.label, color: colors.text, fontSize: 12 },
  cardFooter: { ...typography.caption, color: colors.textMuted, textAlign: 'center', fontSize: 10 },
  rosterWrap: { width: '100%', gap: spacing.sm },
  rosterTitle: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
  tileCard: { width: '46%', maxWidth: 150, position: 'relative' },
  editTrashButton: { position: 'absolute', top: -6, right: -6, padding: spacing.xs, backgroundColor: colors.surface, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.borderStrong, zIndex: 3 },
  tileEditButton: { position: 'absolute', bottom: 8, right: 8, padding: 6, backgroundColor: colors.surface, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, zIndex: 2 },
  sheet: {
    backgroundColor: colors.surface,
    borderTopWidth: 2,
    borderTopColor: colors.border,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderLeftColor: colors.border,
    borderRightColor: colors.border,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg },
  sheetTitle: { ...typography.title, color: colors.text, fontSize: 24, lineHeight: 30 },
  lobbyPill: {
    backgroundColor: colors.band,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  lobbyPillText: { ...typography.caption, color: colors.textMuted, fontSize: 10 },
  inputWrap: { width: '100%', position: 'relative', zIndex: 10 },
  colorAnchor: { position: 'absolute', right: 10, top: 0, bottom: 0, width: 32, alignItems: 'center', justifyContent: 'center' },
  colorDot: { width: 32, height: 32, borderRadius: 16, borderWidth: 3, borderColor: colors.text },
  bubbleWrap: { position: 'absolute', left: 0, right: 0, bottom: 46, alignItems: 'center', zIndex: 10 },
  colorBubble: { flexDirection: 'row', gap: 10, padding: 14, paddingBottom: 18, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border },
  swatchWrap: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  swatchRing: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderStyle: 'dashed', borderColor: colors.text },
  colorSwatch: { width: 32, height: 32, borderRadius: 16 },
  bubbleTail: { position: 'absolute', bottom: 38, right: 18, width: 16, height: 16, backgroundColor: colors.surface, transform: [{ rotate: '45deg' }], zIndex: 11 },
  input: { width: '100%', height: 56, minHeight: 56, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.text, backgroundColor: colors.background, color: colors.text, paddingLeft: spacing.lg, paddingRight: 50, ...typography.body },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg },
  addOuter: { flex: 1, position: 'relative', borderRadius: radius.pill, minHeight: 57, justifyContent: 'center' },
  addBase: { position: 'absolute', top: 4, left: 0, right: 0, bottom: 0, borderRadius: radius.pill, backgroundColor: colors.borderStrong },
  addFace: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 4, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.borderStrong, overflow: 'hidden' },
  addGloss: { position: 'absolute', top: 0, left: 0, right: 0, height: '50%', backgroundColor: '#FFFFFF', opacity: 0.2 },
  addContent: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingHorizontal: spacing.md },
  addText: { ...typography.heading, color: '#FFFFFF', fontSize: 15, flexShrink: 1 },
  startButton: { minWidth: 120 },
  startButtonContent: { gap: spacing.xs },
  startText: { ...typography.heading, color: colors.text, fontSize: 16 },
  modalBackdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl, backgroundColor: colors.overlay },
  modalCard: { width: '100%', maxWidth: 340, padding: spacing.xl, borderRadius: radius.lg, backgroundColor: colors.background, borderWidth: 2, borderColor: colors.border, gap: spacing.md },
  modalTitle: { ...typography.heading, color: colors.text, textAlign: 'center' },
  modalBody: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  modalPrimaryText: { ...typography.heading, color: colors.onPrimary },
});
