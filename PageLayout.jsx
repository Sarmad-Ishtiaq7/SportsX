import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

export default function PageLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const path = location.pathname.toLowerCase();

  // Logic: Don't show back button on Home OR the main Admin Dashboard
  const isHome = path === '/' || path === '/admin';

  const handleBack = () => {
    // ADMIN LOGIC:
    // If inside admin sub-pages, always force back to the main Admin Dashboard
    if (path.startsWith('/admin') && path !== '/admin') {
      navigate('/admin', { replace: true });
      return;
    }

    // EXISTING PUBLIC LOGIC (Preserved):
    const forceHomePaths = [
      '/results', 
      '/events', 
      '/registration', 
      '/profile', 
      '/login'
    ];

    const shouldGoHome = forceHomePaths.some(p => path.startsWith(p));

    if (shouldGoHome) {
      navigate('/', { replace: true });
    } else {
      // Standard back behavior for other nested pages
      navigate(-1);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Global Padding for the fixed Navbar */}
      <div className="pt-24 px-6 md:px-12 max-w-7xl mx-auto">
        
        {!isHome && (
          <button 
            onClick={handleBack} 
            className="flex items-center gap-2 text-slate-400 hover:text-blue-600 font-black uppercase text-[10px] tracking-widest mb-6 transition-all group"
          >
            <div className="bg-white p-2 rounded-xl shadow-sm group-hover:shadow-md transition-all">
              <ChevronLeft size={16} />
            </div>
            Back
          </button>
        )}

        {children}
      </div>
    </div>
  );
}