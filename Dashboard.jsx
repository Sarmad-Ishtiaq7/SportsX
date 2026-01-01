import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, Award, LogOut, ChevronRight, User, 
  MapPin, Clock, ArrowRight 
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [myEvents, setMyEvents] = useState([]);

  useEffect(() => {
    // 1. Authenticate session
    const session = localStorage.getItem('currentUser');
    if (!session) {
      navigate('/login-student');
      return;
    }
    const userData = JSON.parse(session);
    setUser(userData);

    // 2. Load events this specific student registered for
    const allRegistrations = JSON.parse(localStorage.getItem('all_registrations') || '[]');
    const myFilteredEvents = allRegistrations.filter(reg => reg.email === userData.email);
    setMyEvents(myFilteredEvents);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser'); // Clear session
    navigate('/'); // Back to home
  };

  if (!user) return null;

  return (
    <div className="pt-28 pb-10 px-6 md:px-10 max-w-7xl mx-auto min-h-screen bg-slate-50/30">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div>
          <h1 className="text-5xl font-black italic uppercase tracking-tighter">
            Student <span className="text-blue-600">Dashboard</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            Active Session: {user.studentId || 'Authenticated'}
          </p>
        </div>
        
        <div className="flex items-center gap-4 bg-white p-2 pr-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-black italic text-xl shadow-lg">
            {user.name?.charAt(0)}
          </div>
          <div>
            <p className="font-black uppercase italic text-sm">{user.name}</p>
            <button 
              onClick={handleLogout}
              className="text-[10px] font-black uppercase text-red-500 hover:text-red-700 transition-colors flex items-center gap-1"
            >
              <LogOut size={10} /> Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-6 group">
          <div className="bg-blue-600 p-4 rounded-2xl text-white shadow-lg shadow-blue-200 group-hover:rotate-12 transition-transform">
            <Calendar size={28} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registrations</p>
            <p className="text-4xl font-black italic">{myEvents.length.toString().padStart(2, '0')}</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-6 group">
          <div className="bg-emerald-500 p-4 rounded-2xl text-white shadow-lg shadow-emerald-200 group-hover:rotate-12 transition-transform">
            <Award size={28} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Achievements</p>
            <p className="text-4xl font-black italic">00</p>
          </div>
        </div>

        <button 
          onClick={() => navigate('/events')}
          className="bg-blue-600 text-white p-8 rounded-[2.5rem] shadow-xl shadow-blue-200 flex items-center justify-between group hover:bg-slate-900 transition-all"
        >
          <span className="text-xl font-black uppercase italic leading-tight text-left">
            Join New<br/>Competition
          </span>
          <ChevronRight size={32} className="group-hover:translate-x-2 transition-transform" />
        </button>
      </div>

      {/* MY SCHEDULE / EVENTS LIST */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-black uppercase italic flex items-center gap-3">
            <div className="w-8 h-1 bg-blue-600"></div> My Registered Events
          </h2>
          
          {myEvents.length > 0 ? (
            <div className="grid gap-4">
              {myEvents.map((reg, idx) => (
                <div key={idx} className="bg-white p-6 rounded-[2rem] border border-slate-100 hover:border-blue-200 transition-all flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-5 w-full">
                    <div className="bg-slate-50 w-14 h-14 rounded-2xl flex items-center justify-center font-black text-blue-600 border border-slate-100">
                      {idx + 1}
                    </div>
                    <div>
                      <h4 className="font-black uppercase italic text-lg leading-tight">{reg.eventName}</h4>
                      <div className="flex items-center gap-4 mt-1 text-slate-400 font-bold text-[10px] uppercase">
                        <span className="flex items-center gap-1"><MapPin size={12} /> University Arena</span>
                        <span className="flex items-center gap-1"><Clock size={12} /> Scheduled</span>
                      </div>
                    </div>
                  </div>
                  <button className="w-full md:w-auto px-6 py-3 bg-slate-50 hover:bg-blue-600 hover:text-white rounded-xl font-black uppercase text-[10px] transition-all flex items-center justify-center gap-2 group">
                    Details <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border-2 border-dashed border-slate-200 rounded-[3rem] p-20 text-center">
              <Calendar className="mx-auto text-slate-200 mb-4" size={48} />
              <p className="text-slate-400 font-black uppercase italic text-sm">You haven't joined any events yet.</p>
              <button onClick={() => navigate('/events')} className="mt-4 text-blue-600 font-black uppercase text-xs hover:underline">Browse Events Now</button>
            </div>
          )}
        </div>

        {/* SIDEBAR INFO */}
        <div className="space-y-6">
          <h2 className="text-2xl font-black uppercase italic flex items-center gap-3">
             Notification
          </h2>
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
            <div className="relative z-10">
               <p className="text-blue-400 font-black uppercase text-[10px] tracking-widest mb-2">Sports Central</p>
               <h3 className="font-black italic text-xl uppercase leading-tight mb-4">Inter-Department Finals start next week!</h3>
               <p className="text-slate-400 text-xs font-medium leading-relaxed mb-6">Make sure to carry your student ID card for verification at the venue.</p>
               <div className="w-12 h-1 bg-blue-600"></div>
            </div>
            <Trophy className="absolute -right-4 -bottom-4 text-white/5 group-hover:scale-110 transition-transform" size={120} />
          </div>
        </div>
      </div>
    </div>
  );
}