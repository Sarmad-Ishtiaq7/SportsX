import React, { useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

// STUFF ON TOP AND BOTTOM
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// STUDENT PAGES
import Legal from './pages/UserInterface/Legal'; 
import Home from './pages/UserInterface/Home';
import EventDetails from './pages/UserInterface/EventDetails'; 
import Results from './pages/UserInterface/Results';
import StudentLogin from './pages/UserInterface/StudentLogin';
import Register from './pages/UserInterface/Register';
import Dashboard from './pages/UserInterface/Dashboard';
import MyRegistrations from './pages/UserInterface/MyRegistrations';
import ProfilePage from './pages/UserInterface/MyProfile'; 

// ADMIN STUFF
import AdminLogin from './pages/AdminControls/AdminLogin';
import AdminDashboard from './pages/AdminControls/AdminDashboard';
import AdminAddResults from './pages/AdminControls/AdminAddResults';
import AdminParticipant from './pages/AdminControls/AdminParticipant';
import CreateEvent from './pages/AdminControls/CreateEvent';
import ManageEvents from './pages/AdminControls/ManageEvents';

import { sportsData as initialData } from './data/results';

// FIX: ROLL TO TOP EVEN IF ALREADY ON PAGE
function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    if (prevPathRef.current === pathname && !hash) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    } else {
      window.scrollTo(0, 0);
    }
    prevPathRef.current = pathname;
  }, [pathname, hash, key]);

  return null;
}

// UPDATED: Dynamic Layout handling for Back Buttons
function PageLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname.toLowerCase();

  const isAdminPage = path.startsWith('/admin') || path.startsWith('/tournament-control');
  const parentPages = ['/events', '/results', '/check-status', '/dashboard'];

  // LOGIC: Detect if we are looking at a specific sport detail (e.g., /results/101)
  // We hide the global "Back to Home" here so the internal Results button takes over.
  const isResultDetailPage = path.startsWith('/results/') && path !== '/results';
  
  const showBackButton = parentPages.includes(path) && !isAdminPage && !isResultDetailPage;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className={
        isAdminPage 
          ? "w-full flex-grow" 
          : path === '/' 
            ? "w-full pt-[85px] flex-grow" 
            : "pt-[85px] px-6 md:px-12 max-w-7xl mx-auto pb-20 flex-grow w-full"
      }>
        {showBackButton && (
          <button 
            onClick={() => navigate('/', { replace: true })} 
            className="flex items-center gap-2 text-slate-400 hover:text-blue-600 font-black uppercase text-[10px] tracking-widest mb-8 transition-all group"
          >
            <div className="bg-white p-2 rounded-xl shadow-sm group-hover:shadow-md group-hover:-translate-x-1 transition-all">
              <ChevronLeft size={16} />
            </div>
            Back to Home
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

function AppContent() {
  const location = useLocation();
  const path = location.pathname.toLowerCase();
  const isUserPage = !path.startsWith('/admin') && !path.startsWith('/tournament-control');

  return (
    <>
      {isUserPage && <Navbar />}
      <PageLayout> 
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<EventDetails />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/results" element={<Results />} />
          <Route path="/results/:sportId" element={<Results />} />
          <Route path="/login-student" element={<StudentLogin />} />
          <Route path="/register/:id" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/check-status" element={<MyRegistrations />} />
          <Route path="/profile" element={<ProfilePage />} /> 
          <Route path="/legal" element={<Legal />} /> 
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin/manage-scores" element={<AdminAddResults />} />
          <Route path="/admin/participants" element={<AdminParticipant />} />
          <Route path="/admin/create-event" element={<CreateEvent />} />
          <Route path="/admin/manage-events" element={<ManageEvents />} />
        </Routes>
      </PageLayout>
      {isUserPage && <Footer />}
    </>
  );
}

function App() {
  useEffect(() => {
    if (!localStorage.getItem('live_sports_data')) {
      localStorage.setItem('live_sports_data', JSON.stringify(initialData));
    }
  }, []);

  return (
    <Router>
      <ScrollToTop /> 
      <AppContent />
    </Router>
  );
}

export default App;