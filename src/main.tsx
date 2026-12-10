import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { Crash } from './components/Crash';
import './styles.css';
import { buzz } from './lib/native';
import { applyTheme } from './ui/theme';

applyTheme();

// In the iOS app, keep the status bar text readable against the app's own light or dark theme.
if (Capacitor.isNativePlatform()) {
  // No long-press text selection or magnifier, as in a native app. Text fields still work.
  document.documentElement.classList.add('native');
  // An app should not pinch- or double-tap-zoom like a web page. The website keeps zoom for accessibility.
  document.querySelector('meta[name=viewport]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
  const sync = () => void StatusBar.setStyle({ style: document.documentElement.dataset.theme === 'dark' ? Style.Dark : Style.Light });
  sync();
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  requestAnimationFrame(() => void SplashScreen.hide());
  // A light tap on every button press, like a native app.
  document.addEventListener('click', (e) => (e.target as Element).closest?.('button:not(:disabled)') && buzz());
}

// Work with no connection on the website (http/https only: the iPhone app and the single file already work offline).
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) void navigator.serviceWorker.register('./sw.js').catch(() => {});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Crash>
      <App />
    </Crash>
  </StrictMode>,
);
