import React from 'react';
import { getTheme } from '../theme';
import { DCFInput } from '../types';
import { fmtCurrency, fmtPct } from '../utils/format';

interface Props {
  darkMode: boolean;
  input: DCFInput;
  output: any;
  metricsReady: boolean;
  onChange: (v: DCFInput) => void;
  onCalculate: () => void;
}

export default function DCFTab({ darkMode, input, output, metricsReady, onChange, onCalculate }: Props) {
  const t = getTheme(darkMode);

  const set = (key: keyof DCFInput, val: string) => {
    const num = parseFloat(val);
    onChange({ ...input, [key]: isNaN(num) ? 0 : num });
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '8px 10px', borderRadius: 6,
    border: `1px solid ${t.inputBorder}`, backgroundColor: t.inputBg,
    color: t.text, fontSize: 13, outline: 'none',
  };
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: 11, color: t.textMuted, marginBottom: 2 };
  const cardStyle: React.CSSProperties = {
    backgroundColor: t.card, border: `1px solid ${t.border}`,
    borderRadius: 10, padding: 20, marginBottom: 16,
  };

  return (
    <div>
      {!metricsReady && (
        <div style={{ ...cardStyle, backgroundColor: t.warningSubtle, borderColor: t.warning }}>
          <p style={{ color: t.text, fontSize: 13 }}>Enter SaaS Metrics first (need ARR &gt; 0).</p>
        </div>
      )}

      <div style={cardStyle}>
        <h3 style={{ color: t.text, fontSize: 15, marginBottom: 16 }}>DCF Parameters</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {([
            ['forecast_years', 'Forecast Years'],
            ['wacc', 'WACC (decimal)'],
            ['terminal_growth_rate', 'Terminal Growth'],
            ['terminal_exit_multiple', 'Exit Multiple (x ARR)'],
            ['tax_rate', 'Tax Rate'],
            ['expansion_rate', 'Expansion Rate'],
            ['contraction_rate', 'Contraction Rate'],
            ['deceleration_rate', 'Growth Deceleration'],
            ['target_gross_margin', 'Target Gross Margin'],
            ['target_sm_pct', 'Target S&M %'],
            ['target_rd_pct', 'Target R&D %'],
            ['target_ga_pct', 'Target G&A %'],
            ['current_sm_pct', 'Current S&M %'],
            ['current_rd_pct', 'Current R&D %'],
            ['current_ga_pct', 'Current G&A %'],
          ] as [keyof DCFInput, string][]).map(([key, label]) => (
            <div key={key}>
              <label style={labelStyle}>{label}</label>
              <input type="number" step="any"
                     value={input[key] ?? ''}
                     onChange={e => set(key, e.target.value)}
                     style={inputStyle} />
            </div>
          ))}
        </div>
        <button onClick={onCalculate} disabled={!metricsReady} style={{
          marginTop: 16, padding: '10px 24px', borderRadius: 6, border: 'none',
          backgroundColor: metricsReady ? t.primary : t.border, color: '#fff',
          fontSize: 13, fontWeight: 600, cursor: metricsReady ? 'pointer' : 'not-allowed',
        }}>Run DCF</button>
      </div>

      {/* Results */}
      {output && (
        <>
          {/* Enterprise Value Summary */}
          <div style={cardStyle}>
            <h3 style={{ color: t.text, fontSize: 15, marginBottom: 16 }}>Enterprise Value</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div style={{ padding: 16, backgroundColor: t.cardAlt, borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: t.textMuted }}>Gordon Growth Method</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: t.success }}>{fmtCurrency(output.ev_gordon?.enterprise_value)}</div>
                <div style={{ fontSize: 11, color: t.textMuted, marginTop: 4 }}>
                  {output.ev_gordon?.pct_terminal}% from terminal value
                </div>
              </div>
              <div style={{ padding: 16, backgroundColor: t.cardAlt, borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: t.textMuted }}>Exit Multiple Method ({output.terminal_exit_multiple}x ARR)</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: t.purple }}>{fmtCurrency(output.ev_exit_multiple?.enterprise_value)}</div>
                <div style={{ fontSize: 11, color: t.textMuted, marginTop: 4 }}>
                  {output.ev_exit_multiple?.pct_terminal}% from terminal value
                </div>
              </div>
            </div>
          </div>

          {/* Revenue Forecast Table */}
          <div style={cardStyle}>
            <h3 style={{ color: t.text, fontSize: 15, marginBottom: 12 }}>Revenue Forecast</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ backgroundColor: t.tableHeader }}>
                    {['Year', 'Begin ARR', 'Churn', 'Expansion', 'New ARR', 'End ARR', 'Growth'].map(h => (
                      <th key={h} style={{ padding: '8px 10px', color: t.textSecondary, textAlign: 'right', fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {output.revenue_forecast?.map((r: any) => (
                    <tr key={r.year} style={{ borderBottom: `1px solid ${t.border}` }}>
                      <td style={{ padding: '6px 10px', color: t.text }}>{r.year}</td>
                      <td style={{ padding: '6px 10px', color: t.text, textAlign: 'right' }}>{fmtCurrency(r.beginning_arr)}</td>
                      <td style={{ padding: '6px 10px', color: t.danger, textAlign: 'right' }}>-{fmtCurrency(r.churn_loss)}</td>
                      <td style={{ padding: '6px 10px', color: t.success, textAlign: 'right' }}>+{fmtCurrency(r.expansion)}</td>
                      <td style={{ padding: '6px 10px', color: t.primary, textAlign: 'right' }}>+{fmtCurrency(r.new_arr)}</td>
                      <td style={{ padding: '6px 10px', color: t.text, textAlign: 'right', fontWeight: 600 }}>{fmtCurrency(r.ending_arr)}</td>
                      <td style={{ padding: '6px 10px', color: t.textSecondary, textAlign: 'right' }}>{fmtPct(r.yoy_growth)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sensitivity Matrix */}
          {output.sensitivity && (
            <div style={cardStyle}>
              <h3 style={{ color: t.text, fontSize: 15, marginBottom: 12 }}>Sensitivity Analysis (Terminal Growth vs WACC)</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ borderCollapse: 'collapse', fontSize: 11 }}>
                  <thead>
                    <tr>
                      <th style={{ padding: 6, color: t.textMuted }}>TG \ WACC</th>
                      {output.sensitivity.col_labels.map((c: number) => (
                        <th key={c} style={{ padding: 6, color: t.textSecondary, textAlign: 'right' }}>{fmtPct(c)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {output.sensitivity.rows.map((row: (number | null)[], ri: number) => (
                      <tr key={ri}>
                        <td style={{ padding: 6, color: t.textSecondary, fontWeight: 600 }}>{fmtPct(output.sensitivity.row_labels[ri])}</td>
                        {row.map((cell: number | null, ci: number) => (
                          <td key={ci} style={{
                            padding: 6, textAlign: 'right', color: t.text,
                            backgroundColor: cell != null && output.ev_gordon?.enterprise_value
                              ? cell > output.ev_gordon.enterprise_value ? t.successSubtle : t.dangerSubtle
                              : 'transparent',
                          }}>
                            {cell != null ? fmtCurrency(cell) : '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
