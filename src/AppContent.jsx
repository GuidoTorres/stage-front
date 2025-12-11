import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import ControlPanel from './pages/ControlPanel';
import ViewScreen from './pages/ViewScreen';
import LoginPage from './pages/LoginPage';
import PaymentOptions from './pages/PaymentOptions';

function AppContent() {
  // Nota: La gestión de estado de login (isLoggedIn) y el cambio de idioma
  // se moverán a un contexto global o a un hook más adelante para un mejor manejo.
  
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/control/:roomId" element={<ControlPanel />} />
      <Route path="/view/:roomId" element={<ViewScreen />} />
      <Route path="/payment" element={<PaymentOptions />} />
    </Routes>
  );
}

export default AppContent;