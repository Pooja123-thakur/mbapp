import { useState } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Line } from 'react-native-svg';

type SlotsDashedDividerProps = {
  color?: string;
  dashLength?: number;
  dashGap?: number;
  style?: StyleProp<ViewStyle>;
};

export function SlotsDashedDivider({
  color = '#CDDBFF',
  dashLength = 7,
  dashGap = 7,
  style,
}: SlotsDashedDividerProps) {
  const [width, setWidth] = useState(0);

  return (
    <View
      style={[styles.wrap, style]}
      onLayout={(event) => {
        setWidth(event.nativeEvent.layout.width);
      }}
    >
      {width > 0 ? (
        <Svg width={width} height={1}>
          <Line
            x1={0}
            y1={0.5}
            x2={width}
            y2={0.5}
            stroke={color}
            strokeWidth={1}
            strokeDasharray={`${dashLength} ${dashGap}`}
          />
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    height: 1,
  },
});
