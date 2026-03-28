import React from 'react';
import { getTheme } from '../theme';
import { MetricsOutput } from '../types';
import { fmtCurrency, fmtPct, fmtMultiple } from '../utils/format';

interface Props {
  darkMode: boolean;
  metrics: MetricsOutput | null;
  dcf: any;
  multiples: any;
  ip: any;
}

export default function SummaryPanel({ darkMode, metrics, dcf, multiples, ip }: Props) {
  const t = getTheme(darkMode);

  const cardStyle: React.CSSProperties = {
    backgroundColor: t.card, border: `1px solid ${t.border}`,
    borderRadius: 10, padding: 20, marginBottom: 16,
  };

  const methods: { name: string; low: number | null; mid: number | null; high: number | null }[] = [];

  if (dcf) {
    const gordonEV = dcf.ev_gordon?.enterprise_value;
    const exitEV = dcf.ev_exit_multiple?.enterprise_value;
    if (gordonEV != null && exitEV != null) {
      methods.push({
        name: 'DCF (Gordon Growth)',
        low: Math.min(gordonEV, exitEV),
        mid: gordonEV,
        high: Math.max(gordonEV, exitEV),
      });
      methods.push({
        name: 'DCF (Exit Multiple)',
        low: Math.min(gordonEV, exitEV),
        mid: exitEV,
        high: Math.max(gordonEV, exitEV),
      });
    }
  }

  if (multiples && !multiples.error) {
    methods.push({
      name: 'Revenue Multiples',
      low: multiples.ev_low,
      mid: multiples.ev_mid,
      high: multiples.ev_high,
    });
  }

  if (ip && ip.recommended_range) {
    methods.push({
      name: 'IP / Cost-to-Recreate',
      low: ip.recommended_range.low,
      mid: (ip.recommended_range.low + ip.recommended_range.high) / 2,
      high: ip.recommended_range.high,
    });
  }

  const allMids = methods.map(m => m.mid).filter((v): v is number => v != null);
  const allLows = methods.map(m => m.low).filter((v): v is number => v != null);
  const allHighs = methods.map(m => m.high).filter((v): v is number => v != null);

  const overallLow = allLows.length > 0 ? Math.min(...allLows) : null;
  const overallMid = allMids.length > 0 ? allMids.reduce((a, b) => a + b, 0) / allMids.length : null;
  const overallHigh = allHighs.length > 0 ? Math.max(...allHighs) : null;

  const hasData = methods.length > 0;

  return (
    <div>
      {/* Key Metrics Header */}
      {metrics && (
        <div style={cardStyle}>
          <h3 style={{ color: t.text, fontSize: 15, marginBottom: 12 }}>Key Metrics</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, textAlign: 'center' }}>
            <div><div style={{ fontSize: 11, color: t.textMuted }}>ARR</div><div style={{ fontSize: 16, fontWeight: 700, color: t.text }}>{fmtCurrency(metrics.arr)}</div></div>
            <div><div style={{ fontSize: 11, color: t.textMuted }}>Growth</div><div style={{ fontSize: 16, fontWeight: 700, color: t.text }}>{fmtPct(metrics.growth_rate)}</div></div>
            <div><div style={{ fontSize: 11, color: t.textMuted }}>Gross Margin</div><div style={{ fontSize: 16, fontWeight: 700, color: t.text }}>{fmtPct(metrics.gross_margin)}</div></div>
            <div><div style={{ fontSize: 11, color: t.textMuted }}>NRR</div><div style={{ fontSize: 16, fontWeight: 700, color: t.text }}>{fmtMultiple(metrics.nrr)}</div></div>
            <div><div style={{ fontSize: 11, color: t.textMuted }}>Rule of 40</div><div style={{ fontSize: 16, fontWeight: 700, color: metrics.rule_of_40 >= 40 ? t.success : t.warning }}>{metrics.rule_of_40}</div></div>
            <div><div style={{ fontSize: 11, color: t.textMuted }}>LTV/CAC</div><div style={{ fontSize: 16, fontWeight: 700, color: t.text }}>{metrics.ltv_cac_ratio != null ? fmtMultiple(metrics.ltv_cac_ratio) : '-'}</div></div>
          </div>
        </div>
      )}

      {/* Overall Valuation Range */}
      {hasData ? (
        <div style={cardStyle}>
          <h3 style={{ color: t.text, fontSize: 15, marginBottom: 20 }}>Valuation Range</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginBottom: 24 }}>
            <div style={{ padding: 20, backgroundColor: t.dangerSubtle, borderRadius: 10, textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: t.textMuted }}>Low</div>
              <div style={{ fontSize: 32, fontWeight: 700, color: t.danger }}>{fmtCurrency(overallLow)}</div>
            </div>
            <div style={{ padding: 20, backgroundColor: t.successSubtle, borderRadius: 10, textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: t.textMuted }}>Mid (Avg of Methods)</div>
              <div style={{ fontSize: 32, fontWeight: 700, color: t.success }}>{fmtCurrency(overallMid)}</div>
            </div>
            <div style={{ padding: 20, backgroundColor: t.primarySubtle, borderRadius: 10, textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: t.textMuted }}>High</div>
              <div style={{ fontSize: 32, fontWeight: 700, color: t.primary }}>{fmtCurrency(overallHigh)}</div>
            </div>
          </div>

          {/* Per-Method Breakdown */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ backgroundColor: t.tableHeader }}>
                {['Method', 'Low', 'Mid', 'High'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', color: t.textSecondary, textAlign: h === 'Method' ? 'left' : 'right', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {methods.map((m, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${t.border}` }}>
                  <td style={{ padding: '8px 12px', color: t.text }}>{m.name}</td>
                  <td style={{ padding: '8px 12px', color: t.text, textAlign: 'right' }}>{fmtCurrency(m.low)}</td>
                  <td style={{ padding: '8px 12px', color: t.text, textAlign: 'right', fontWeight: 600 }}>{fmtCurrency(m.mid)}</td>
                  <td style={{ padding: '8px 12px', color: t.text, textAlign: 'right' }}>{fmtCurrency(m.high)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={cardStyle}>
          <p style={{ color: t.textMuted, fontSize: 14, textAlign: 'center', padding: 40 }}>
            Run at least one valuation method to see the summary.
          </p>
        </div>
      )}
    </div>
  );
}
