import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ModelTestPage } from './ModelTestPage'
import './modeltest.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ModelTestPage />
  </StrictMode>,
)
