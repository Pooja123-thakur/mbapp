import {
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from 'react';
import {
  Dimensions,
  Keyboard,
  Platform,
  ScrollView,
  type ScrollViewProps,
  type TextInput,
  type TextInputProps,
  View,
} from 'react-native';

const SCROLL_CLEARANCE = 32;

type AuthKeyboardScrollContextValue = {
  scrollFieldIntoView: (inputRef: RefObject<TextInput | null>) => void;
};

const AuthKeyboardScrollContext =
  createContext<AuthKeyboardScrollContextValue | null>(null);

/** Merge into TextInput `onFocus` inside auth modals. */
export function useAuthModalFieldFocus(
  inputRef: RefObject<TextInput | null>,
  onFocus?: TextInputProps['onFocus'],
) {
  const ctx = useContext(AuthKeyboardScrollContext);

  return useCallback(
    (e: Parameters<NonNullable<typeof onFocus>>[0]) => {
      onFocus?.(e);
      ctx?.scrollFieldIntoView(inputRef);
    },
    [ctx, inputRef, onFocus],
  );
}

export type AuthModalKeyboardScrollProps = Omit<ScrollViewProps, 'ref'> & {
  children: ReactNode;
  extraBottomInset?: number;
  /** From AuthModalHost — single keyboard height for the open modal. */
  keyboardHeight?: number;
};

export function AuthModalKeyboardScroll({
  children,
  extraBottomInset = 24,
  keyboardHeight = 0,
  contentContainerStyle,
  style,
  onScroll,
  ...scrollProps
}: AuthModalKeyboardScrollProps) {
  const scrollRef = useRef<ScrollView>(null);
  const scrollOffsetY = useRef(0);
  const focusedInputRef = useRef<RefObject<TextInput | null> | null>(null);

  const scrollFieldToVisible = useCallback(
    (inputRef: RefObject<TextInput | null>, kbHeight: number) => {
      const input = inputRef.current;
      if (!input || !scrollRef.current || kbHeight <= 0) {
        return;
      }

      input.measureInWindow((_x, y, _w, h) => {
        const metrics = Keyboard.metrics();
        const windowH = Dimensions.get('window').height;
        const keyboardTop = metrics?.screenY ?? windowH - kbHeight;
        const fieldBottom = y + h;
        const overlap = fieldBottom - (keyboardTop - SCROLL_CLEARANCE);

        if (overlap > 0) {
          scrollRef.current?.scrollTo({
            y: scrollOffsetY.current + overlap,
            animated: true,
          });
        }
      });
    },
    [],
  );

  const scrollFieldIntoView = useCallback(
    (inputRef: RefObject<TextInput | null>) => {
      focusedInputRef.current = inputRef;
      scrollFieldToVisible(inputRef, keyboardHeight);

      if (keyboardHeight <= 0) {
        return;
      }

      requestAnimationFrame(() =>
        scrollFieldToVisible(inputRef, keyboardHeight),
      );
    },
    [keyboardHeight, scrollFieldToVisible],
  );

  useEffect(() => {
    const inputRef = focusedInputRef.current;
    if (!inputRef || keyboardHeight <= 0) {
      return;
    }

    scrollFieldToVisible(inputRef, keyboardHeight);
    const t1 = setTimeout(
      () => scrollFieldToVisible(inputRef, keyboardHeight),
      80,
    );
    const t2 = setTimeout(
      () => scrollFieldToVisible(inputRef, keyboardHeight),
      220,
    );
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [keyboardHeight, scrollFieldToVisible]);

  const keyboardPad =
    keyboardHeight > 0 ? keyboardHeight + extraBottomInset : extraBottomInset;

  return (
    <AuthKeyboardScrollContext.Provider value={{ scrollFieldIntoView }}>
      <ScrollView
        ref={scrollRef}
        style={[{ flex: 1, minHeight: 0 }, style]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        nestedScrollEnabled
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        showsVerticalScrollIndicator
        onScroll={(e) => {
          scrollOffsetY.current = e.nativeEvent.contentOffset.y;
          onScroll?.(e);
        }}
        scrollEventThrottle={16}
        contentContainerStyle={[
          contentContainerStyle,
          { paddingBottom: keyboardPad },
        ]}
        {...scrollProps}
      >
        <View collapsable={false}>{children}</View>
      </ScrollView>
    </AuthKeyboardScrollContext.Provider>
  );
}
