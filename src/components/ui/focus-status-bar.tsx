import { useFocusEffect } from '@react-navigation/native';
import {
  setStatusBarStyle,
  StatusBar,
  type StatusBarProps,
} from 'expo-status-bar';
import { useCallback } from 'react';

export function FocusStatusBar({ style = 'auto', ...props }: StatusBarProps) {
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(style, true);
    }, [style]),
  );

  return <StatusBar style={style} {...props} />;
}
