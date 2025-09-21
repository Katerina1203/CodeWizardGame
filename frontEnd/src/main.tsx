import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import UI from './UI.tsx'
import { initGame } from './game/main.ts'
import { Provider } from 'jotai'
import { store } from './store/index.ts'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()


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
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <UI />
      </Provider>
    </QueryClientProvider>
  </StrictMode>
);

// Initialize game after a short delay to ensure image is loaded
setTimeout(() => {
  initGame();
}, 100);