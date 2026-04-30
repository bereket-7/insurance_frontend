import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Overview from './pages/Overview';
import Claims from './pages/Claims';
import AllClaims from './pages/AllClaims';
import BatchesList from './pages/BatchesList';

const Settings = () => <div className="p-8 text-gray-400">Settings View (Coming Soon)</div>;

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-950 flex font-sans">
        <Sidebar />
        <main className="flex-1 ml-64 min-h-screen transition-all duration-300 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/claims" element={<Claims />} />
            <Route path="/all-claims" element={<AllClaims />} />
            <Route path="/batches" element={<BatchesList />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
