import { useState, useEffect } from 'react';
import { getTheme } from '../theme';
import { TabKey, SaaSMetricsInput, MetricsOutput, Comparable, DCFInput, IPInput } from '../types';
import api from '../api';
import MetricsTab from './MetricsTab';
import MultiplesTab from './MultiplesTab';
import DCFTab from './DCFTab';
import IPTab from './IPTab';
import SummaryPanel from './SummaryPanel';

interface Props {
  darkMode: boolean;
  onToggleDark: () => void;
  onLogout: () => void;
}

const TABS: { key: TabKey; label: string }[] = [
  { key: 'summary', label: 'Summary' },
  { key: 'metrics', label: 'SaaS Metrics' },
  { key: 'dcf', label: 'DCF' },
  { key: 'multiples', label: 'Revenue Multiples' },
  { key: 'ip', label: 'IP Valuation' },
];

const DEFAULT_METRICS: SaaSMetricsInput = {
  arr: 0, growth_rate: 0, gross_margin: 0.70, logo_churn_rate: 0.05,
  revenue_churn_rate: 0.03, cac: 0, ltv: 0, nrr: 1.10, customer_count: 0,
  operating_expense: 0,
};

const DEFAULT_DCF: DCFInput = {
  forecast_years: 10, terminal_growth_rate: 0.03, terminal_exit_multiple: 10,
  tax_rate: 0.21, expansion_rate: 0.10, contraction_rate: 0.02,
  target_gross_margin: 0.80, target_sm_pct: 0.20, target_rd_pct: 0.15,
  target_ga_pct: 0.08, current_sm_pct: 0.40, current_rd_pct: 0.25,
  current_ga_pct: 0.12, deceleration_rate: 0.85,
};

const DEFAULT_IP: IPInput = {
  team_size: 5, avg_loaded_cost_per_engineer: 200000, development_months: 24,
  stack_complexity: 3, data_asset_value: 0, time_to_market_months: 12,
  comparable_royalty_rate: 0.05,
};

export default function ValuationDashboard({ darkMode, onToggleDark, onLogout }: Props) {
  const t = getTheme(darkMode);
  const [tab, setTab] = useState<TabKey>('metrics');

  const [metricsInput, setMetricsInput] = useState<SaaSMetricsInput>(DEFAULT_METRICS);
  const [metricsOutput, setMetricsOutput] = useState<MetricsOutput | null>(null);
  const [dcfInput, setDcfInput] = useState<DCFInput>(DEFAULT_DCF);
  const [dcfOutput, setDcfOutput] = useState<any>(null);
  const [ipInput, setIpInput] = useState<IPInput>(DEFAULT_IP);
  const [ipOutput, setIpOutput] = useState<any>(null);
  const [comparables, setComparables] = useState<Comparable[]>([]);
  const [multiplesOutput, setMultiplesOutput] = useState<any>(null);

  // Load comparables on mount
  useEffect(() => {
    api.get('/api/comparables/').then(res => setComparables(res.data)).catch(() => {});
  }, []);

  // Compute metrics
  const runMetrics = async (input: SaaSMetricsInput) => {
    if (input.arr <= 0) return;
    try {
      const res = await api.post('/api/metrics/calculate', input);
      setMetricsOutput(res.data);
    } catch { /* silent */ }
  };

  // Compute DCF
  const runDCF = async () => {
    if (!metricsOutput || metricsOutput.arr <= 0) return;
    try {
      const res = await api.post('/api/dcf/calculate', {
        metrics_input: metricsInput,
        dcf_input: dcfInput,
      });
      setDcfOutput(res.data);
    } catch { /* silent */ }
  };

  // Compute multiples
  const runMultiples = async () => {
    if (!metricsOutput || metricsOutput.arr <= 0 || comparables.length === 0) return;
    try {
      const res = await api.post('/api/multiples/calculate', {
        metrics_input: metricsInput,
        comparables: comparables.map(c => ({
          name: c.name, ticker: c.ticker, ev_arr_multiple: c.ev_arr_multiple,
          growth_rate: c.growth_rate, gross_margin: c.gross_margin,
          nrr: c.nrr, arr: c.arr, rule_of_40: c.rule_of_40, fcf_margin: c.fcf_margin,
        })),
      });
      setMultiplesOutput(res.data);
    } catch { /* silent */ }
  };

  // Compute IP
  const runIP = async () => {
    try {
      const payload = { ...ipInput };
      if (metricsOutput) payload.annual_revenue = metricsOutput.arr;
      const res = await api.post('/api/ip/calculate', payload);
      setIpOutput(res.data);
    } catch { /* silent */ }
  };

  const tabStyle = (key: TabKey): React.CSSProperties => ({
    padding: '8px 16px', fontSize: 13, fontWeight: tab === key ? 600 : 400,
    color: tab === key ? t.primary : t.textSecondary, cursor: 'pointer',
    borderBottom: tab === key ? `2px solid ${t.primary}` : '2px solid transparent',
    background: 'none', border: 'none',
    borderBottomWidth: 2, borderBottomStyle: 'solid',
    borderBottomColor: tab === key ? t.primary : 'transparent',
  });

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '16px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ color: t.text, fontSize: 22, fontWeight: 700 }}>ValuationReport</h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={onToggleDark} style={{
            padding: '6px 12px', borderRadius: 6, border: `1px solid ${t.border}`,
            background: t.card, color: t.textSecondary, fontSize: 12, cursor: 'pointer',
          }}>{darkMode ? 'Light' : 'Dark'}</button>
          <button onClick={onLogout} style={{
            padding: '6px 12px', borderRadius: 6, border: `1px solid ${t.border}`,
            background: t.card, color: t.textSecondary, fontSize: 12, cursor: 'pointer',
          }}>Logout</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: `1px solid ${t.border}`, marginBottom: 20 }}>
        {TABS.map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)} style={tabStyle(key)}>{label}</button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'summary' && (
        <SummaryPanel darkMode={darkMode} metrics={metricsOutput}
                      dcf={dcfOutput} multiples={multiplesOutput} ip={ipOutput} />
      )}
      {tab === 'metrics' && (
        <MetricsTab darkMode={darkMode} input={metricsInput}
                    output={metricsOutput}
                    onChange={(v) => { setMetricsInput(v); runMetrics(v); }}
                    onCalculate={() => runMetrics(metricsInput)} />
      )}
      {tab === 'dcf' && (
        <DCFTab darkMode={darkMode} input={dcfInput} output={dcfOutput}
                metricsReady={!!metricsOutput && metricsOutput.arr > 0}
                onChange={setDcfInput} onCalculate={runDCF} />
      )}
      {tab === 'multiples' && (
        <MultiplesTab darkMode={darkMode} comparables={comparables}
                      output={multiplesOutput}
                      metricsReady={!!metricsOutput && metricsOutput.arr > 0}
                      onComparablesChange={setComparables}
                      onCalculate={runMultiples} />
      )}
      {tab === 'ip' && (
        <IPTab darkMode={darkMode} input={ipInput} output={ipOutput}
               onChange={setIpInput} onCalculate={runIP} />
      )}
    </div>
  );
}
