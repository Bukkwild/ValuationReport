import React from 'react';
import { getTheme } from '../theme';
import { IPInput } from '../types';
import { fmtCurrency, fmtPct, fmtMultiple } from '../utils/format';

interface Props {
  darkMode: boolean;
  input: IPInput;
  output: any;
  onChange: (v: IPInput) => void;
  onCalculate: () => void;
}

export default function IPTab({ darkMode, input, output, onChange, onCalculate }: Props) {
  const t = getTheme(darkMode);

  const set = (key: keyof IPInput, val: string) => {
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
      <div style={cardStyle}>
        <h3 style={{ color: t.text, fontSize: 15, marginBottom: 16 }}>IP / Cost-to-Recreate Inputs</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {([
            ['team_size', 'Engineering Team Size'],
            ['avg_loaded_cost_per_engineer', 'Loaded Cost/Engineer ($/yr)'],
            ['development_months', 'Development Duration (months)'],
            ['stack_complexity', 'Stack Complexity (1-5)'],
            ['data_asset_value', 'Proprietary Data Value ($)'],
            ['time_to_market_months', 'Time-to-Market (months)'],
            ['comparable_royalty_rate', 'Royalty Rate (decimal)'],
          ] as [keyof IPInput, string][]).map(([key, label]) => (
            <div key={key}>
              <label style={labelStyle}>{label}</label>
              <input type="number" step="any"
                     value={input[key] ?? ''}
                     onChange={e => set(key, e.target.value)}
                     style={inputStyle} />
            </div>
          ))}
        </div>
        <button onClick={onCalculate} style={{
          marginTop: 16, padding: '10px 24px', borderRadius: 6, border: 'none',
          backgroundColor: t.primary, color: '#fff', fontSize: 13,
          fontWeight: 600, cursor: 'pointer',
        }}>Calculate IP Value</button>
      </div>

      {output && (
        <>
          {/* Cost to Recreate */}
          {output.cost_to_recreate && (
            <div style={cardStyle}>
              <h3 style={{ color: t.text, fontSize: 15, marginBottom: 16 }}>Cost-to-Recreate</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                <div style={{ padding: 12, backgroundColor: t.cardAlt, borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: t.textMuted }}>Base Engineering Cost</div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: t.text }}>{fmtCurrency(output.cost_to_recreate.base_engineering_cost)}</div>
                </div>
                <div style={{ padding: 12, backgroundColor: t.cardAlt, borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: t.textMuted }}>Complexity Multiplier</div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: t.text }}>{fmtMultiple(output.cost_to_recreate.complexity_multiplier)}</div>
                </div>
                <div style={{ padding: 12, backgroundColor: t.cardAlt, borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: t.textMuted }}>Time-to-Market Premium</div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: t.text }}>{fmtCurrency(output.cost_to_recreate.time_to_market_premium)}</div>
                </div>
              </div>
              <div style={{ marginTop: 16, padding: 16, backgroundColor: t.primarySubtle, borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: t.textMuted }}>Total Cost-to-Recreate</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: t.primary }}>{fmtCurrency(output.cost_to_recreate.total)}</div>
              </div>
            </div>
          )}

          {/* Relief from Royalty */}
          {output.relief_from_royalty && !output.relief_from_royalty.error && (
            <div style={cardStyle}>
              <h3 style={{ color: t.text, fontSize: 15, marginBottom: 12 }}>Relief-from-Royalty</h3>
              <div style={{ fontSize: 12, color: t.textMuted, marginBottom: 12 }}>
                Royalty Rate: {fmtPct(output.relief_from_royalty.royalty_rate)} |
                Discount Rate: {fmtPct(output.relief_from_royalty.discount_rate)}
              </div>
              <div style={{ padding: 16, backgroundColor: t.purpleSubtle, borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: t.textMuted }}>PV of Royalty Savings</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: t.purple }}>{fmtCurrency(output.relief_from_royalty.pv_total)}</div>
              </div>
            </div>
          )}

          {/* Recommended Range */}
          {output.recommended_range && (
            <div style={cardStyle}>
              <h3 style={{ color: t.text, fontSize: 15, marginBottom: 12 }}>IP Value Range</h3>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 40 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: t.textMuted }}>Low</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: t.text }}>{fmtCurrency(output.recommended_range.low)}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: t.textMuted }}>High</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: t.text }}>{fmtCurrency(output.recommended_range.high)}</div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
