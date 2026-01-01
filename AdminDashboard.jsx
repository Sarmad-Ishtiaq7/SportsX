import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, PlusCircle, Settings, Trophy, Users, ChevronLeft,
  LogOut, Calendar, BarChart3, ShieldCheck
} from 'lucide-react';

// Sub-components
import UserAccountsView from './UserAccountsView';
import SystemSettingsView from './SystemSettingsView';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [view, setView] = useState('grid'); 
  const [stats, setStats] = useState({ totalEvents: 0, registrations: 0, totalUsers: 0 });
  const [allUsers, setAllUsers] = useState([]);

  const [adminSettings, setAdminSettings] = useState({
    universityName: 'University Sports Portal',
    contactEmail: 'admin@university.edu',
    allowRegistrations: true,
    maintenanceMode: false,
    resultsVisibility: 'public'
  });

  const [securityData, setSecurityData] = useState({
    currentUsername: 'admin',
    displayName: 'Super Admin',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    const isAdmin = localStorage.getItem('admin_session');
    if (isAdmin !== 'true') navigate('/admin-login');

    const events = JSON.parse(localStorage.getItem('university_events') || '[]');
    const registrations = JSON.parse(localStorage.getItem('all_registrations') || '[]');
    const users = JSON.parse(localStorage.getItem('users') || '[]'); 
    
    const savedSettings = JSON.parse(localStorage.getItem('admin_system_settings'));
    if (savedSettings) setAdminSettings(savedSettings);

    const savedAdmin = JSON.parse(localStorage.getItem('admin_credentials'));
    if (savedAdmin) {
      setSecurityData(prev => ({
        ...prev,
        currentUsername: savedAdmin.username,
        displayName: savedAdmin.displayName || 'Super Admin'
      }));
    }

    setAllUsers(users);
    setStats({
      totalEvents: events.length,
      registrations: registrations.length,
      totalUsers: users.length
    });
  }, [navigate, view]);

  const handleLogout = () => {
    localStorage.removeItem('admin_session');
    navigate('/admin-login');
  };

  const saveSettings = () => {
    if (securityData.newPassword) {
      if (securityData.newPassword !== securityData.confirmPassword) {
        alert("New passwords do not match!");
        return;
      }
    }
    localStorage.setItem('admin_system_settings', JSON.stringify(adminSettings));
    const updatedCreds = {
      username: securityData.currentUsername,
      displayName: securityData.displayName,
      password: securityData.newPassword || (JSON.parse(localStorage.getItem('admin_credentials'))?.password || 'admin123')
    };
    localStorage.setItem('admin_credentials', JSON.stringify(updatedCreds));
    alert("Settings and Admin Security updated successfully!");
    setSecurityData(prev => ({ ...prev, newPassword: '', confirmPassword: '' }));
    setView('grid');
  };

  const adminActions = [
    { title: "Create New Event", icon: <PlusCircle />, path: "/admin/create-event", color: "bg-blue-600" },
    { title: "Manage Events", icon: <Calendar />, path: "/admin/manage-events", color: "bg-purple-600" },
    { title: "Live Scores", icon: <BarChart3 />, path: "/admin/manage-scores", color: "bg-emerald-600" },
    { title: "User Accounts", icon: <ShieldCheck />, action: () => setView('users'), color: "bg-indigo-600" },
    { title: "Participant List", icon: <Users />, path: "/admin/participants", color: "bg-orange-600" },
    { title: "System Settings", icon: <Settings />, action: () => setView('settings'), color: "bg-slate-600" },
  ];

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto min-h-screen bg-slate-50/30">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          {view !== 'grid' ? (
            <button onClick={() => setView('grid')} className="flex items-center text-blue-600 font-black uppercase text-[10px] tracking-widest mb-2">
              <ChevronLeft size={14} /> Back to Dashboard
            </button>
          ) : (
            <button onClick={() => navigate('/')} className="flex items-center text-slate-500 hover:text-blue-600 font-bold mb-2 transition-colors group">
              <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back to Website
            </button>
          )}
          <h1 className="text-4xl font-black italic uppercase flex items-center gap-3 tracking-tighter">
            <LayoutDashboard className="text-blue-600" size={36} /> 
            Admin <span className="text-blue-600">
              {view === 'users' ? 'Users' : view === 'settings' ? 'Settings' : 'Portal'}
            </span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-black italic">
               {securityData.displayName.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-black italic uppercase leading-none">{securityData.displayName}</p>
              <p className="text-[10px] text-green-500 font-bold uppercase tracking-widest mt-1">Live</p>
            </div>
          </div>
          <button onClick={handleLogout} className="p-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm">
            <LogOut size={24} />
          </button>
        </div>
      </div>

      {view === 'grid' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {adminActions.map((action, index) => (
              <div 
                key={index} 
                onClick={action.action ? action.action : () => navigate(action.path)} 
                className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-100 hover:border-blue-600 cursor-pointer shadow-sm hover:shadow-xl transition-all group relative overflow-hidden"
              >
                <div className={`${action.color} w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg group-hover:scale-110 transition-transform relative z-10`}>
                  {React.cloneElement(action.icon, { size: 28 })}
                </div>
                <h2 className="text-xl font-black uppercase italic leading-tight relative z-10">{action.title}</h2>
                <p className="text-slate-400 text-xs font-bold mt-2 uppercase tracking-tight relative z-10">Manage {action.title}</p>
                <div className="absolute right-[-10px] bottom-[-10px] text-slate-50 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
                    {React.cloneElement(action.icon, { size: 120 })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-10">
                <Trophy size={150} />
            </div>
            <h3 className="text-lg font-bold mb-8 flex items-center gap-2 uppercase tracking-widest relative z-10">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              Live System Stats
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
              <StatBox label="Total Events" value={stats.totalEvents} />
              <StatBox label="Registrations" value={stats.registrations} />
              <StatBox label="Platform Users" value={stats.totalUsers} />
              <StatBox label="System Status" value="Online" />
            </div>
          </div>
        </>
      )}

      {view === 'users' && (
        <UserAccountsView 
          allUsers={allUsers} 
          setAllUsers={setAllUsers} 
          setStats={setStats} 
        />
      )}

      {view === 'settings' && (
        <SystemSettingsView 
          adminSettings={adminSettings}
          setAdminSettings={setAdminSettings}
          securityData={securityData}
          setSecurityData={setSecurityData}
          saveSettings={saveSettings}
          allUsers={allUsers}
        />
      )}
    </div>
  );
}

function StatBox({ label, value }) {
  return (
    <div>
      <p className="text-slate-500 text-[10px] uppercase font-black tracking-[0.2em]">{label}</p>
      <p className="text-4xl font-black italic mt-1 text-white">{value}</p>
    </div>
  );
}