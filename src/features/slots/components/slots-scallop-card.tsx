import { type ReactNode, useMemo, useState } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const RECEIPT_WAVE_HEIGHT = 9;
const RECEIPT_WAVE_OVERLAP = 4;
const RECEIPT_WAVE_SEGMENT = 14;

export const SLOTS_SCALLOP_WAVE_HEIGHT = RECEIPT_WAVE_HEIGHT;
export const SLOTS_SCALLOP_OVERLAP = RECEIPT_WAVE_OVERLAP;

function buildReceiptScallopPath(width: number): string {
  const segments = Math.max(10, Math.round(width / RECEIPT_WAVE_SEGMENT));
  const segmentWidth = width / segments;
  let path = `M 0 ${RECEIPT_WAVE_HEIGHT}`;

  for (let i = 0; i < segments; i += 1) {
    const peakX = (i + 0.5) * segmentWidth;
    const endX = (i + 1) * segmentWidth;
    path += ` Q ${peakX} 0 ${endX} ${RECEIPT_WAVE_HEIGHT}`;
  }

  const bottomY = RECEIPT_WAVE_HEIGHT + RECEIPT_WAVE_OVERLAP;
  path += ` L ${width} ${bottomY} L 0 ${bottomY} Z`;
  return path;
}

function ReceiptScallopEdge({ width }: { width: number }) {
  const path = useMemo(() => buildReceiptScallopPath(width), [width]);
  const svgHeight = RECEIPT_WAVE_HEIGHT + RECEIPT_WAVE_OVERLAP;

  return (
    <Svg
      width={width}
      height={svgHeight}
      viewBox={`0 0 ${width} ${svgHeight}`}
      style={styles.receiptScallopSvg}
      pointerEvents="none"
    >
      <Path d={path} fill="#FFFFFF" />
    </Svg>
  );
}

type SlotsScallopCardProps = {
  children: ReactNode;
  padding?: number;
  style?: ViewStyle;
};

export function SlotsScallopCard({
  children,
  padding = 16,
  style,
}: SlotsScallopCardProps) {
  const [cardWidth, setCardWidth] = useState(0);

  return (
    <View
      style={styles.receiptWrap}
      onLayout={(event) => {
        setCardWidth(event.nativeEvent.layout.width);
      }}
    >
      {cardWidth > 0 ? <ReceiptScallopEdge width={cardWidth} /> : null}

      <View
        style={[
          styles.summaryCard,
          {
            padding,
            marginTop: -RECEIPT_WAVE_OVERLAP,
          },
          style,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  receiptWrap: {
    position: 'relative',
    overflow: 'hidden',
  },
  receiptScallopSvg: {
    zIndex: 1,
  },
  summaryCard: {
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
});
