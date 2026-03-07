import { TextStyle } from 'react-native';
import { Colors } from './Colors';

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

export const Typography = {
  h1: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    color: Colors.text.primary,
  } satisfies TextStyle,

  h2: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.semibold,
    color: Colors.text.primary,
  } satisfies TextStyle,

  h3: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.semibold,
    color: Colors.text.primary,
  } satisfies TextStyle,

  h4: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.text.primary,
  } satisfies TextStyle,

  body: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.normal,
    color: Colors.text.secondary,
  } satisfies TextStyle,

  bodySmall: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.normal,
    color: Colors.text.secondary,
  } satisfies TextStyle,

  caption: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.normal,
    color: Colors.text.tertiary,
  } satisfies TextStyle,

  label: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.text.primary,
  } satisfies TextStyle,

  button: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
  } satisfies TextStyle,

  buttonSmall: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  } satisfies TextStyle,
} as const;
