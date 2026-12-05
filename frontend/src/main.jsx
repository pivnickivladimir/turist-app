import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import 'leaflet/dist/leaflet.css'
import './index.css'
import App from './App.jsx'
import { NalogProvider } from './nalog/NalogContext.jsx'
import { OmiljeneProvider } from './nalog/OmiljeneContext.jsx'
import { ValutaProvider } from './valuta/ValutaContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ValutaProvider>
        <NalogProvider>
          <OmiljeneProvider>
            <App />
          </OmiljeneProvider>
        </NalogProvider>
      </ValutaProvider>
    </BrowserRouter>
  </StrictMode>,
)
