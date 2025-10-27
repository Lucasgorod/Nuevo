import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SocketProvider } from './contexts/SocketContext';
import { HomePage } from './pages/HomePage';
import { SesionPage } from './pages/SesionPage';

function App() {
  return (
    <SocketProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/sesion/:id" element={<SesionPage />} />
        </Routes>
      </Router>
    </SocketProvider>
  );
}

export default App;
