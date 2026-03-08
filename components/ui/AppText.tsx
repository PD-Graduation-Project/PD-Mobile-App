import { Text, Platform, TextProps } from 'react-native';
import React, { Children, isValidElement, ReactNode } from 'react';

/**
 * AppText — Drop-in replacement for RN Text.
 *
 * Works around the React Native 0.81 + Android 15/16 text rendering bug
 * (facebook/react-native#53286, #53666) where the last word of a text
 * block gets clipped.  The fix appends a zero-width space + regular space
 * at the end of every *leaf* string so the layout engine allocates enough
 * room for the final word.
 *
 * On iOS the children pass through untouched.
 */

const SUFFIX = '\u200B '; // zero-width space + regular space

function addSuffix(children: ReactNode): ReactNode {
  const arr = Children.toArray(children);

  if (arr.length === 0) return children;

  const last = arr[arr.length - 1];

  if (typeof last === 'string') {
    arr[arr.length - 1] = last + SUFFIX;
  } else if (typeof last === 'number') {
    arr[arr.length - 1] = String(last) + SUFFIX;
  } else if (isValidElement(last) && last.type === AppText) {
    // Nested AppText will handle its own suffix — no double-suffix
  } else if (isValidElement(last)) {
    // Unknown element — leave as-is; we can't safely modify it
  }

  return arr.length === 1 ? arr[0] : arr;
}

export default function AppText({ children, ...rest }: TextProps) {
  const rendered = Platform.OS === 'android' ? addSuffix(children) : children;

  return <Text {...rest}>{rendered}</Text>;
}
