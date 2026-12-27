import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { colors, radius, spacing, typography } from '../theme';

export const AVATAR_COLORS = ['#F7F0B9', '#B9D8F7', '#C9B9F7', '#F6E3B9', '#D4F6B9'];
export const NAME_PILL_COLORS = ['#E0CC37', '#5199E1', '#8562DE', '#AB8C4B', '#92E056'];

export function avatarSmudgeXml(fill: string) {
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

function avatarUri(name: string) {
  return `https://api.dicebear.com/11.x/cats/svg?tags=mood:positive&mouthVariant=smile,grin,open,cat&furColor=f2b36b,f7dcb0&backgroundColor=00000000&seed=${encodeURIComponent(name || 'hunter')}`;
}

function stripDicebearBackground(svg: string) {
  return svg
    .replace(/<use[^>]*data-dicebear-component="scene"[^>]*\/?>/gi, '')
    .replace(/<g[^>]*id="scene-[^"]*"[^>]*>[\s\S]*?<\/g>/gi, '');
}

export function CatAvatar({ name, size }: { name: string; size: string }) {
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

type CatAvatarCardProps = {
  name: string;
  colorIndex: number;
  selected?: boolean;
  outlineAvatar?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function CatAvatarCard({
  name,
  colorIndex,
  selected = false,
  outlineAvatar = false,
  onPress,
  accessibilityLabel,
  style,
}: CatAvatarCardProps) {
  const content = (
    <View style={[styles.card, !outlineAvatar && selected && styles.selected, !onPress && style]}>
      <View style={[styles.avatarBox, outlineAvatar && styles.avatarOutline, outlineAvatar && selected && styles.selected]}>
        <SvgXml xml={avatarSmudgeXml(AVATAR_COLORS[colorIndex])} width="100%" height="100%" />
        <View style={styles.catWrap} pointerEvents="none">
          <CatAvatar name={name} size="100%" />
        </View>
      </View>
      <View style={[styles.namePill, { backgroundColor: NAME_PILL_COLORS[colorIndex] }]}>
        <Text style={styles.nameText} numberOfLines={1}>{name.toUpperCase()}</Text>
      </View>
    </View>
  );

  if (!onPress) return content;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `Select ${name}`}
      accessibilityState={{ selected }}
      onPress={onPress}
      hitSlop={4}
      style={style}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', padding: spacing.xs, borderRadius: radius.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: 'transparent' },
  selected: { borderColor: colors.text },
  avatarBox: { width: '100%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  avatarOutline: { borderRadius: radius.md, borderWidth: 2, borderStyle: 'dashed', borderColor: 'transparent', padding: 2 },
  catWrap: { position: 'absolute', width: '82%', height: '82%', bottom: -2, alignItems: 'center', justifyContent: 'center' },
  namePill: { marginTop: 2, minWidth: 72, maxWidth: '100%', paddingHorizontal: spacing.sm, paddingVertical: 6, borderRadius: radius.pill },
  nameText: { ...typography.label, color: '#FFFFFF', textAlign: 'center', fontSize: 12 },
});
