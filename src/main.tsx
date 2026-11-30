import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { usePreferences } from './app/preferencesStore'
import './design/theme.css'
import './design/game.css'

const container = document.getElementById('root')
if (!container) throw new Error('Elemen root aplikasi tidak tersedia.')

void usePreferences.getState().load()
createRoot(container).render(<App />)
