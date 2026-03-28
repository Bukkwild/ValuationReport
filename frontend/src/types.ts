export interface SaaSMetricsInput {
  arr: number;
  mrr?: number;
  growth_rate: number;
  gross_margin: number;
  logo_churn_rate: number;
  revenue_churn_rate: number;
  cac: number;
  ltv: number;
  nrr: number;
  customer_count: number;
  operating_expense: number;
  burn_rate?: number;
  new_arr_prev_quarter?: number;
  sales_marketing_spend_prev_quarter?: number;
}

export interface MetricsOutput {
  arr: number; mrr: number; growth_rate: number; gross_margin: number;
  gross_profit: number; logo_churn_rate: number; revenue_churn_rate: number;
  nrr: number; cac: number; ltv: number; ltv_cac_ratio: number | null;
  cac_payback_months: number | null; customer_count: number;
  arr_per_customer: number | null; rule_of_40: number;
  magic_number: number | null; burn_multiple: number | null;
  fcf_margin: number; implied_arr_trajectory: { year: number; arr: number; growth_rate: number }[];
}

export interface Comparable {
  id?: number;
  name: string; ticker?: string | null;
  ev_arr_multiple: number; growth_rate?: number | null;
  gross_margin?: number | null; nrr?: number | null;
  arr?: number | null; rule_of_40?: number | null;
  fcf_margin?: number | null; as_of_date?: string | null;
}

export interface DCFInput {
  forecast_years: number; wacc?: number;
  terminal_growth_rate: number; terminal_exit_multiple: number;
  tax_rate: number; expansion_rate: number; contraction_rate: number;
  target_gross_margin: number; target_sm_pct: number;
  target_rd_pct: number; target_ga_pct: number;
  current_sm_pct: number; current_rd_pct: number; current_ga_pct: number;
  deceleration_rate: number;
}

export interface IPInput {
  team_size: number; avg_loaded_cost_per_engineer: number;
  development_months: number; stack_complexity: number;
  data_asset_value: number; time_to_market_months: number;
  annual_revenue?: number; comparable_royalty_rate: number;
}

export type TabKey = 'summary' | 'metrics' | 'dcf' | 'multiples' | 'ip';
