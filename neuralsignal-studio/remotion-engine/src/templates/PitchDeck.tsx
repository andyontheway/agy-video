import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ResolvedStyle, TemplateProps } from '../types';
import { FONT_HEADING, FONT_MONO } from '../lib/fonts';
import { SafeZone } from '../components/SafeZone';
import {
  activeFocusIndex,
  breathe,
  useResponsiveMetrics,
  useSceneDurationFrames,
  type ResponsiveMetrics,
} from '../lib/layout';
import { getSurfaceEffectStyle, SurfaceEffectOverlay } from '../lib/surfaceEffects';

// ── Types matching user Pitch Deck motion_graphic_data ──────────────────────

interface CounterItem {
  label: string;
  value: string;
  color?: string;
}

interface WaterfallStep {
  label: string;
  value: number;
  color?: string;
  highlight?: boolean;
  note?: string;
}

interface GroupedBarItem {
  label: string;
  gross_profit: number;
  net_profit: number;
  color?: string;
  highlight?: boolean;
}

interface DonutSlice {
  label: string;
  value: number;
  pct: number;
  color?: string;
}

interface ScenarioRow {
  tier: string;
  cars_per_day: number;
  rev_m: number;
  net_m: number;
  payback_m: number | null;
  profit_24m_investor_m?: number;
  roi_24m: string;
  color?: string;
}

interface RiskControl {
  risk: string;
  severity: string;
  mitigation: string;
}

interface RoadmapMilestone {
  phase: string;
  goal: string;
}

interface PitchVisualData {
  type:
    | 'counter_cards'
    | 'waterfall_unit_economics'
    | 'grouped_bar_chart'
    | 'donut_capex'
    | 'scenario_table_and_payback_line'
    | 'risk_shield_list'
    | 'roadmap_and_cta';
  title?: string;
  subtitle?: string;
  theme_color?: string;
  bullets?: string[];
  badge?: string;
  // counter_cards
  items?: CounterItem[];
  clusters?: string[];
  // waterfall_unit_economics
  unit?: string;
  steps?: WaterfallStep[];
  funnel_tiers?: { tag: string; title: string; desc: string; color?: string }[];
  // grouped_bar_chart
  fixed_cost_line?: number;
  bars?: GroupedBarItem[];
  // donut_capex
  total_million_vnd?: number;
  net_capex_million_vnd?: number;
  slices?: DonutSlice[];
  callouts?: { label: string; is_trap?: boolean }[];
  // scenario_table_and_payback_line
  investor_capital_m?: number;
  priority_share_pct?: number;
  equity_share_pct?: number;
  scenarios?: ScenarioRow[];
  // risk_shield_list
  controls?: RiskControl[];
  cut_loss_rule?: string;
  // roadmap_and_cta
  milestones?: RoadmapMilestone[];
  cta_title?: string;
  cta_subtext?: string;
  contact_pills?: string[];
}

/** Picks dark ink when chip/fill color is light (e.g. #fef08a yellow). */
function contrastTextFor(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#F8FAFC';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? '#0F172A' : '#F8FAFC';
}

function formatCounterDisplay(targetStr: string, progress: number): string {
  const p = Math.min(1, Math.max(0, progress));
  const match = targetStr.match(/^([^\d]*)([\d.,]+)(.*)$/);
  if (!match) return targetStr;
  const prefix = match[1] ?? '';
  const numRaw = match[2] ?? '0';
  const suffix = match[3] ?? '';
  const hasDotThousands = /\d\.\d{3}/.test(numRaw);
  const hasCommaDecimal = /\d,\d{1,2}$/.test(numRaw);
  const normalized = hasDotThousands
    ? numRaw.replace(/\./g, '').replace(',', '.')
    : numRaw.replace(',', '.');
  const target = parseFloat(normalized);
  if (!Number.isFinite(target)) return targetStr;
  const cur = target * p;
  if (hasDotThousands) {
    return `${prefix}${Math.round(cur).toLocaleString('de-DE')}${suffix}`;
  }
  if (hasCommaDecimal) {
    return `${prefix}${cur.toFixed(1).replace('.', ',')}${suffix}`;
  }
  return `${prefix}${Math.round(cur)}${suffix}`;
}

export const PitchDeck: React.FC<TemplateProps> = ({ scene, style, subtitlesEnabled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDurationFrames();
  const m = useResponsiveMetrics(subtitlesEnabled);

  const vd = (scene.visual_data ?? {}) as unknown as PitchVisualData;
  const headerOpacity = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  const headerY = interpolate(frame, [0, 14], [18, 0], { extrapolateRight: 'clamp' });
  const accentCol = vd.theme_color ?? style.accent;
  const pillCol =
    accentCol.toUpperCase() === '#15803D'
      ? '#4ADE80'
      : accentCol.toUpperCase() === '#DC2626'
        ? '#F87171'
        : accentCol;

  return (
    <SafeZone justify="center" layout={scene.ui_layout} subtitlesEnabled={subtitlesEnabled}>
      {/* Header */}
      <div
        style={{
          marginBottom: m.isVertical ? 24 : 22,
          opacity: headerOpacity,
          transform: `translateY(${headerY}px)`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: m.isVertical ? 'flex-start' : 'flex-end',
          flexDirection: m.isVertical ? 'column' : 'row',
          gap: 14,
        }}
      >
        <div style={{ flex: 1 }}>
          {scene.kicker && (
            <div
              style={{
                display: 'inline-block',
                fontFamily: FONT_MONO,
                fontSize: m.isVertical ? 18 : 16,
                fontWeight: 800,
                letterSpacing: 2,
                color: pillCol,
                backgroundColor: `${accentCol}22`,
                border: `1.5px solid ${pillCol}66`,
                padding: '6px 14px',
                borderRadius: 999,
                marginBottom: 10,
              }}
            >
              {scene.kicker}
            </div>
          )}
          <div
            style={{
              fontFamily: FONT_HEADING,
              fontSize: m.isVertical ? 40 : 42,
              fontWeight: 800,
              color: style.ink,
              lineHeight: 1.15,
              letterSpacing: -0.4,
            }}
          >
            {vd.title ?? scene.on_screen_text ?? scene.section_label}
          </div>
          {vd.subtitle && (
            <div
              style={{
                fontFamily: FONT_HEADING,
                fontSize: m.isVertical ? 22 : 21,
                fontWeight: 600,
                color: `${style.ink}BB`,
                marginTop: 6,
              }}
            >
              {vd.subtitle}
            </div>
          )}
        </div>

        {vd.badge && (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 16,
              fontWeight: 800,
              padding: '10px 18px',
              borderRadius: 12,
              backgroundColor: `${accentCol}24`,
              border: `1.5px solid ${pillCol}88`,
              color: pillCol,
              whiteSpace: 'nowrap',
            }}
          >
            {vd.badge}
          </div>
        )}
      </div>

      {/* Motion Graphic Content by Type */}
      {vd.type === 'counter_cards' && (
        <CounterCardsView vd={vd} style={style} frame={frame} fps={fps} durationInFrames={durationInFrames} m={m} />
      )}
      {vd.type === 'waterfall_unit_economics' && (
        <WaterfallView vd={vd} style={style} frame={frame} fps={fps} durationInFrames={durationInFrames} m={m} />
      )}
      {vd.type === 'grouped_bar_chart' && (
        <GroupedBarView vd={vd} style={style} frame={frame} fps={fps} durationInFrames={durationInFrames} m={m} />
      )}
      {vd.type === 'donut_capex' && (
        <DonutCapexView vd={vd} style={style} frame={frame} fps={fps} durationInFrames={durationInFrames} m={m} />
      )}
      {vd.type === 'scenario_table_and_payback_line' && (
        <ScenarioPaybackView vd={vd} style={style} frame={frame} fps={fps} durationInFrames={durationInFrames} m={m} />
      )}
      {vd.type === 'risk_shield_list' && (
        <RiskShieldView vd={vd} style={style} frame={frame} fps={fps} durationInFrames={durationInFrames} m={m} />
      )}
      {vd.type === 'roadmap_and_cta' && (
        <RoadmapCtaView vd={vd} style={style} frame={frame} fps={fps} durationInFrames={durationInFrames} m={m} />
      )}
    </SafeZone>
  );
};

interface SubViewProps {
  vd: PitchVisualData;
  style: ResolvedStyle;
  frame: number;
  fps: number;
  durationInFrames: number;
  m: ResponsiveMetrics;
}

// ── 1. Counter Cards + Binh Phu Q6 Heatmap Radar ────────────────────────────
const CounterCardsView: React.FC<SubViewProps> = ({ vd, style, frame, fps, m }) => {
  const items = vd.items ?? [];
  const clusters = vd.clusters ?? [
    'The Western Capital',
    'Him Lam Chợ Lớn',
    'Starlight Riverside',
    'Asiana Capella',
  ];
  const radarSweep = (frame * 2.4) % 360;
  const ringPulse = breathe(frame, 0.78, 1.12, 0.08);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: m.isVertical ? '1fr' : '1.05fr 1.25fr',
        gap: 24,
        alignItems: 'stretch',
      }}
    >
      {/* Left: Binh Phu Q.6 Map Radar */}
      <div
        style={{
          borderRadius: 24,
          padding: 26,
          position: 'relative',
          overflow: 'hidden',
          minHeight: m.isVertical ? 320 : 500,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...getSurfaceEffectStyle(style, frame, { isFocused: true }),
        }}
      >
        <SurfaceEffectOverlay style={style} frame={frame} seedOffset={1} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 }}>
          <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, color: '#fef08a' }}>
            BẢN ĐỒ NHIỆT • BÌNH PHÚ Q.6
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 14, color: `${style.ink}AA` }}>
            R = 1,5 KM
          </span>
        </div>

        {/* SVG Tactical Radar + 4 Apartment Nodes */}
        <svg viewBox="0 0 420 300" style={{ width: '100%', height: m.isVertical ? 200 : 320, zIndex: 2 }}>
          {/* Axis roads: Ly Chieu Hoang & Tran Van Kieu */}
          <line x1="25" y1="150" x2="395" y2="150" stroke="#0284c7" strokeOpacity="0.45" strokeWidth="3" strokeDasharray="8 6" />
          <line x1="210" y1="20" x2="210" y2="280" stroke="#0284c7" strokeOpacity="0.35" strokeWidth="2.5" strokeDasharray="6 6" />
          <text x="34" y="140" fill="#94a3b8" fontSize="11" fontFamily={FONT_MONO}>TRỤC LÝ CHIÊU HOÀNG</text>
          <text x="218" y="34" fill="#94a3b8" fontSize="11" fontFamily={FONT_MONO}>TRẦN VĂN KIỂU</text>

          {/* Radar circles */}
          {[52, 96, 138].map((r, i) => (
            <circle
              key={r}
              cx="210"
              cy="150"
              r={r * (i === 2 ? ringPulse * 0.96 : 1)}
              fill="none"
              stroke="#15803d"
              strokeOpacity={0.5 - i * 0.12}
              strokeWidth="1.5"
            />
          ))}

          {/* Sweep sector */}
          <g transform={`rotate(${radarSweep} 210 150)`}>
            <line x1="210" y1="150" x2="345" y2="150" stroke="#fef08a" strokeOpacity="0.7" strokeWidth="2" />
          </g>

          {/* Center Station */}
          <circle cx="210" cy="150" r="14" fill="#15803d" stroke="#fef08a" strokeWidth="3" />
          <text x="210" y="182" textAnchor="middle" fill="#fef08a" fontSize="12" fontWeight="800" fontFamily={FONT_MONO}>
            TRẠM BÌNH PHÚ
          </text>

          {/* 4 Apartment clusters */}
          {[
            { x: 96, y: 74, name: clusters[0] },
            { x: 326, y: 78, name: clusters[1] },
            { x: 94, y: 226, name: clusters[2] },
            { x: 326, y: 224, name: clusters[3] },
          ].map((pt, idx) => {
            const p = spring({ frame: frame - (10 + idx * 6), fps, config: { damping: 14, stiffness: 100 } });
            return (
              <g key={pt.name} opacity={p}>
                <line x1="210" y1="150" x2={pt.x} y2={pt.y} stroke="#fef08a" strokeOpacity="0.35" strokeWidth="1.5" />
                <circle cx={pt.x} cy={pt.y} r="9" fill="#0284c7" stroke="#F8FAFC" strokeWidth="2" />
                <rect x={pt.x - 68} y={pt.y + 13} width="136" height="22" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="1" />
                <text x={pt.x} y={pt.y + 28} textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700" fontFamily={FONT_HEADING}>
                  {pt.name}
                </text>
              </g>
            );
          })}
        </svg>

        <div
          style={{
            zIndex: 2,
            padding: '10px 14px',
            borderRadius: 12,
            backgroundColor: '#fef08a',
            color: '#0F172A',
            fontFamily: FONT_HEADING,
            fontSize: 17,
            fontWeight: 800,
            textAlign: 'center',
          }}
        >
          Thiếu trạm nhanh · Minh bạch · Không vẽ bệnh
        </div>
      </div>

      {/* Right: 3 Counter Cards + Pain-point Summary */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, justifyContent: 'space-between' }}>
        {items.map((item, idx) => {
          const s = spring({ frame: frame - (6 + idx * 8), fps, config: { damping: 16, stiffness: 86 } });
          const countProg = interpolate(frame, [8 + idx * 8, 42 + idx * 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const col = item.color ?? style.accent;
          return (
            <div
              key={item.label}
              style={{
                flex: 1,
                borderRadius: 22,
                padding: '22px 28px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 20,
                opacity: s,
                transform: `translateX(${(1 - s) * 36}px)`,
                position: 'relative',
                overflow: 'hidden',
                ...getSurfaceEffectStyle(style, frame, { isFocused: idx === 2 }),
                borderLeft: `8px solid ${col}`,
              }}
            >
              <SurfaceEffectOverlay style={style} frame={frame} seedOffset={idx + 2} />
              <div style={{ zIndex: 2 }}>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 14,
                    fontWeight: 800,
                    color: `${style.ink}99`,
                    marginBottom: 6,
                    letterSpacing: 1.4,
                  }}
                >
                  CHỈ SỐ THỊ TRƯỜNG 0{idx + 1}
                </div>
                <div
                  style={{
                    fontFamily: FONT_HEADING,
                    fontSize: m.isVertical ? 24 : 26,
                    fontWeight: 700,
                    color: style.ink,
                  }}
                >
                  {item.label}
                </div>
              </div>
              <div
                style={{
                  zIndex: 2,
                  fontFamily: FONT_HEADING,
                  fontSize: m.isVertical ? 44 : 54,
                  fontWeight: 900,
                  color: col,
                  whiteSpace: 'nowrap',
                }}
              >
                {formatCounterDisplay(item.value, countProg)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── 2. Waterfall Unit Economics + 2-Tier Funnel ─────────────────────────────
const WaterfallView: React.FC<SubViewProps> = ({ vd, style, frame, fps, durationInFrames, m }) => {
  const steps = vd.steps ?? [];
  const tiers = vd.funnel_tiers ?? [
    {
      tag: 'TẦNG 1 · KÉO LƯU LƯỢNG',
      title: 'Rửa bán tự động 100k',
      desc: 'Không chạm + lau khô 15–20 phút',
      color: '#0284c7',
    },
    {
      tag: 'TẦNG 2 · BÁN THÊM LÃI CAO',
      title: 'Quét OBD-II & Kiểm lốp Free',
      desc: 'Tư vấn thay nhớt, lọc gió, gạt mưa (550k/đơn)',
      color: '#15803d',
    },
  ];
  const focused = activeFocusIndex(frame, durationInFrames, Math.max(1, steps.length), 24);

  // Compute waterfall baseline offsets: step 0 (0..100), step 1 (100..210), step 2 (210->126), step 3 (0..126)
  let running = 0;
  const computed = steps.map((st, idx) => {
    const isTotal = Boolean(st.highlight) || idx === steps.length - 1;
    let bottomVal = 0;
    let topVal = st.value;
    if (isTotal) {
      bottomVal = 0;
      topVal = st.value;
    } else if (st.value >= 0) {
      bottomVal = running;
      topVal = running + st.value;
      running = topVal;
    } else {
      topVal = running;
      bottomVal = running + st.value;
      running = bottomVal;
    }
    return { ...st, isTotal, bottomVal, topVal };
  });
  const maxAxis = 240;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: m.isVertical ? '1fr' : '0.95fr 1.35fr',
        gap: 24,
        alignItems: 'stretch',
      }}
    >
      {/* Left: 2-Tier Funnel Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, justifyContent: 'space-between' }}>
        {tiers.map((tier, idx) => {
          const s = spring({ frame: frame - (4 + idx * 10), fps, config: { damping: 16, stiffness: 88 } });
          const col = tier.color ?? style.accent;
          return (
            <div
              key={tier.tag}
              style={{
                flex: 1,
                borderRadius: 22,
                padding: 26,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 10,
                opacity: s,
                transform: `translateY(${(1 - s) * 24}px)`,
                position: 'relative',
                overflow: 'hidden',
                ...getSurfaceEffectStyle(style, frame, { isFocused: idx === 1 }),
                borderTop: `6px solid ${col}`,
              }}
            >
              <SurfaceEffectOverlay style={style} frame={frame} seedOffset={idx} />
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, color: col, zIndex: 2 }}>
                {tier.tag}
              </div>
              <div style={{ fontFamily: FONT_HEADING, fontSize: 30, fontWeight: 800, color: style.ink, zIndex: 2 }}>
                {tier.title}
              </div>
              <div style={{ fontFamily: FONT_HEADING, fontSize: 20, color: `${style.ink}CC`, lineHeight: 1.35, zIndex: 2 }}>
                {tier.desc}
              </div>
            </div>
          );
        })}

        <div
          style={{
            padding: '14px 20px',
            borderRadius: 16,
            backgroundColor: '#fef08a22',
            border: '1.5px solid #fef08a88',
            fontFamily: FONT_HEADING,
            fontSize: 18,
            fontWeight: 700,
            color: '#fef08a',
            textAlign: 'center',
          }}
        >
          Tránh bẫy vốn: Không mua máy tự động 100% (&gt; 1 tỷ)
        </div>
      </div>

      {/* Right: Waterfall Chart */}
      <div
        style={{
          borderRadius: 24,
          padding: '26px 28px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
          ...getSurfaceEffectStyle(style, frame),
        }}
      >
        <SurfaceEffectOverlay style={style} frame={frame} seedOffset={4} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 2, marginBottom: 12 }}>
          <span style={{ fontFamily: FONT_HEADING, fontSize: 24, fontWeight: 800, color: style.ink }}>
            BIỂU ĐỒ THÁC UNIT ECONOMICS
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: '#38bdf8' }}>
            {vd.unit ?? 'Nghìn VNĐ / 1 xe'}
          </span>
        </div>

        {/* Bars Stage */}
        <div
          style={{
            height: m.isVertical ? 320 : 390,
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.max(1, computed.length)}, 1fr)`,
            gap: 20,
            alignItems: 'end',
            padding: '20px 10px 8px',
            borderBottom: `2px solid ${style.ink}33`,
            zIndex: 2,
          }}
        >
          {computed.map((st, idx) => {
            const p = spring({ frame: frame - (10 + idx * 10), fps, config: { damping: 16, stiffness: 76 } });
            const barColor = st.highlight ? '#15803d' : st.color ?? '#0284c7';
            const heightPct = ((st.topVal - st.bottomVal) / maxAxis) * 100 * p;
            const bottomPct = (st.bottomVal / maxAxis) * 100;
            const isActive = idx === focused;
            return (
              <div
                key={st.label}
                style={{
                  height: '100%',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                }}
              >
                {/* Floating value badge */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: `calc(${bottomPct + heightPct}% + 10px)`,
                    fontFamily: FONT_MONO,
                    fontSize: 22,
                    fontWeight: 900,
                    color: st.highlight ? '#fef08a' : barColor === '#dc2626' ? '#fca5a5' : style.ink,
                    whiteSpace: 'nowrap',
                    opacity: p,
                  }}
                >
                  {st.value > 0 && !st.isTotal ? `+${st.value}k` : `${st.value}k`}
                </div>

                {/* Waterfall Bar */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: `${bottomPct}%`,
                    height: `${Math.max(2, heightPct)}%`,
                    width: '74%',
                    borderRadius: 12,
                    background: st.highlight
                      ? 'linear-gradient(180deg, #22c55e 0%, #15803d 100%)'
                      : barColor,
                    border: st.highlight || isActive ? '2.5px solid #fef08a' : '1px solid rgba(255,255,255,0.2)',
                    boxShadow: st.highlight ? '0 0 28px rgba(34, 197, 94, 0.45)' : '0 8px 18px rgba(0,0,0,0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {st.note && (
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 15,
                        fontWeight: 900,
                        backgroundColor: '#fef08a',
                        color: '#0F172A',
                        padding: '4px 10px',
                        borderRadius: 999,
                      }}
                    >
                      {st.note}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Labels */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.max(1, computed.length)}, 1fr)`,
            gap: 20,
            paddingTop: 12,
            zIndex: 2,
          }}
        >
          {computed.map((st) => (
            <div
              key={st.label}
              style={{
                fontFamily: FONT_HEADING,
                fontSize: 17,
                fontWeight: st.highlight ? 800 : 600,
                color: st.highlight ? '#fef08a' : `${style.ink}DD`,
                textAlign: 'center',
                lineHeight: 1.25,
              }}
            >
              {st.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── 3. Grouped Bar Chart vs Fixed Cost Line ─────────────────────────────────
const GroupedBarView: React.FC<SubViewProps> = ({ vd, style, frame, fps, m }) => {
  const bars = vd.bars ?? [];
  const fixedCost = vd.fixed_cost_line ?? 86;
  const maxVal = 150;
  const fixedLinePct = (fixedCost / maxVal) * 100;
  const lineDraw = interpolate(frame, [10, 32], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        style={{
          borderRadius: 24,
          padding: '26px 32px',
          position: 'relative',
          overflow: 'hidden',
          ...getSurfaceEffectStyle(style, frame),
        }}
      >
        <SurfaceEffectOverlay style={style} frame={frame} seedOffset={6} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, zIndex: 2 }}>
          <span style={{ fontFamily: FONT_HEADING, fontSize: 22, fontWeight: 800, color: style.ink }}>
            LÃI GỘP THEO TỶ LỆ BÁN THÊM (MỐC 30 XE/NGÀY)
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, color: '#fef08a' }}>
            {vd.unit ?? 'Triệu VNĐ / tháng'}
          </span>
        </div>

        {/* Chart area */}
        <div
          style={{
            position: 'relative',
            height: m.isVertical ? 380 : 410,
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.max(1, bars.length)}, 1fr)`,
            gap: 28,
            alignItems: 'end',
            padding: '24px 16px 0',
            borderBottom: `2px solid ${style.ink}33`,
            zIndex: 2,
          }}
        >
          {/* Fixed cost threshold horizontal dashed line */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: `${lineDraw * 100}%`,
              bottom: `${fixedLinePct}%`,
              borderTop: '3px dashed #fef08a',
              zIndex: 4,
              pointerEvents: 'none',
            }}
          >
            <span
              style={{
                position: 'absolute',
                left: 14,
                top: -38,
                backgroundColor: '#fef08a',
                color: '#0F172A',
                fontFamily: FONT_MONO,
                fontSize: 15,
                fontWeight: 900,
                padding: '4px 12px',
                borderRadius: 8,
                whiteSpace: 'nowrap',
              }}
            >
              CHI PHÍ CỐ ĐỊNH: {fixedCost} TR/THÁNG
            </span>
          </div>

          {bars.map((b, idx) => {
            const p = spring({ frame: frame - (8 + idx * 9), fps, config: { damping: 16, stiffness: 74 } });
            const hPct = (b.gross_profit / maxVal) * 100 * p;
            const col = b.color ?? '#0284c7';
            const netPos = b.net_profit >= 0;
            return (
              <div
                key={b.label}
                style={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  position: 'relative',
                }}
              >
                {/* Net profit pill above bar */}
                <div
                  style={{
                    marginBottom: 10,
                    padding: '6px 14px',
                    borderRadius: 999,
                    backgroundColor: netPos ? (b.highlight ? '#fef08a' : '#15803d') : '#dc2626',
                    color: netPos && b.highlight ? '#0F172A' : '#F8FAFC',
                    fontFamily: FONT_MONO,
                    fontSize: 17,
                    fontWeight: 900,
                    opacity: p,
                    whiteSpace: 'nowrap',
                    boxShadow: b.highlight ? '0 0 22px rgba(254, 240, 138, 0.5)' : undefined,
                  }}
                >
                  Lãi ròng: {b.net_profit > 0 ? `+${b.net_profit.toFixed(1).replace('.', ',')}` : b.net_profit.toFixed(1).replace('.', ',')} tr
                </div>

                {/* Gross profit column */}
                <div
                  style={{
                    width: '72%',
                    height: `${Math.max(4, hPct)}%`,
                    borderRadius: '14px 14px 4px 4px',
                    backgroundColor: col,
                    border: b.highlight ? '3px solid #fef08a' : '1.5px solid rgba(255,255,255,0.2)',
                    boxShadow: b.highlight ? '0 0 32px rgba(21, 128, 61, 0.65)' : '0 10px 22px rgba(0,0,0,0.35)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    paddingTop: 14,
                  }}
                >
                  <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: '#F8FAFC' }}>
                    {b.gross_profit.toFixed(1).replace('.', ',')} tr
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Column x-labels */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.max(1, bars.length)}, 1fr)`,
            gap: 28,
            paddingTop: 14,
            zIndex: 2,
          }}
        >
          {bars.map((b) => (
            <div
              key={b.label}
              style={{
                textAlign: 'center',
                fontFamily: FONT_HEADING,
                fontSize: 20,
                fontWeight: b.highlight ? 900 : 700,
                color: b.highlight ? '#fef08a' : style.ink,
              }}
            >
              {b.label}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom highlight bar */}
      <div
        style={{
          padding: '14px 24px',
          borderRadius: 16,
          backgroundColor: '#fef08a',
          color: '#0F172A',
          fontFamily: FONT_HEADING,
          fontSize: 22,
          fontWeight: 900,
          textAlign: 'center',
          letterSpacing: 0.4,
        }}
      >
        ĐIỂM HÒA VỐN TỤT TỪ 35 XE → 23 XE/NGÀY NHỜ BÁN THÊM BẢO DƯỠNG
      </div>
    </div>
  );
};

// ── 4. Donut CAPEX 550M Chart ───────────────────────────────────────────────
const DonutCapexView: React.FC<SubViewProps> = ({ vd, style, frame, fps, m }) => {
  const slices = vd.slices ?? [];
  const total = vd.total_million_vnd ?? 550;
  const net = vd.net_capex_million_vnd ?? 460;
  const radius = 148;
  const circumference = 2 * Math.PI * radius;
  const sweepProg = interpolate(frame, [4, 48], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  let accPct = 0;
  const segments = slices.map((sl) => {
    const startPct = accPct;
    accPct += sl.pct;
    return { ...sl, startPct };
  });

  const callouts = vd.callouts ?? [
    { label: 'Không cắt giảm: Hố ga tách dầu & Điện 3 pha (90 tr)', is_trap: false },
    { label: 'Khống chế mặt bằng: 30 tr/tháng (< 16% doanh thu mục tiêu)', is_trap: false },
    { label: 'Tránh bẫy: Máy tự động 100% (800 tr – 1,5 tỷ)', is_trap: true },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: m.isVertical ? '1fr' : '0.95fr 1.35fr',
        gap: 26,
        alignItems: 'stretch',
      }}
    >
      {/* Left: Animated SVG Donut */}
      <div
        style={{
          borderRadius: 24,
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          ...getSurfaceEffectStyle(style, frame, { isFocused: true }),
        }}
      >
        <SurfaceEffectOverlay style={style} frame={frame} seedOffset={7} />
        <div style={{ position: 'relative', width: 370, height: 370, zIndex: 2 }}>
          <svg viewBox="0 0 380 380" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
            <circle cx="190" cy="190" r={radius} fill="none" stroke="#1e293b" strokeWidth="44" />
            {segments.map((seg) => {
              const segLen = (seg.pct / 100) * circumference * sweepProg;
              const offset = -(seg.startPct / 100) * circumference * sweepProg;
              return (
                <circle
                  key={seg.label}
                  cx="190"
                  cy="190"
                  r={radius}
                  fill="none"
                  stroke={seg.color ?? '#0284c7'}
                  strokeWidth="44"
                  strokeDasharray={`${Math.max(0, segLen - 3)} ${circumference}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                />
              );
            })}
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
            }}
          >
            <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, color: '#94a3b8' }}>
              TỔNG VỐN CAPEX
            </span>
            <span style={{ fontFamily: FONT_HEADING, fontSize: 54, fontWeight: 900, color: style.ink, lineHeight: 1.05 }}>
              {total} TR
            </span>
            <span
              style={{
                marginTop: 6,
                padding: '4px 12px',
                borderRadius: 999,
                backgroundColor: '#15803d',
                color: '#F8FAFC',
                fontFamily: FONT_MONO,
                fontSize: 14,
                fontWeight: 800,
              }}
            >
              Vốn ròng: {net} TR
            </span>
          </div>
        </div>
      </div>

      {/* Right: 5 Slices Legend + Cost Discipline Callouts */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'space-between' }}>
        <div
          style={{
            borderRadius: 22,
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            position: 'relative',
            overflow: 'hidden',
            ...getSurfaceEffectStyle(style, frame),
          }}
        >
          <SurfaceEffectOverlay style={style} frame={frame} seedOffset={8} />
          {slices.map((sl, idx) => {
            const p = spring({ frame: frame - (8 + idx * 6), fps, config: { damping: 16, stiffness: 88 } });
            const col = sl.color ?? '#0284c7';
            return (
              <div
                key={sl.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  opacity: p,
                  transform: `translateX(${(1 - p) * 24}px)`,
                  zIndex: 2,
                }}
              >
                <div style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: col, flexShrink: 0 }} />
                <div style={{ flex: 1, fontFamily: FONT_HEADING, fontSize: 20, fontWeight: 700, color: style.ink }}>
                  {sl.label}
                </div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 900, color: col === '#fef08a' ? '#fef08a' : style.ink }}>
                  {sl.value} tr ({sl.pct}%)
                </div>
              </div>
            );
          })}
        </div>

        {/* Discipline callouts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {callouts.map((c, idx) => {
            const p = spring({ frame: frame - (24 + idx * 6), fps, config: { damping: 16, stiffness: 90 } });
            return (
              <div
                key={c.label}
                style={{
                  opacity: p,
                  padding: '12px 18px',
                  borderRadius: 14,
                  backgroundColor: c.is_trap ? '#dc262624' : '#0284c720',
                  border: `1.5px solid ${c.is_trap ? '#dc2626' : '#38bdf866'}`,
                  fontFamily: FONT_HEADING,
                  fontSize: 18,
                  fontWeight: 700,
                  color: c.is_trap ? '#fca5a5' : style.ink,
                  textDecoration: c.is_trap ? 'line-through' : 'none',
                }}
              >
                {c.is_trap ? '✕ ' : '✓ '}
                {c.label}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ── 5. Scenario Table & 24-Month Cumulative Cashflow Payback Line ───────────
const ScenarioPaybackView: React.FC<SubViewProps> = ({ vd, style, frame, fps, m }) => {
  const scenarios = vd.scenarios ?? [];
  const cap = vd.investor_capital_m ?? 330;
  const drawProg = interpolate(frame, [8, 54], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Plot coords in SVG (0..24 months -> x: 50..560, y from -400..+750 -> y: 290..35)
  const mapX = (month: number) => 52 + (month / 24) * 508;
  const mapY = (val: number) => 195 - (val / 720) * 155; // 0M at y=195
  const zeroY = mapY(0);

  // Thuận lợi: 40 cars -> payback 7.2m, month 24 = +657M
  const pFav = `M ${mapX(0)} ${mapY(-cap)} L ${mapX(7.2)} ${zeroY} L ${mapX(24)} ${mapY(657)}`;
  // Cơ sở: 30 cars -> payback 17.2m, month 24 = +112M
  const pBase = `M ${mapX(0)} ${mapY(-cap)} L ${mapX(17.2)} ${zeroY} L ${mapX(24)} ${mapY(112)}`;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: m.isVertical ? '1fr' : '1.08fr 1.22fr',
        gap: 24,
        alignItems: 'stretch',
      }}
    >
      {/* Left: 24M Cumulative Cashflow Curve */}
      <div
        style={{
          borderRadius: 24,
          padding: '22px 24px',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          ...getSurfaceEffectStyle(style, frame, { isFocused: true }),
        }}
      >
        <SurfaceEffectOverlay style={style} frame={frame} seedOffset={9} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 }}>
          <span style={{ fontFamily: FONT_HEADING, fontSize: 21, fontWeight: 800, color: style.ink }}>
            DÒNG TIỀN LŨY KẾ 24 THÁNG (NĐT GÓP {cap} TR)
          </span>
        </div>

        <svg viewBox="0 0 600 320" style={{ width: '100%', height: m.isVertical ? 260 : 350, zIndex: 2 }}>
          {/* Red zone below 0, Green zone above 0 */}
          <rect x="52" y="24" width="508" height={zeroY - 24} fill="#15803d" fillOpacity="0.12" />
          <rect x="52" y={zeroY} width="508" height={285 - zeroY} fill="#dc2626" fillOpacity="0.14" />

          {/* Zero axis */}
          <line x1="52" y1={zeroY} x2="560" y2={zeroY} stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 6" />
          <text x="12" y={zeroY + 4} fill="#cbd5e1" fontSize="12" fontWeight="700" fontFamily={FONT_MONO}>0 TR</text>
          <text x="8" y={mapY(-cap) + 4} fill="#fca5a5" fontSize="12" fontWeight="700" fontFamily={FONT_MONO}>-{cap}</text>
          <text x="8" y={mapY(657) + 4} fill="#86efac" fontSize="12" fontWeight="700" fontFamily={FONT_MONO}>+657</text>

          {/* Animated Clip for left-to-right curve draw */}
          <defs>
            <clipPath id="cashflowReveal">
              <rect x="0" y="0" width={52 + 520 * drawProg} height="320" />
            </clipPath>
          </defs>

          <g clipPath="url(#cashflowReveal)">
            <path d={pBase} fill="none" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
            <path d={pFav} fill="none" stroke="#22c55e" strokeWidth="5.5" strokeLinecap="round" />
          </g>

          {/* Breakeven highlights */}
          {drawProg > 0.3 && (
            <g>
              <circle cx={mapX(7.2)} cy={zeroY} r="8" fill="#fef08a" stroke="#0F172A" strokeWidth="2.5" />
              <rect x={mapX(7.2) - 52} y={zeroY - 40} width="114" height="28" rx="8" fill="#fef08a" />
              <text x={mapX(7.2) + 5} y={zeroY - 21} textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="900" fontFamily={FONT_MONO}>
                7,2 THÁNG
              </text>
            </g>
          )}
          {drawProg > 0.7 && (
            <g>
              <circle cx={mapX(17.2)} cy={zeroY} r="8" fill="#fef08a" stroke="#0F172A" strokeWidth="2.5" />
              <rect x={mapX(17.2) - 56} y={zeroY + 14} width="118" height="28" rx="8" fill="#fef08a" />
              <text x={mapX(17.2) + 3} y={zeroY + 33} textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="900" fontFamily={FONT_MONO}>
                17,2 THÁNG
              </text>
            </g>
          )}

          {/* Month labels */}
          {[0, 6, 12, 18, 24].map((mo) => (
            <text key={mo} x={mapX(mo)} y="308" textAnchor="middle" fill="#94a3b8" fontSize="12" fontFamily={FONT_MONO}>
              T{mo}
            </text>
          ))}
        </svg>

        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', zIndex: 2, fontFamily: FONT_MONO, fontSize: 15 }}>
          <span style={{ color: '#22c55e', fontWeight: 800 }}>● Thuận lợi (40 xe): +657 tr (ROI 199%)</span>
          <span style={{ color: '#38bdf8', fontWeight: 800 }}>● Cơ sở (30 xe): +112 tr</span>
        </div>
      </div>

      {/* Right: 4-Scenario Table + Investor Terms */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'space-between' }}>
        <div
          style={{
            padding: '14px 20px',
            borderRadius: 16,
            backgroundColor: '#15803d',
            color: '#F8FAFC',
            fontFamily: FONT_HEADING,
            fontSize: 20,
            fontWeight: 800,
            textAlign: 'center',
          }}
        >
          GÓP {vd.equity_share_pct ?? 60}% ({cap} TR) · ƯU TIÊN {vd.priority_share_pct ?? 70}% LỢI NHUẬN ĐẾN HOÀN VỐN
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
          {scenarios.map((row, idx) => {
            const p = spring({ frame: frame - (8 + idx * 8), fps, config: { damping: 16, stiffness: 90 } });
            const col = row.color ?? '#0284c7';
            const isTop = row.tier === 'Thuận lợi';
            return (
              <div
                key={row.tier}
                style={{
                  flex: 1,
                  borderRadius: 18,
                  padding: '16px 22px',
                  display: 'grid',
                  gridTemplateColumns: '1.15fr 0.9fr 1fr 0.95fr',
                  alignItems: 'center',
                  gap: 12,
                  opacity: p,
                  transform: `translateX(${(1 - p) * 28}px)`,
                  position: 'relative',
                  overflow: 'hidden',
                  ...getSurfaceEffectStyle(style, frame, { isFocused: isTop }),
                  borderLeft: `7px solid ${col}`,
                }}
              >
                <SurfaceEffectOverlay style={style} frame={frame} seedOffset={idx + 10} />
                <div style={{ zIndex: 2 }}>
                  <div style={{ fontFamily: FONT_HEADING, fontSize: 21, fontWeight: 800, color: col === '#fef08a' ? '#fef08a' : style.ink }}>
                    {row.tier}
                  </div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: `${style.ink}AA` }}>
                    {row.cars_per_day} xe/ngày
                  </div>
                </div>
                <div style={{ zIndex: 2, fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800, color: row.net_m < 0 ? '#fca5a5' : '#86efac' }}>
                  {row.net_m > 0 ? `+${row.net_m.toFixed(1).replace('.', ',')}` : row.net_m.toFixed(1).replace('.', ',')} tr/th
                </div>
                <div style={{ zIndex: 2, fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: style.ink }}>
                  {row.payback_m ? `Hoàn: ${row.payback_m.toString().replace('.', ',')} th` : '—'}
                </div>
                <div
                  style={{
                    zIndex: 2,
                    justifySelf: 'end',
                    padding: '6px 12px',
                    borderRadius: 999,
                    backgroundColor: col,
                    color: contrastTextFor(col),
                    fontFamily: FONT_MONO,
                    fontSize: 16,
                    fontWeight: 900,
                  }}
                >
                  ROI {row.roi_24m}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ── 6. Risk Shield 4-Guard Grid ─────────────────────────────────────────────
const RiskShieldView: React.FC<SubViewProps> = ({ vd, style, frame, fps, m }) => {
  const controls = vd.controls ?? [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: m.isVertical ? '1fr' : '1fr 1fr',
          gap: 20,
        }}
      >
        {controls.map((c, idx) => {
          const delay = 6 + idx * 11;
          const s = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 86 } });
          const locked = frame >= delay + 22;
          return (
            <div
              key={c.risk}
              style={{
                borderRadius: 22,
                padding: '24px 26px',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                opacity: s,
                transform: `translateY(${(1 - s) * 26}px)`,
                position: 'relative',
                overflow: 'hidden',
                ...getSurfaceEffectStyle(style, frame, { isFocused: locked }),
                borderTop: `6px solid ${locked ? '#15803d' : '#dc2626'}`,
              }}
            >
              <SurfaceEffectOverlay style={style} frame={frame} seedOffset={idx + 15} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 900, color: '#fca5a5' }}>
                  RỦI RO 0{idx + 1} · {c.severity.toUpperCase()}
                </span>
                <span
                  style={{
                    padding: '5px 12px',
                    borderRadius: 999,
                    backgroundColor: locked ? '#15803d' : '#dc2626',
                    color: '#F8FAFC',
                    fontFamily: FONT_MONO,
                    fontSize: 14,
                    fontWeight: 800,
                  }}
                >
                  {locked ? '✓ ĐÃ KHÓA CHẶT' : '⚠ CẦN KIỂM SOÁT'}
                </span>
              </div>
              <div style={{ fontFamily: FONT_HEADING, fontSize: 27, fontWeight: 800, color: style.ink, zIndex: 2 }}>
                {c.risk}
              </div>
              <div
                style={{
                  fontFamily: FONT_HEADING,
                  fontSize: 20,
                  fontWeight: 600,
                  color: '#86efac',
                  lineHeight: 1.35,
                  zIndex: 2,
                }}
              >
                → {c.mitigation}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom mandatory safeguard */}
      <div
        style={{
          padding: '16px 26px',
          borderRadius: 16,
          backgroundColor: '#fef08a',
          color: '#0F172A',
          fontFamily: FONT_HEADING,
          fontSize: 21,
          fontWeight: 900,
          textAlign: 'center',
        }}
      >
        {vd.cut_loss_rule ??
          'ĐIỀU KHOẢN AN TOÀN VỐN: Nếu sau tháng 6 < 18 xe/ngày → Tự động kích hoạt họp tái cấu trúc / cắt lỗ + Báo cáo P&L hằng ngày'}
      </div>
    </div>
  );
};

// ── 7. Roadmap 90D-24M & CTA End-Card ───────────────────────────────────────
const RoadmapCtaView: React.FC<SubViewProps> = ({ vd, style, frame, fps, m }) => {
  const milestones = vd.milestones ?? [];
  const lineFill = interpolate(frame, [8, 44], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ctaPulse = breathe(frame, 0.98, 1.03, 0.08);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      {/* Horizontal / Vertical Timeline */}
      <div style={{ position: 'relative' }}>
        {!m.isVertical && (
          <div
            style={{
              position: 'absolute',
              top: 34,
              left: '8%',
              right: '8%',
              height: 6,
              borderRadius: 3,
              backgroundColor: `${style.ink}22`,
              zIndex: 0,
            }}
          >
            <div
              style={{
                width: `${lineFill}%`,
                height: '100%',
                borderRadius: 3,
                background: 'linear-gradient(90deg, #0284c7, #15803d, #fef08a)',
              }}
            />
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: m.isVertical ? '1fr' : `repeat(${Math.max(1, milestones.length)}, 1fr)`,
            gap: 22,
            position: 'relative',
            zIndex: 2,
          }}
        >
          {milestones.map((ms, idx) => {
            const p = spring({ frame: frame - (6 + idx * 10), fps, config: { damping: 16, stiffness: 88 } });
            const col = idx === 0 ? '#0284c7' : idx === 1 ? '#15803d' : '#fef08a';
            return (
              <div
                key={ms.phase}
                style={{
                  borderRadius: 22,
                  padding: '24px 26px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 26}px)`,
                  position: 'relative',
                  overflow: 'hidden',
                  ...getSurfaceEffectStyle(style, frame, { isFocused: idx === 0 }),
                }}
              >
                <SurfaceEffectOverlay style={style} frame={frame} seedOffset={idx + 20} />
                <div
                  style={{
                    display: 'inline-flex',
                    alignSelf: 'flex-start',
                    padding: '6px 14px',
                    borderRadius: 999,
                    backgroundColor: col,
                    color: contrastTextFor(col),
                    fontFamily: FONT_MONO,
                    fontSize: 16,
                    fontWeight: 900,
                    zIndex: 2,
                  }}
                >
                  MỐC 0{idx + 1} · {ms.phase.toUpperCase()}
                </div>
                <div style={{ fontFamily: FONT_HEADING, fontSize: 23, fontWeight: 800, color: style.ink, lineHeight: 1.35, zIndex: 2 }}>
                  {ms.goal}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA End-Card */}
      <div
        style={{
          borderRadius: 26,
          padding: m.isVertical ? 28 : '30px 38px',
          background: 'linear-gradient(135deg, #15803d 0%, #0f172a 75%)',
          border: '2.5px solid #fef08a',
          boxShadow: '0 0 42px rgba(21, 128, 61, 0.45)',
          display: 'flex',
          flexDirection: m.isVertical ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
          transform: `scale(${ctaPulse})`,
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 800, color: '#fef08a', marginBottom: 8 }}>
            BƯỚC TIẾP THEO · TUẦN NÀY
          </div>
          <div style={{ fontFamily: FONT_HEADING, fontSize: m.isVertical ? 30 : 34, fontWeight: 900, color: '#F8FAFC', lineHeight: 1.2 }}>
            {vd.cta_title ?? 'Khảo sát thực địa 3 mặt bằng ứng viên tại Bình Phú, Quận 6'}
          </div>
          <div style={{ fontFamily: FONT_HEADING, fontSize: 20, color: '#cbd5e1', marginTop: 8 }}>
            {vd.cta_subtext ?? 'Nhận bộ Hồ sơ Tài chính 24 tháng & Lịch đi thực địa trực tiếp'}
          </div>
        </div>

        <div
          style={{
            padding: '18px 26px',
            borderRadius: 18,
            backgroundColor: '#fef08a',
            color: '#0F172A',
            fontFamily: FONT_HEADING,
            fontSize: 22,
            fontWeight: 900,
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          TRẠM BÌNH PHÚ • Q.6
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 800, marginTop: 4 }}>
            VỐN 550 TR · ROI 199%
          </div>
        </div>
      </div>
    </div>
  );
};
