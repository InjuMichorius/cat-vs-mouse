import { Children, cloneElement, isValidElement, useRef } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import type { PressableProps, StyleProp, TextProps, ViewStyle } from 'react-native';
import { buttonStyles, colors, fontFamily, radius, spacing } from '../theme';

type Variant = 'primary' | 'secondary' | 'icon' | 'tile' | 'danger';
type Size = keyof typeof buttonStyles.sizes;

const LIP = 4;

type Props = Omit<PressableProps, 'style'> & {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconOnly?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

export default function Button3D({
  variant = 'secondary',
  size = 'md',
  icon,
  iconOnly = false,
  disabled = false,
  onPressIn,
  onPressOut,
  style,
  contentStyle,
  children,
  ...rest
}: Props) {
  const press = useRef(new Animated.Value(0)).current;
  const variantStyle = buttonStyles[variant];
  const { opacity: disabledOpacity, ...disabledFace } = buttonStyles.disabled[variant];

  const icons: ReactNode[] = [];
  const labels: ReactNode[] = [];
  Children.toArray(children).forEach((child) => {
    if (isValidElement(child) && child.type === Text) {
      const element = child as ReactElement<TextProps>;
      labels.push(cloneElement(element, { style: [element.props.style, styles.label] }));
    } else if (typeof child === 'string' || typeof child === 'number') {
      const textColor = disabled
        ? colors.textMuted
        : variant === 'primary'
          ? colors.onPrimary
          : colors.text;
      labels.push(
        <Text style={[styles.label, { color: textColor }]}>{String(child).toUpperCase()}</Text>,
      );
    } else {
      icons.push(child);
    }
  });

  const allIcons = icon != null ? [icon, ...icons] : icons;
  const hasIcon = allIcons.length > 0;
  const hasLabel = labels.length > 0;
  const circle = iconOnly || (hasIcon && !hasLabel) || size === 'square';

  const preset = buttonStyles.sizes[size];
  const override = StyleSheet.flatten(style);
  const circleSize =
    size === 'square' ? buttonStyles.sizes.square.width : (override?.height ?? preset.minHeight);
  const width = override?.width ?? (circle ? circleSize : undefined);
  const circleWidth = typeof width === 'number'
    ? width
    : typeof circleSize === 'number'
      ? circleSize
      : preset.minHeight;
  const height = circle ? circleWidth + LIP : override?.height;
  const minHeight = override?.minHeight ?? preset.minHeight;
  const paddingHorizontal = circle ? 0 : (override?.paddingHorizontal ?? preset.paddingHorizontal);

  const backgroundColor = disabled ? disabledFace.backgroundColor : variantStyle.backgroundColor;
  const borderColor = disabled ? disabledFace.borderColor : variantStyle.borderColor;
  const lipColor = disabled ? disabledFace.lipColor : variantStyle.lipColor;

  const animate = (toValue: number, duration: number) => {
    Animated.timing(press, {
      toValue,
      duration,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  };

  const translateY = press.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 4],
    extrapolate: 'clamp',
  });

  return (
    <Pressable
      {...rest}
      disabled={disabled}
      onPressIn={(event) => {
        animate(1, 90);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animate(0, 160);
        onPressOut?.(event);
      }}
      style={[
        styles.pressable,
        { width, height, minHeight, paddingHorizontal, borderRadius: radius.pill },
        style,
        { opacity: disabled ? disabledOpacity : 1 },
      ]}
    >
      <View pointerEvents="none" style={[styles.base, { backgroundColor: lipColor }]} />
      <Animated.View
        style={[
          styles.face,
          { backgroundColor, borderColor, transform: [{ translateY }] },
        ]}
      >
        <View pointerEvents="none" style={styles.gloss} />
        <View style={[styles.content, contentStyle]}>
          {allIcons}
          {labels}
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    alignSelf: 'stretch',
    position: 'relative',
  },
  base: {
    position: 'absolute',
    top: LIP,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.pill,
  },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: LIP,
    borderRadius: radius.pill,
    borderWidth: 2,
    overflow: 'hidden',
  },
  gloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: '#FFFFFF',
    opacity: 0.2,
  },
  content: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    zIndex: 1,
  },
  label: {
    fontFamily: fontFamily.displayBold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});
