import React from 'react';
import { getTheme } from '../theme';
import { SaaSMetricsInput, MetricsOutput } from '../types';
import { fmtCurrency, fmtPct, fmtNumber, fmtMultiple } from '../utils/format';

interface Props {
  darkMode: boolean;
  input: SaaSMetricsInput;
  output: MetricsOutput | null;
  onChange: (v: SaaSMetricsInput) => void;
  onCalculate: () => void;
}

export default function MetricsTab({ darkMode, input, output, onChange, onCalculate }: Props) {
  const t = getTheme(darkMode);

  const set = (key: keyof SaaSMetricsInput, val: string) => {
    const num = val === '' ? 0 : parseFloat(val);
    onChange({ ...input, [key]: isNaN(num) ? 0 : num });
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '8px 10px', borderRadius: 6,
    border: `1px solid ${t.inputBorder}`, backgroundColor: t.inputBg,
    color: t.text, fontSize: 13, outline: 'none',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 11, color: t.textMuted, marginBottom: 2,
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: t.card, border: `1px solid ${t.border}`,
    borderRadius: 10, padding: 20, marginBottom: 16,
  };

  const kpiBox = (label: string, value: string, color?: string): React.ReactElement => (
    <div style={{ textAlign: 'center', padding: '12px 8px' }}>
      <div style={{ fontSize: 11, color: t.textMuted, marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color: color || t.text }}>{value}</div>
    </div>
  );

  return (
    <div>
      {/* Input Form */}
      <div style={cardStyle}>
        <h3 style={{ color: t.text, fontSize: 15, marginBottom: 16 }}>Company Metrics</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {([
            ['arr', 'ARR ($)'],
            ['growth_rate', 'YoY Growth (decimal)'],
            ['gross_margin', 'Gross Margin (decimal)'],
            ['nrr', 'Net Revenue Retention'],
            ['customer_count', 'Customer Count'],
            ['cac', 'CAC ($)'],
            ['ltv', 'LTV ($)'],
            ['logo_churn_rate', 'Logo Churn Rate'],
            ['revenue_churn_rate', 'Revenue Churn Rate'],
            ['operating_expense', 'Total OpEx ($)'],
            ['burn_rate', 'Monthly Burn ($)'],
            ['new_arr_prev_quarter', 'New ARR Last Qtr ($)'],
            ['sales_marketing_spend_prev_quarter', 'S&M Spend Last Qtr ($)'],
          ] as [keyof SaaSMetricsInput, string][]).map(([key, label]) => (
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
        }}>Calculate Metrics</button>
      </div>

      {/* Output KPIs */}
      {output && (
        <div style={cardStyle}>
          <h3 style={{ color: t.text, fontSize: 15, marginBottom: 16 }}>Derived Metrics</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
            {kpiBox('ARR', fmtCurrency(output.arr))}
            {kpiBox('MRR', fmtCurrency(output.mrr))}
            {kpiBox('Gross Profit', fmtCurrency(output.gross_profit))}
            {kpiBox('Growth Rate', fmtPct(output.growth_rate))}
            {kpiBox('Gross Margin', fmtPct(output.gross_margin))}
            {kpiBox('NRR', fmtPct(output.nrr - 1, 0) + ' (' + fmtMultiple(output.nrr) + ')')}
            {kpiBox('Rule of 40', output.rule_of_40.toFixed(1), output.rule_of_40 >= 40 ? t.success : t.warning)}
            {kpiBox('LTV/CAC', output.ltv_cac_ratio != null ? fmtMultiple(output.ltv_cac_ratio) : '-',
                    output.ltv_cac_ratio != null && output.ltv_cac_ratio >= 3 ? t.success : t.warning)}
            {kpiBox('CAC Payback', output.cac_payback_months != null ? `${output.cac_payback_months}mo` : '-')}
            {kpiBox('FCF Margin', fmtPct(output.fcf_margin))}
            {kpiBox('Magic Number', output.magic_number != null ? output.magic_number.toFixed(2) : '-')}
            {kpiBox('Burn Multiple', output.burn_multiple != null ? fmtMultiple(output.burn_multiple) : '-')}
            {kpiBox('ARR/Customer', fmtCurrency(output.arr_per_customer))}
            {kpiBox('Logo Churn', fmtPct(output.logo_churn_rate))}
            {kpiBox('Rev Churn', fmtPct(output.revenue_churn_rate))}
          </div>

          {/* ARR Trajectory */}
          {output.implied_arr_trajectory.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <h4 style={{ color: t.textSecondary, fontSize: 13, marginBottom: 8 }}>Implied ARR Trajectory (5yr)</h4>
              <div style={{ display: 'flex', gap: 16 }}>
                {output.implied_arr_trajectory.map(y => (
                  <div key={y.year} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: t.textMuted }}>Year {y.year}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: t.text }}>{fmtCurrency(y.arr)}</div>
                    <div style={{ fontSize: 11, color: t.textMuted }}>{fmtPct(y.growth_rate)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
