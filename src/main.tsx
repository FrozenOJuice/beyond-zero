import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/baskervville/latin-400.css'
import '@fontsource/baskervville/latin-400-italic.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './styles.css'
import App from './ocean/Passage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
