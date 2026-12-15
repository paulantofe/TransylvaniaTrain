import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import logoUrl from '../assets/ransnov_shuttle_logo.svg';
import './styles.css';
import { App } from './App';

const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.type = 'image/svg+xml';
favicon.href = logoUrl;
document.head.appendChild(favicon);

// Bootstrap the React application and mount it into the document root.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
