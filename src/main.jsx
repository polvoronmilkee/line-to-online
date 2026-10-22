import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource/poppins/latin-300.css'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import App from './App.jsx'
import './styles/index.css'
import { applyTheme, savedTheme } from './utils/theme.js'

// Before the first paint, so a dark-mode user doesn't see a white flash.
applyTheme(savedTheme())

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
