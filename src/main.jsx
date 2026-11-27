import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { applyCssTokens } from './tokens';
import './index.css';
import App from './App';

applyCssTokens();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
