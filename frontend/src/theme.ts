export interface Theme {
  bg: string; card: string; cardAlt: string;
  text: string; textSecondary: string; textMuted: string;
  border: string; inputBg: string; inputBorder: string;
  primary: string; primaryHover: string; primarySubtle: string;
  success: string; successSubtle: string;
  danger: string; dangerSubtle: string;
  warning: string; warningSubtle: string;
  purple: string; purpleSubtle: string;
  shadow: string;
  tableBg: string; tableHover: string; tableHeader: string;
}

const lightTheme: Theme = {
  bg: '#f8f9fa', card: '#ffffff', cardAlt: '#f1f3f5',
  text: '#1a1a2e', textSecondary: '#495057', textMuted: '#868e96',
  border: '#dee2e6', inputBg: '#ffffff', inputBorder: '#ced4da',
  primary: '#228be6', primaryHover: '#1971c2', primarySubtle: '#d0ebff',
  success: '#2f9e44', successSubtle: '#d3f9d8',
  danger: '#e03131', dangerSubtle: '#ffe3e3',
  warning: '#f59f00', warningSubtle: '#fff3bf',
  purple: '#7048e8', purpleSubtle: '#e5dbff',
  shadow: 'rgba(0,0,0,0.08)',
  tableBg: '#ffffff', tableHover: '#f1f3f5', tableHeader: '#e9ecef',
};

const darkTheme: Theme = {
  bg: '#0d1117', card: '#161b22', cardAlt: '#1c2128',
  text: '#e6edf3', textSecondary: '#8b949e', textMuted: '#6e7681',
  border: '#30363d', inputBg: '#0d1117', inputBorder: '#30363d',
  primary: '#58a6ff', primaryHover: '#79c0ff', primarySubtle: '#1a3a5c',
  success: '#3fb950', successSubtle: '#1a3a2a',
  danger: '#f85149', dangerSubtle: '#3d1a1a',
  warning: '#d29922', warningSubtle: '#3d2e00',
  purple: '#bc8cff', purpleSubtle: '#2a1a4e',
  shadow: 'rgba(0,0,0,0.3)',
  tableBg: '#161b22', tableHover: '#1c2128', tableHeader: '#21262d',
};

export const getTheme = (dark: boolean): Theme => dark ? darkTheme : lightTheme;
