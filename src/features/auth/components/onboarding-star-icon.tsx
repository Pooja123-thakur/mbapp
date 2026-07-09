import { memo, useId } from 'react';
import Svg, { ClipPath, Defs, G, Mask, Path, Rect } from 'react-native-svg';

/** Renders `assets/auth/star-icon.svg` (40×40 viewBox, scales with `size`). */
export const OnboardingStarIcon = memo(function OnboardingStarIcon({
  size = 40,
}: {
  size?: number;
}) {
  const raw = useId();
  const id = raw.replace(/[^a-zA-Z0-9_-]/g, '') || 'star';
  const clipId = `${id}-clip`;
  const maskId = `${id}-mask`;

  return (
    <Svg
      accessibilityLabel="Decorative star"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
    >
      <Rect width={40} height={40} rx={20} fill="#E1E9FF" fillOpacity={0.6} />
      <Defs>
        <ClipPath id={clipId}>
          <Rect width={24} height={24} fill="white" x={8} y={8} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${clipId})`}>
        <Mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x={8}
          y={8}
          width={24}
          height={24}
          maskType="luminance"
        >
          <Path d="M32 8H8V32H32V8Z" fill="white" />
        </Mask>
        <G mask={`url(#${maskId})`}>
          <Path
            opacity={0.4}
            d="M30 20C21.22 20.67 20.67 21.22 20 30C19.33 21.22 18.78 20.67 10 20C18.78 19.33 19.33 18.78 20 10C20.67 18.78 21.22 19.33 30 20Z"
            stroke="#386EFF"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M30 20C21.22 20.67 20.67 21.22 20 30C19.33 21.22 18.78 20.67 10 20"
            stroke="#386EFF"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </G>
      </G>
    </Svg>
  );
});
