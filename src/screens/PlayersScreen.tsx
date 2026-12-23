import { ArrowLeft, Check, Play, Plus, Trash2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import type { Dispatch } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ScrollViewInstance, TextInputInstance } from 'react-native';
import { SvgXml } from 'react-native-svg';
import Button3D from '../components/Button3D';
import { MIN_PLAYERS } from '../game/gameReducer';
import type { GameAction, GameState, Player } from '../game/types';
import { colors, radius, spacing, typography } from '../theme';

type Props = {
  state: GameState;
  dispatch: Dispatch<GameAction>;
};

const AVATAR_COLORS = ['#F7F0B9', '#B9D8F7', '#C9B9F7', '#F6E3B9', '#D4F6B9'];
const NAME_PILL_COLORS = ['#E0CC37', '#5199E1', '#8562DE', '#AB8C4B', '#92E056'];

function avatarSmudgeXml(fill: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <g fill="${fill}">
    <path d="M122,22 C146,20 165,30 183,42 C201,55 215,74 218,98 C221,122 216,148 202,169 C188,190 168,207 143,214 C118,221 89,218 67,204 C45,190 29,167 24,141 C19,115 24,86 39,65 C54,44 74,30 98,25 C106,23 114,22 122,22 Z"/>
    <circle cx="34" cy="52" r="5"/>
    <circle cx="26" cy="64" r="3"/>
    <circle cx="204" cy="48" r="4.5"/>
    <circle cx="216" cy="60" r="2.5"/>
    <circle cx="212" cy="176" r="5"/>
    <circle cx="222" cy="162" r="3"/>
    <circle cx="46" cy="198" r="4"/>
    <circle cx="36" cy="186" r="2.5"/>
    <circle cx="132" cy="14" r="3.5"/>
    <circle cx="110" cy="226" r="3.5"/>
    <circle cx="15" cy="122" r="3"/>
    <circle cx="227" cy="116" r="3"/>
  </g>
</svg>`;
}

const PEN_TO_SQUARE_PATH =
  'M471.6 21.7c-21.9-21.9-57.3-21.9-79.2 0L362.3 51.7l97.9 97.9 30.1-30.1c21.9-21.9 21.9-57.3 0-79.2L471.6 21.7zm-299.2 220c-6.1 6.1-10.8 13.6-12.9 21.9l-29.6 88.8c-2.9 8.6-.6 18.1 5.8 24.5s15.9 8.7 24.5 5.8l88.8-29.6c8.2-2.1 15.7-6.7 21.9-12.9L437.7 137.5 339.8 39.6 172.4 241.7zM96 64C43 64 0 107 0 160V416c0 53 43 96 96 96H352c53 0 96-43 96-96V336c0-17.7-14.3-32-32-32s-32 14.3-32 32v80c0 8.8-7.2 16-16 16H96c-8.8 0-16-7.2-16-16V160c0-8.8 7.2-16 16-16h80c17.7 0 32-14.3 32-32s-14.3-32-32-32H96z';

function PenToSquareIcon() {
  return (
    <SvgXml
      xml={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#FFFFFF" d="${PEN_TO_SQUARE_PATH}" /></svg>`}
      width={13}
      height={13}
    />
  );
}

function avatarUri(name: string) {
  return `https://api.dicebear.com/11.x/cats/svg?tags=mood:positive&mouthVariant=smile,grin,open,cat&furColor=f2b36b,f7dcb0&backgroundColor=00000000&seed=${encodeURIComponent(name || 'hunter')}`;
}

function stripDicebearBackground(svg: string) {
  return svg
    .replace(/<use[^>]*data-dicebear-component="scene"[^>]*\/?>/gi, '')
    .replace(/<g[^>]*id="scene-[^"]*"[^>]*>[\s\S]*?<\/g>/gi, '');
}

function CatAvatar({ name, size }: { name: string; size: string }) {
  const [xml, setXml] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch(avatarUri(name))
      .then((r) => r.text())
      .then((svg) => {
        if (!cancelled) setXml(stripDicebearBackground(svg));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [name]);
  if (!xml) return <View style={{ width: '100%', height: '100%' }} />;
  return <SvgXml xml={xml} width={size} height={size} />;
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
        <View style={styles.grid}>
          {state.players.map((player, index) => {
            const colorIndex = colorIndexFor(player, index);
            const fill = AVATAR_COLORS[colorIndex];
            const pillColor = NAME_PILL_COLORS[colorIndex];
            const editing = editingId === player.id;
            return (
              <View key={player.id} style={styles.tileCard}>
                <View style={styles.avatarBox}>
                  <SvgXml xml={avatarSmudgeXml(fill)} width="100%" height="100%" />
                  <View style={styles.avatarCatWrap} pointerEvents="none">
                    <CatAvatar name={player.name} size="100%" />
                  </View>
                  {editing && (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Delete ${player.name}`}
                      onPress={() => setPendingDelete(player)}
                      hitSlop={10}
                      style={styles.editTrashButton}
                    >
                      <Trash2 size={18} color={colors.text} strokeWidth={2.4} />
                    </Pressable>
                  )}
                </View>
                <View style={[styles.namePill, { backgroundColor: pillColor }]}>
                  <Text style={styles.playerName} numberOfLines={1}>{player.name.toUpperCase()}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${player.name}`}
                    onPress={() => startEdit(player)}
                    hitSlop={8}
                    style={styles.editButton}
                  >
                    <PenToSquareIcon />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.inputRow}>
          <View style={styles.inputWrap}>
            <TextInput
              ref={inputRef}
              value={draft}
              onChangeText={handleDraftChange}
              onSubmitEditing={handleSubmit}
              onFocus={() => scrollRef.current?.scrollToEnd({ animated: true })}
              returnKeyType="done"
              placeholder="HUNTER NAME"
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
              {colorOpen && (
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
                      style={[
                        styles.colorSwatch,
                        { backgroundColor: color, borderColor: index === activeColorIndex ? colors.text : colors.borderStrong },
                      ]}
                    />
                  ))}
                  <View style={styles.bubbleTail} pointerEvents="none" />
                </View>
              )}
            </View>
          </View>
          <Button3D
            variant="primary"
            size="square"
            accessibilityRole="button"
            accessibilityLabel={editingId ? 'Save name' : 'Add hunter'}
            disabled={!draft.trim() || duplicateName}
            onPress={handleSubmit}
            style={styles.addIconButton}
          >
            {editingId ? (
              <Check size={24} color={draft.trim() ? colors.onPrimary : '#FFF7F5'} strokeWidth={2.6} />
            ) : (
              <Plus size={24} color={draft.trim() ? colors.onPrimary : '#FFF7F5'} strokeWidth={2.6} />
            )}
          </Button3D>
          <Button3D
            variant="primary"
            size="square"
            accessibilityRole="button"
            accessibilityLabel="Game Rules"
            disabled={!canContinue}
            onPress={() => dispatch({ type: 'PROCEED_TO_RULES' })}
            style={styles.playButton}
          >
            <Play size={24} color={canContinue ? colors.onPrimary : '#FFF7F5'} fill={canContinue ? colors.onPrimary : '#FFF7F5'} strokeWidth={2} />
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
  container: { flex: 1, paddingHorizontal: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, paddingTop: spacing.lg },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  menuButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  menuPopover: { position: 'absolute', top: 64, right: spacing.xl, width: 180, zIndex: 5 },
  menuText: { ...typography.heading, color: colors.text, fontSize: 14 },
  bars: { width: 24, gap: 5 },
  bar: { height: 3, borderRadius: 2, backgroundColor: colors.text },
  title: { ...typography.heading, color: colors.text, textAlign: 'center', flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingTop: spacing.sm, paddingBottom: spacing.xl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between', marginTop: spacing.sm },
  tileCard: { width: '48%', alignItems: 'center' },
  avatarBox: { width: '100%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  avatarCatWrap: { position: 'absolute', width: '82%', height: '82%', bottom: -2, alignItems: 'center', justifyContent: 'center' },
  editTrashButton: { position: 'absolute', top: 0, right: 0, padding: spacing.xs, zIndex: 2 },
  namePill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, minWidth: 100, marginTop: 2, paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.pill },
  playerName: { ...typography.label, color: '#FFFFFF', textAlign: 'center' },
  editButton: { padding: 2 },
  inputWrap: { flex: 1, position: 'relative' },
  colorAnchor: { position: 'absolute', right: 10, top: 0, bottom: 0, width: 32, alignItems: 'center', justifyContent: 'center' },
  colorDot: { width: 32, height: 32, borderRadius: 16, borderWidth: 3, borderColor: colors.text },
  colorBubble: { position: 'absolute', bottom: 44, right: -8, flexDirection: 'row', gap: 10, padding: 12, paddingBottom: 16, backgroundColor: colors.surface, borderWidth: 3, borderColor: colors.text, borderRadius: radius.lg, zIndex: 10 },
  colorSwatch: { width: 32, height: 32, borderRadius: 16, borderWidth: 3 },
  bubbleTail: { position: 'absolute', bottom: -10, right: 14, width: 16, height: 16, backgroundColor: colors.surface, borderRightWidth: 3, borderBottomWidth: 3, borderColor: colors.text, transform: [{ rotate: '45deg' }] },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  input: { width: '100%', height: 56, minHeight: 56, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.text, backgroundColor: colors.surface, color: colors.text, paddingLeft: spacing.lg, paddingRight: 50, ...typography.body },
  addIconButton: { width: 56, height: 56, minHeight: 56, borderRadius: radius.pill },
  footer: { paddingBottom: spacing.lg, paddingTop: spacing.sm },
  playButton: { width: 56, height: 56, minHeight: 56, borderRadius: radius.pill },
  modalBackdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl, backgroundColor: colors.overlay },
  modalCard: { width: '100%', maxWidth: 340, padding: spacing.xl, borderRadius: radius.lg, backgroundColor: colors.background, borderWidth: 2, borderColor: colors.border, gap: spacing.md },
  modalTitle: { ...typography.heading, color: colors.text, textAlign: 'center' },
  modalBody: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  modalPrimaryText: { ...typography.heading, color: colors.onPrimary },
});
