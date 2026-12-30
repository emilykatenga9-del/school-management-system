import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if ('serviceWorker' in navigator) { window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js')); }

// Rekebisha ukuzaji wa font wa simu kiotomatiki
(function () {
  var probe = document.createElement('div');
  probe.textContent = 'x';
  probe.style.cssText = 'position:absolute;visibility:hidden;font-size:100px;line-height:1;';
  document.body.appendChild(probe);
  var ratio = probe.getBoundingClientRect().height / 100;
  probe.remove();
  if (ratio > 1.08) {
    document.documentElement.style.zoom = String(1 / ratio);
  }
})();
