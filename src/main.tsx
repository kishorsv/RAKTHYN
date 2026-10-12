import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register service worker for offline emergency caching in remote areas
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((registration) => {
      console.log('RAKTHYN Emergency ServiceWorker registered with scope:', registration.scope);
    }, (error) => {
      console.log('RAKTHYN Emergency ServiceWorker registration failed:', error);
    });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
