import React from 'react';
import ReactDOM from 'react-dom/client';
import { App, ErrorBoundary } from './legacy_App'; // Import from the legacy file
import './styles/index.css'; // Import global styles

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);