import { TextStyle } from 'react-native';
import { lightColors } from './Colors';
import type { ThemeColors } from './Colors';

export const FontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 48,
} as const;

export const FontWeight = {
  normal: '400' as TextStyle['fontWeight'],
  medium: '500' as TextStyle['fontWeight'],
  semibold: '600' as TextStyle['fontWeight'],
  bold: '700' as TextStyle['fontWeight'],
};

/** Static light-mode typography (backwards compat — migrate to getTypography for dark mode) */
export const Typography = getTypography(lightColors);

export function getTypography(colors: ThemeColors) {
  return {
    h1: {
      fontSize: FontSize['3xl'],
      lineHeight: Math.round(FontSize['3xl'] * 1.3),
      fontWeight: FontWeight.bold,
      color: colors.text.primary,
    } satisfies TextStyle,

    h2: {
      fontSize: FontSize['2xl'],
      lineHeight: Math.round(FontSize['2xl'] * 1.3),
      fontWeight: FontWeight.semibold,
      color: colors.text.primary,
    } satisfies TextStyle,

    h3: {
      fontSize: FontSize.xl,
      lineHeight: Math.round(FontSize.xl * 1.3),
      fontWeight: FontWeight.semibold,
      color: colors.text.primary,
    } satisfies TextStyle,

    h4: {
      fontSize: FontSize.lg,
      lineHeight: Math.round(FontSize.lg * 1.3),
      fontWeight: FontWeight.semibold,
      color: colors.text.primary,
    } satisfies TextStyle,

    body: {
      fontSize: FontSize.base,
      lineHeight: Math.round(FontSize.base * 1.4),
      fontWeight: FontWeight.normal,
      color: colors.text.secondary,
    } satisfies TextStyle,

    bodySmall: {
      fontSize: FontSize.sm,
      lineHeight: Math.round(FontSize.sm * 1.4),
      fontWeight: FontWeight.normal,
      color: colors.text.secondary,
    } satisfies TextStyle,

    caption: {
      fontSize: FontSize.xs,
      lineHeight: Math.round(FontSize.xs * 1.4),
      fontWeight: FontWeight.normal,
      color: colors.text.tertiary,
    } satisfies TextStyle,

    label: {
      fontSize: FontSize.sm,
      lineHeight: Math.round(FontSize.sm * 1.3),
      fontWeight: FontWeight.semibold,
      color: colors.text.primary,
    } satisfies TextStyle,

    button: {
      fontSize: FontSize.base,
      lineHeight: Math.round(FontSize.base * 1.3),
      fontWeight: FontWeight.semibold,
    } satisfies TextStyle,

    buttonSmall: {
      fontSize: FontSize.sm,
      lineHeight: Math.round(FontSize.sm * 1.3),
      fontWeight: FontWeight.semibold,
    } satisfies TextStyle,
  };
}

export type TypographyStyles = ReturnType<typeof getTypography>;
