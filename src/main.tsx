import { createRoot } from 'react-dom/client';

// Import polyfills first
import './lib/polyfills.ts';

// Import custom fonts for Vanlife Blog design
import '@fontsource-variable/inter';
import '@fontsource-variable/outfit';
import '@fontsource/playfair-display';
import '@fontsource/manrope';
import '@fontsource/cormorant-infant';
import '@fontsource/jetbrains-mono';

import { ErrorBoundary } from '@/components/ErrorBoundary';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
