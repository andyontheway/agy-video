import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { ElevationPoint } from '../types/episode';

interface ElevationChartProps {
  points: ElevationPoint[];
  accentColor?: string;
  isVertical: boolean;
}

export const ElevationChart: React.FC<ElevationChartProps> = ({
  points,
  accentColor = '#E8B86D',
  isVertical,
}) => {
  const frame = useCurrentFrame();

  if (points.length < 2) {
    return null;
  }

  const width = 760;
  const height = isVertical ? 320 : 340;
  const padLeft = 72;
  const padRight = 56;
  const padTop = 44;
  const padBottom = 64;

  const minElev = Math.min(...points.map((p) => p.elevationM)) - 150;
  const maxElev = Math.max(...points.map((p) => p.elevationM)) + 120;
  const maxKm = Math.max(...points.map((p) => p.km), 1);

  const coords = points.map((p) => {
    const x = padLeft + (p.km / maxKm) * (width - padLeft - padRight);
    const y =
      padTop +
      (1 - (p.elevationM - minElev) / Math.max(1, maxElev - minElev)) *
        (height - padTop - padBottom);
    return { ...p, x, y };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${
    height - padBottom
  } L ${coords[0].x.toFixed(1)} ${height - padBottom} Z`;

  const reveal = interpolate(frame, [6, 52], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const totalLength = 1100;

  return (
    <div style={{ width: '100%' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        <defs>
          <linearGradient id="elevAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.42" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.02" />
          </linearGradient>
          <clipPath id="elevRevealClip">
            <rect
              x={0}
              y={0}
              width={padLeft + reveal * (width - padLeft)}
              height={height}
            />
          </clipPath>
        </defs>

        {/* Horizontal altitude guide lines */}
        {[1800, 2200, 2600, 2860].map((elev) => {
          const y =
            padTop +
            (1 - (elev - minElev) / Math.max(1, maxElev - minElev)) *
              (height - padTop - padBottom);
          return (
            <g key={elev}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="rgba(255,255,255,0.1)"
                strokeDasharray="4 6"
              />
              <text
                x={padLeft - 12}
                y={y + 4}
                textAnchor="end"
                fill="#94A3B8"
                fontSize="13"
                fontFamily="Montserrat, sans-serif"
              >
                {elev.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}m
              </text>
            </g>
          );
        })}

        {/* Area Fill clipped by reveal */}
        <path d={areaPath} fill="url(#elevAreaGrad)" clipPath="url(#elevRevealClip)" />

        {/* Animated Elevation Line */}
        <path
          d={linePath}
          fill="none"
          stroke={accentColor}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={totalLength}
          strokeDashoffset={totalLength * (1 - reveal)}
        />

        {/* Milestone Nodes */}
        {coords.map((c, idx) => {
          const threshold = idx / Math.max(1, coords.length - 1);
          const nodeOpacity = interpolate(reveal, [Math.max(0, threshold - 0.1), Math.min(1, threshold + 0.08)], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const isLast = idx === coords.length - 1;
          return (
            <g key={c.label} opacity={nodeOpacity}>
              <line
                x1={c.x}
                y1={c.y}
                x2={c.x}
                y2={height - padBottom}
                stroke="rgba(255,255,255,0.18)"
                strokeDasharray="3 4"
              />
              <circle
                cx={c.x}
                cy={c.y}
                r={isLast ? 8 : 6}
                fill={isLast ? accentColor : '#0B121C'}
                stroke={accentColor}
                strokeWidth="3"
              />
              {/* Elevation pill above point */}
              <text
                x={c.x}
                y={c.y - 16}
                textAnchor="middle"
                fill={isLast ? accentColor : '#F8FAFC'}
                fontSize={isLast ? '18' : '15'}
                fontWeight="700"
                fontFamily="Montserrat, sans-serif"
              >
                {c.elevationM.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}m
              </text>
              {/* Landmark & km below axis */}
              <text
                x={c.x}
                y={height - padBottom + 24}
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize="14"
                fontWeight="600"
                fontFamily="Be Vietnam Pro, sans-serif"
              >
                {c.label}
              </text>
              <text
                x={c.x}
                y={height - padBottom + 44}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="12"
                fontFamily="Montserrat, sans-serif"
              >
                {c.km} km
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
