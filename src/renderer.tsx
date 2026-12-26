import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './renderer/App';
import { PreviewShortcut } from './renderer/storybook/preview/PreviewShortcut';
import './renderer/styles.css';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <React.StrictMode>
      <App />
      <PreviewShortcut />
    </React.StrictMode>,
  );
}
