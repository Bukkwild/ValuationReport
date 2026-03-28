import React from 'react';
import { getTheme } from '../theme';
import { Comparable } from '../types';
import { fmtCurrency, fmtPct, fmtMultiple } from '../utils/format';

interface Props {
  darkMode: boolean;
  comparables: Comparable[];
  output: any;
  metricsReady: boolean;
  onComparablesChange: (c: Comparable[]) => void;
  onCalculate: () => void;
}

export default function MultiplesTab({ darkMode, comparables, output, metricsReady, onComparablesChange, onCalculate }: Props) {
  const t = getTheme(darkMode);

  const cardStyle: React.CSSProperties = {
    backgroundColor: t.card, border: `1px solid ${t.border}`,
    borderRadius: 10, padding: 20, marginBottom: 16,
  };

  const toggleComp = (idx: number) => {
    const updated = [...comparables];
    updated.splice(idx, 1);
    onComparablesChange(updated);
  };

  return (
    <div>
      {!metricsReady && (
        <div style={{ ...cardStyle, backgroundColor: t.warningSubtle, borderColor: t.warning }}>
          <p style={{ color: t.text, fontSize: 13 }}>Enter SaaS Metrics first (need ARR &gt; 0).</p>
        </div>
      )}

      {/* Comparable Companies Table */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ color: t.text, fontSize: 15 }}>Comparable Companies ({comparables.length})</h3>
          <button onClick={onCalculate} disabled={!metricsReady || comparables.length === 0} style={{
            padding: '8px 20px', borderRadius: 6, border: 'none', fontSize: 13, fontWeight: 600,
            backgroundColor: metricsReady ? t.primary : t.border, color: '#fff',
            cursor: metricsReady ? 'pointer' : 'not-allowed',
          }}>Calculate Multiples</button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ backgroundColor: t.tableHeader }}>
                {['Company', 'Ticker', 'EV/ARR', 'Growth', 'GM', 'NRR', 'RoF 40', ''].map(h => (
                  <th key={h} style={{ padding: '8px 10px', color: t.textSecondary, textAlign: 'left', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparables.map((c, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${t.border}` }}>
                  <td style={{ padding: '6px 10px', color: t.text }}>{c.name}</td>
                  <td style={{ padding: '6px 10px', color: t.textMuted }}>{c.ticker || '-'}</td>
                  <td style={{ padding: '6px 10px', color: t.primary, fontWeight: 600 }}>{fmtMultiple(c.ev_arr_multiple)}</td>
                  <td style={{ padding: '6px 10px', color: t.text }}>{c.growth_rate != null ? fmtPct(c.growth_rate) : '-'}</td>
                  <td style={{ padding: '6px 10px', color: t.text }}>{c.gross_margin != null ? fmtPct(c.gross_margin) : '-'}</td>
                  <td style={{ padding: '6px 10px', color: t.text }}>{c.nrr != null ? fmtMultiple(c.nrr) : '-'}</td>
                  <td style={{ padding: '6px 10px', color: t.text }}>{c.rule_of_40 != null ? c.rule_of_40.toFixed(0) : '-'}</td>
                  <td style={{ padding: '6px 10px' }}>
                    <button onClick={() => toggleComp(i)} style={{
                      background: 'none', border: 'none', color: t.danger, cursor: 'pointer', fontSize: 12,
                    }}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Results */}
      {output && !output.error && (
        <div style={cardStyle}>
          <h3 style={{ color: t.text, fontSize: 15, marginBottom: 16 }}>Implied Valuation</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
            <div style={{ padding: 16, backgroundColor: t.cardAlt, borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: t.textMuted }}>Low</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: t.danger }}>{fmtCurrency(output.ev_low)}</div>
            </div>
            <div style={{ padding: 16, backgroundColor: t.cardAlt, borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: t.textMuted }}>Mid (Adj. Median)</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: t.success }}>{fmtCurrency(output.ev_mid)}</div>
            </div>
            <div style={{ padding: 16, backgroundColor: t.cardAlt, borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: t.textMuted }}>High</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: t.primary }}>{fmtCurrency(output.ev_high)}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, fontSize: 12 }}>
            <div><span style={{ color: t.textMuted }}>Raw Median: </span><span style={{ color: t.text }}>{fmtMultiple(output.raw_median_multiple)}</span></div>
            <div><span style={{ color: t.textMuted }}>Raw Mean: </span><span style={{ color: t.text }}>{fmtMultiple(output.raw_mean_multiple)}</span></div>
            <div><span style={{ color: t.textMuted }}>Adj. Median: </span><span style={{ color: t.text }}>{fmtMultiple(output.adjusted_median_multiple)}</span></div>
            <div><span style={{ color: t.textMuted }}>Adj. Mean: </span><span style={{ color: t.text }}>{fmtMultiple(output.adjusted_mean_multiple)}</span></div>
          </div>

          {output.adjustments && (
            <div style={{ marginTop: 16, fontSize: 12 }}>
              <span style={{ color: t.textMuted }}>Adjustments: </span>
              <span style={{ color: output.adjustments.growth_adj >= 0 ? t.success : t.danger }}>
                Growth {output.adjustments.growth_adj >= 0 ? '+' : ''}{fmtPct(output.adjustments.growth_adj)}
              </span>
              {' | '}
              <span style={{ color: output.adjustments.profitability_adj >= 0 ? t.success : t.danger }}>
                Profit {output.adjustments.profitability_adj >= 0 ? '+' : ''}{fmtPct(output.adjustments.profitability_adj)}
              </span>
              {' | '}
              <span style={{ color: t.danger }}>
                Size {fmtPct(output.adjustments.size_discount)}
              </span>
              {' | '}
              <span style={{ color: t.text, fontWeight: 600 }}>
                Net {output.adjustments.net_adjustment >= 0 ? '+' : ''}{fmtPct(output.adjustments.net_adjustment)}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
