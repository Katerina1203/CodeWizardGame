import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

const root = document.getElementById('root')!;

new ResizeObserver(() => {
  document.documentElement.style.setProperty(
    '--scale',
    Math.min(
      (root.parentElement?.offsetWidth ?? 0) / root.offsetWidth,
      (root.parentElement?.offsetHeight ?? 0) / root.offsetHeight,
    ).toString()
  );
}).observe(root.parentElement!);

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);