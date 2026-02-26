import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { InsforgeProvider } from '@insforge/react'
import { Toaster } from 'react-hot-toast'
import { insforge } from './lib/insforge.js'
import App from './App.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <InsforgeProvider client={insforge}>
      <BrowserRouter>
        <App />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#161A24',
              color: '#F0F2F8',
              border: '1px solid #252A38',
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '14px',
            },
            success: {
              iconTheme: {
                primary: '#06B6D4',
                secondary: '#161A24',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#161A24',
              },
            },
          }}
        />
      </BrowserRouter>
    </InsforgeProvider>
  </StrictMode>,
)
