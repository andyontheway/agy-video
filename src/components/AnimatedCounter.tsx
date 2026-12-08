import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  unit?: string;
  decimals?: number;
  delayFrames?: number;
  durationFrames?: number;
  style?: React.CSSProperties;
  unitStyle?: React.CSSProperties;
}

function formatVietnameseNumber(num: number, decimals: number): string {
  if (decimals > 0) {
    return num.toFixed(decimals).replace('.', ',');
  }
  const rounded = Math.round(num);
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  prefix = '',
  suffix = '',
  unit = '',
  decimals = 0,
  delayFrames = 6,
  durationFrames = 32,
  style,
  unitStyle,
}) => {
  const frame = useCurrentFrame();

  const current = interpolate(
    frame,
    [delayFrames, delayFrames + durationFrames],
    [0, value],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  return (
    <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>
      {prefix}
      {formatVietnameseNumber(current, decimals)}
      {suffix}
      {unit ? <span style={{ marginLeft: 4, ...unitStyle }}>{unit}</span> : null}
    </span>
  );
};
