/** Point d'entrée : styles, application, puis enregistrement du service worker (installation sur mobile). */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './styles/design-tokens.css';
import './styles/base.css';
import './styles/ui.css';
import './styles/admin.css';
import './styles/public.css';

const root = document.getElementById('root');
if (root) createRoot(root).render(<StrictMode><App /></StrictMode>);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js'));
}
