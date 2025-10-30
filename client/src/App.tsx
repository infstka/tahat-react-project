import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './styles/index.css'
import MenuPage from './pages/Menu';
import MonitoringPage from './pages/Monitoring';
import HistoryPage from './pages/History';

const App: React.FC = () => {
    return (
        <Router>
            <Routes>  
                <Route path="/" element={<Navigate to="/menu" replace />} />
                <Route path="/monitoring" element={<MonitoringPage />} />
                <Route path="/menu" element={<MenuPage />} />
                <Route path="/history" element={<HistoryPage />} />
            </Routes>
        </Router>
    );
};

export default App;