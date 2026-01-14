import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import axios from 'axios'
import App from './App.jsx'
import './index.css'
import { AuthProvider } from './context/AuthContext.jsx'

// Set absolute base URL if provided (for production), otherwise fall back to relative path (uses Vite proxy)
const apiUrl = import.meta.env.VITE_API_URL || '/';
console.log('Connecting to API at:', apiUrl);
axios.defaults.baseURL = apiUrl;

// Ensure we send credentials (cookies/headers) if needed, though this app uses Bearer tokens
axios.defaults.withCredentials = true; 

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster position="top-right" />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
