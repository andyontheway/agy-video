import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { GpsData } from '../types/episode';

interface TopographicMapProps {
  gps: GpsData;
  accentColor?: string;
  isVertical: boolean;
}

const CONTOUR_PATHS = [
  'M 90,220 C 120,120 260,80 370,115 C 470,145 505,250 455,330 C 400,415 245,425 145,370 C 75,330 65,280 90,220 Z',
  'M 135,215 C 160,145 255,115 340,140 C 420,165 445,245 405,305 C 360,375 245,380 170,335 C 120,305 115,260 135,215 Z',
  'M 175,215 C 195,165 260,145 320,165 C 378,185 395,240 365,285 C 332,335 250,340 198,305 C 165,282 160,248 175,215 Z',
  'M 215,220 C 230,188 272,175 308,190 C 344,205 352,240 332,268 C 310,298 258,302 228,278 C 206,260 205,240 215,220 Z',
  'M 250,228 C 260,210 284,205 302,214 C 320,224 322,244 310,256 C 296,270 268,270 254,256 C 244,246 244,238 250,228 Z',
];

export const TopographicMap: React.FC<TopographicMapProps> = ({
  gps,
  accentColor = '#E8B86D',
  isVertical,
}) => {
  const frame = useCurrentFrame();

  const drawProgress = interpolate(frame, [0, 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const pulse = (frame % 45) / 45;
  const beaconRadius = interpolate(pulse, [0, 1], [8, 38]);
  const beaconOpacity = interpolate(pulse, [0, 0.7, 1], [0.85, 0.25, 0]);
  const gentleFloat = Math.sin(frame * 0.04) * 3;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: isVertical ? 360 : 390,
        borderRadius: 18,
        background: 'rgba(8, 14, 22, 0.72)',
        border: '1px solid rgba(255,255,255,0.12)',
        overflow: 'hidden',
      }}
    >
      {/* Coordinate Grid Overlay */}
      <svg
        viewBox="0 0 560 440"
        style={{
          width: '100%',
          height: '100%',
          transform: `translateY(${gentleFloat}px)`,
        }}
      >
        {/* Lat/Lon Grid */}
        {[80, 160, 240, 320, 400, 480].map((x) => (
          <line
            key={`vx-${x}`}
            x1={x}
            y1={0}
            x2={x}
            y2={440}
            stroke="rgba(160, 198, 232, 0.09)"
            strokeWidth="1"
          />
        ))}
        {[70, 140, 210, 280, 350].map((y) => (
          <line
            key={`hy-${y}`}
            x1={0}
            y1={y}
            x2={560}
            y2={y}
            stroke="rgba(160, 198, 232, 0.09)"
            strokeWidth="1"
          />
        ))}

        {/* Animated Contour Rings */}
        {CONTOUR_PATHS.map((d, idx) => {
          const pathLength = 1200;
          const ringProgress = interpolate(
            drawProgress,
            [idx * 0.1, Math.min(1, idx * 0.1 + 0.65)],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          const isInner = idx >= 3;
          return (
            <path
              key={idx}
              d={d}
              fill={idx === 4 ? `${accentColor}1E` : 'none'}
              stroke={isInner ? accentColor : 'rgba(136, 180, 220, 0.5)'}
              strokeWidth={isInner ? 2 : 1.3}
              strokeDasharray={pathLength}
              strokeDashoffset={pathLength * (1 - ringProgress)}
            />
          );
        })}

        {/* Crosshair lines on summit */}
        <line
          x1={282}
          y1={120}
          x2={282}
          y2={350}
          stroke={`${accentColor}55`}
          strokeWidth="1"
          strokeDasharray="4 5"
        />
        <line
          x1={140}
          y1={236}
          x2={420}
          y2={236}
          stroke={`${accentColor}55`}
          strokeWidth="1"
          strokeDasharray="4 5"
        />

        {/* Pulsing Beacon at Summit */}
        <circle
          cx={282}
          cy={236}
          r={beaconRadius}
          fill="none"
          stroke={accentColor}
          strokeWidth="2"
          opacity={beaconOpacity}
        />
        <circle cx={282} cy={236} r={7} fill={accentColor} />
        <circle cx={282} cy={236} r={3} fill="#080D14" />

        {/* Elevation Tag */}
        <g transform="translate(298, 204)">
          <rect
            x={0}
            y={0}
            width={118}
            height={30}
            rx={6}
            fill="rgba(8, 13, 20, 0.9)"
            stroke={`${accentColor}AA`}
            strokeWidth="1"
          />
          <text
            x={10}
            y={20}
            fill={accentColor}
            fontSize="13"
            fontWeight="700"
            fontFamily="Montserrat, sans-serif"
          >
            2.860m PEAK
          </text>
        </g>
      </svg>

      {/* Top-Left Live GPS Telemetry Pill */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 14px',
          borderRadius: 999,
          background: 'rgba(7, 11, 16, 0.85)',
          border: `1px solid ${accentColor}55`,
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: accentColor,
          }}
        />
        <span
          style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: '0.06em',
            color: '#F5F7FA',
          }}
        >
          {gps.lat} • {gps.lon}
        </span>
      </div>

      {/* Bottom-Right Region Pill */}
      <div
        style={{
          position: 'absolute',
          bottom: 14,
          right: 16,
          padding: '6px 12px',
          borderRadius: 8,
          background: 'rgba(7, 11, 16, 0.82)',
          border: '1px solid rgba(255,255,255,0.12)',
          fontFamily: 'Be Vietnam Pro, sans-serif',
          fontSize: 13,
          fontWeight: 600,
          color: '#CBD5E1',
          letterSpacing: '0.04em',
        }}
      >
        {gps.region}
      </div>
    </div>
  );
};
