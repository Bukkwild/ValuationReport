export const fmtCurrency = (n: number | null | undefined): string => {
  if (n == null) return '-';
  if (Math.abs(n) >= 1_000_000_000)
    return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (Math.abs(n) >= 1_000_000)
    return `$${(n / 1_000_000).toFixed(2)}M`;
  if (Math.abs(n) >= 1_000)
    return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
};

export const fmtPct = (n: number | null | undefined, decimals = 1): string => {
  if (n == null) return '-';
  return `${(n * 100).toFixed(decimals)}%`;
};

export const fmtNumber = (n: number | null | undefined): string => {
  if (n == null) return '-';
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
};

export const fmtMultiple = (n: number | null | undefined): string => {
  if (n == null) return '-';
  return `${n.toFixed(1)}x`;
};
