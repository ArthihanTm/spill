import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AmbientProvider } from './scene/ambient'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AmbientProvider>
      <App />
    </AmbientProvider>
  </StrictMode>,
)
