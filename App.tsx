import React, { useState } from 'react';
import { MemoryRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Explore from './pages/Explore';
import PropertyDetails from './pages/PropertyDetails';
import SavedProperties from './pages/SavedProperties';
import AdminPanel from './pages/AdminPanel';
import Footer from './components/Footer';
import AIConcierge from './components/AIConcierge';
import { AuthProvider } from './context/AuthContext';
import { AuthModal } from './components/AuthModal';
import { SearchFilters } from './types';

function App() {
  const [aiFilters, setAiFilters] = useState<Partial<SearchFilters> | undefined>(undefined);

  const handleApplyAiFilters = (filters: Partial<SearchFilters>) => {
    setAiFilters(filters);
  };

  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-50 font-sans">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Explore initialFilters={aiFilters} />} />
              <Route path="/saved" element={<SavedProperties />} />
              <Route path="/property/:id" element={<PropertyDetails />} />
              <Route path="/admin" element={<AdminPanel />} />
            </Routes>
          </main>
          <AIConcierge onApplyFilters={handleApplyAiFilters} />
          <AuthModal />
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;