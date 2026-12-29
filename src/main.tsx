import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/anek-latin/wght.css'
import '@fontsource/kalam/latin-400.css'
import './styles.css'
import './board/board.css'
import './board/ticket.css'
import './form/form.css'
import './scene/kitchen.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
