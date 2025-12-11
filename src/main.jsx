import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './i18n'; // Import i18n configuration
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PaymentOptions from './pages/PaymentOptions.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <I18nextProvider i18n={i18n}>
        <Routes>
          <Route path="/payment-options" element={<PaymentOptions />} />
          <Route path="/*" element={<App />} /> {/* Catch-all route for existing App routes */}
        </Routes>
      </I18nextProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
