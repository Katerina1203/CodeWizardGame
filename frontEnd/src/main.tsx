import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import UI from './UI.tsx'
import { initGame } from './game/main.ts'
import { Provider } from 'jotai'
import { store } from './store/index.ts'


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
    <Provider store={store}>
      <UI />
    </Provider>
  </StrictMode>
);

initGame();