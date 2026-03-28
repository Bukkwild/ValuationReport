import { useState, useEffect } from 'react';
import { getTheme } from './theme';
import Login from './components/Login';
import ValuationDashboard from './components/ValuationDashboard';

export default function App() {
  const [darkMode, setDarkMode] = useState(() =>
    localStorage.getItem('darkMode') === 'true'
  );
  const [loggedIn, setLoggedIn] = useState(() => !!localStorage.getItem('token'));

  useEffect(() => {
    localStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  const t = getTheme(darkMode);

  if (!loggedIn) {
    return <Login darkMode={darkMode} onLogin={() => setLoggedIn(true)} />;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: t.bg,
                  transition: 'background-color 0.3s, color 0.3s' }}>
      <ValuationDashboard
        darkMode={darkMode}
        onToggleDark={() => setDarkMode(!darkMode)}
        onLogout={() => { localStorage.removeItem('token'); setLoggedIn(false); }}
      />
    </div>
  );
}
