import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  User, Mail, School, Phone, Calendar, Award, Settings, LogOut, 
  Camera, CheckCircle2, Save, X, Lock, Trash2, KeyRound, Eye, EyeOff, Shield, Trophy, ChevronRight, Activity, Flame, Target, Zap
} from 'lucide-react';

export default function ProfilePage() {
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  
  const [isLoggedIn, setIsLoggedIn] = useState(false); 
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [profileImg, setProfileImg] = useState(null);
  const [showPass, setShowPass] = useState(false);
  
  const [user, setUser] = useState({
    name: "", email: "", studentId: "", department: "", phone: "", password: "", stats: []
  });

  const [userRegistrations, setUserRegistrations] = useState([]);
  const [userResults, setUserResults] = useState([]);
  const [winRatio, setWinRatio] = useState(0);
  const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });

  const syncUserStorage = (updatedUser) => {
    const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const updatedUsersList = allUsers.map(u => u.email === updatedUser.email ? updatedUser : u);
    localStorage.setItem('users', JSON.stringify(updatedUsersList));
    localStorage.setItem('current_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  useEffect(() => {
    const sessionUser = JSON.parse(localStorage.getItem('current_user'));
    const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const allRegistrations = JSON.parse(localStorage.getItem('all_registrations') || '[]');
    const liveSportsData = JSON.parse(localStorage.getItem('live_sports_data') || '[]');

    if (sessionUser) {
      const existingUser = allUsers.find(u => u.email === sessionUser.email);
      if (existingUser) {
        setIsLoggedIn(true);
        const myRegs = allRegistrations.filter(reg => reg.studentId === existingUser.studentId);
        setUserRegistrations(myRegs);

        const sportsLookup = new Map(liveSportsData.map(s => [s.id || s.name, s]));
        let totalWins = 0;
        let totalGames = 0;
        const myResults = [];

        myRegs.forEach(reg => {
          const sportData = sportsLookup.get(reg.eventId) || sportsLookup.get(reg.sport);
          if (sportData?.standings) {
            const myTeamStats = sportData.standings.find(t => t.team.trim().toUpperCase() === reg.teamName.trim().toUpperCase());
            if (myTeamStats) {
              const wins = Number(myTeamStats.wins) || 0;
              const losses = Number(myTeamStats.losses) || 0;
              totalWins += wins;
              totalGames += (wins + losses);
              myResults.push({
                sportId: sportData.id,
                sportName: sportData.name,
                teamName: reg.teamName,
                tournamentName: reg.tournamentName || "F2R2", 
                category: reg.sport, 
                wins, losses,
                rank: sportData.standings.indexOf(myTeamStats) + 1,
              });
            }
          }
        });

        setWinRatio(totalGames > 0 ? Math.round((totalWins / totalGames) * 100) : 0);
        setUserResults(myResults);
        setUser({
          ...existingUser,
          stats: [
            { label: "Matches Played", value: totalGames.toString(), icon: Activity, color: "text-blue-400", bg: "bg-blue-500/10" },
            { label: "Victories", value: totalWins.toString(), icon: Trophy, color: "text-yellow-400", bg: "bg-yellow-500/10" },
            { label: "Win Rate", value: `${totalGames > 0 ? Math.round((totalWins/totalGames)*100) : 0}%`, icon: Target, color: "text-emerald-400", bg: "bg-emerald-500/10" },
            { label: "Tournaments", value: myRegs.length.toString(), icon: Zap, color: "text-purple-400", bg: "bg-purple-500/10" },
          ]
        });
        if (existingUser.profileImg) setProfileImg(existingUser.profileImg);
      } else {
        handleLogout();
      }
    }
  }, []);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImg(reader.result);
        syncUserStorage({ ...user, profileImg: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUser(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    syncUserStorage(user);
    setIsEditing(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('current_user');
    setIsLoggedIn(false);
    navigate('/login-student');
  };

  const handleDeleteAccount = () => {
    if (window.confirm("FATAL ACTION: This will erase all sports data. Proceed?")) {
      const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
      localStorage.setItem('users', JSON.stringify(allUsers.filter(u => u.email !== user.email)));
      localStorage.removeItem('current_user');
      navigate('/login-student');
    }
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (passwords.current !== user.password) return alert("Security Key Incorrect");
    if (passwords.new !== passwords.confirm) return alert("Key Mismatch");
    syncUserStorage({ ...user, password: passwords.new });
    setShowPasswordModal(false);
    setPasswords({ current: "", new: "", confirm: "" });
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 border-2 border-white/5 p-10 rounded-[48px] text-center shadow-2xl">
          <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20">
            <Shield className="text-red-500" size={32} />
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter text-white mb-2">Restricted Area</h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-8">Athlete Credentials Required</p>
          <Link to="/login-student" className="block w-full bg-white text-black py-4 rounded-2xl font-black uppercase italic hover:bg-blue-500 hover:text-white transition-all">Sign In</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05070a] text-slate-200 font-sans pb-20 overflow-x-hidden">
      {/* Background FX */}
      <div className="fixed top-0 left-0 w-full h-full -z-10">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 blur-[150px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/10 blur-[150px] rounded-full -translate-x-1/2 translate-y-1/2"></div>
      </div>

      <div className="max-w-7xl mx-auto pt-10 px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* HEADER BAR */}
        <div className="flex justify-between items-center bg-slate-900/40 border border-white/5 p-4 rounded-3xl backdrop-blur-xl">
            <div className="flex items-center gap-3 px-4">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_10px_#3b82f6]"></div>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                  System Active // User DashBoard
                </span>
            </div>
            <div className="flex gap-2">
                <button onClick={handleLogout} className="group flex items-center gap-2 px-4 py-2 hover:bg-red-500/10 rounded-xl transition-all border border-transparent hover:border-red-500/20">
                    <LogOut size={16} className="text-slate-500 group-hover:text-red-500" />
                    <span className="text-[10px] font-black uppercase text-slate-500 group-hover:text-red-500">Disconnect</span>
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* PROFILE LEFT PANEL */}
          <div className="lg:col-span-4 space-y-8">
            <div className="relative bg-slate-900 border border-white/5 rounded-[48px] p-8 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-600/20 to-transparent"></div>
                
                <div className="relative flex flex-col items-center">
                    <div className="relative mb-6">
                        <div className="w-44 h-44 rounded-[40px] border-4 border-slate-800 p-2 bg-slate-900 shadow-2xl rotate-3 group-hover:rotate-0 transition-transform duration-500">
                            <div className="w-full h-full rounded-[28px] overflow-hidden bg-slate-800 flex items-center justify-center relative">
                                {profileImg ? <img src={profileImg} className="w-full h-full object-cover" /> : <User size={60} className="text-slate-600" />}
                                <button onClick={() => fileInputRef.current.click()} className="absolute inset-0 bg-blue-600/90 flex flex-col items-center justify-center opacity-0 hover:opacity-100 transition-all cursor-pointer backdrop-blur-sm">
                                    <Camera className="mb-1" size={24} />
                                    <span className="text-[8px] font-black uppercase">Upload</span>
                                </button>
                                <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                            </div>
                        </div>
                        <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center border-4 border-slate-900 shadow-xl">
                            <Award size={20} className="text-white" />
                        </div>
                    </div>

                    <div className="text-center space-y-2">
                        {isEditing ? (
                            <input name="name" value={user.name} onChange={handleInputChange} className="bg-white/5 border border-blue-500/50 text-2xl font-black uppercase italic rounded-xl px-4 py-2 text-center w-full" />
                        ) : (
                            <h2 className="text-3xl font-black uppercase italic tracking-tighter leading-none">{user.name}</h2>
                        )}
                        
                        <div className="flex items-center justify-center gap-2">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">User ID:</span>
                            <p className="text-blue-500 font-black text-xs tracking-widest uppercase">{user.studentId}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 w-full mt-8">
                        <button onClick={isEditing ? handleSave : () => setIsEditing(true)} className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 py-3 rounded-2xl transition-all">
                            {isEditing ? <Save size={16} className="text-emerald-500" /> : <Settings size={16} />}
                            <span className="text-[10px] font-black uppercase">{isEditing ? 'Save' : 'Edit'}</span>
                        </button>
                        <button onClick={() => setShowPasswordModal(true)} className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 py-3 rounded-2xl transition-all">
                            <KeyRound size={16} />
                            <span className="text-[10px] font-black uppercase">Security</span>
                        </button>
                    </div>
                </div>

                {/* Performance Meter */}
                <div className="mt-10 pt-10 border-t border-white/5">
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Efficiency</span>
                        <span className="text-xl font-black italic text-emerald-400">{winRatio}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-600 to-emerald-400 rounded-full" style={{ width: `${winRatio}%` }}></div>
                    </div>
                </div>
            </div>

            {/* OPERATIVE BIOMETRICS */}
            <div className="bg-slate-900 border border-white/5 rounded-[40px] p-8">
                <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] mb-6 flex items-center gap-2">
                    <Shield size={14} className="text-blue-500" /> Operative Biometrics
                </h3>
                <div className="space-y-6">
                    {[
                        { icon: School, label: "Division / Dept", value: user.department, name: "department" },
                        { icon: Phone, label: "Secure Comm-Link", value: user.phone, name: "phone" },
                        { icon: Mail, label: "Auth Signature / Email", value: user.email, name: "email", locked: true },
                    ].map((item, i) => (
                        <div key={i} className="group">
                            <p className="text-[9px] font-black uppercase text-slate-500 mb-1 tracking-widest">{item.label}</p>
                            {isEditing && !item.locked ? (
                                <input name={item.name} value={item.value} onChange={handleInputChange} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none" />
                            ) : (
                                <p className="text-sm font-bold text-slate-300 truncate group-hover:text-blue-400 transition-colors">{item.value}</p>
                            )}
                        </div>
                    ))}
                </div>
            </div>
            
            <button onClick={handleDeleteAccount} className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-red-500/40 hover:text-red-500 hover:bg-red-500/5 rounded-2xl border border-dashed border-red-500/10 transition-all">
                DELETE ACCOUNT
            </button>
          </div>

          {/* MAIN CONTENT RIGHT */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* STATS TILES */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {user.stats.map((stat, i) => (
                    <div key={i} className="bg-slate-900 border border-white/5 p-5 rounded-[32px] hover:border-blue-500/30 transition-all group">
                        <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                            <stat.icon size={20} />
                        </div>
                        <p className="text-[9px] font-black uppercase text-slate-500 mb-1 tracking-widest">{stat.label}</p>
                        <p className="text-2xl font-black italic">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* SQUAD PERFORMANCE LOG */}
            <div className="bg-slate-900 border border-white/5 rounded-[48px] p-8 relative overflow-hidden">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-xl font-black uppercase italic tracking-tighter">SQUAD PERFORMANCE LOG</h3>
                    <div className="flex gap-2">
                        <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[8px] font-black text-emerald-500 uppercase tracking-widest">Live Stats</div>
                    </div>
                </div>

                <div className="space-y-4">
                    {userResults.length > 0 ? userResults.map((result, idx) => (
                        <div key={idx} className="group relative bg-white/2 hover:bg-white/5 border border-white/5 hover:border-blue-500/40 rounded-3xl p-6 transition-all cursor-pointer" 
                             onClick={() => navigate(`/results/${encodeURIComponent(result.sportId || result.sportName)}`, { state: { from: 'profile' } })}>
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-800 border border-white/10 group-hover:border-blue-500 transition-colors`}>
                                        {result.rank === 1 ? <Trophy className="text-yellow-500" size={24} /> : <Activity className="text-blue-500" size={24} />}
                                    </div>
                                    <div>
                                        <h4 className="font-black text-xl uppercase italic group-hover:text-blue-400 transition-colors leading-none">{result.tournamentName}</h4>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase mt-1 tracking-widest">{result.category} // Team {result.teamName}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6 pl-14 md:pl-0">
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Ranked</p>
                                        <p className="text-xl font-black italic text-white leading-none">#{result.rank}</p>
                                    </div>
                                    <div className="h-10 w-px bg-white/10"></div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Win/Loss</p>
                                        <p className="text-xl font-black italic text-blue-500 leading-none">{result.wins}W - {result.losses}L</p>
                                    </div>
                                    <ChevronRight className="text-slate-700 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" size={20} />
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="py-20 text-center bg-white/2 border border-dashed border-white/10 rounded-[40px]">
                            <Flame className="mx-auto text-slate-800 mb-4" size={40} />
                            <p className="text-[10px] font-black uppercase text-slate-600 tracking-widest">PERFORMANCE HISTORY: ZERO RECORDS DETECTED</p>
                        </div>
                    )}
                </div>
            </div>

            {/* REGISTERED EVENTS */}
            <div className="bg-slate-900 border border-white/5 rounded-[48px] p-8">
                <h3 className="text-xl font-black uppercase italic tracking-tighter mb-8">Registered Events</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {userRegistrations.length > 0 ? userRegistrations.map((reg) => (
                        <div key={reg.id} className="p-6 bg-white/2 rounded-[32px] border border-white/5 hover:border-emerald-500/40 transition-all flex justify-between items-center group cursor-pointer" 
                             onClick={() => navigate(`/events/${encodeURIComponent(reg.sport)}`, { state: { from: 'profile' } })}>
                            <div>
                                <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1 flex items-center gap-2">
                                    <CheckCircle2 size={12} /> Confirmed
                                </p>
                                <h4 className="font-black text-xl uppercase italic group-hover:text-white transition-colors leading-none">{reg.sport}</h4>
                                <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Tournament ID: {reg.tournamentName || "F2R2"}</p>
                            </div>
                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                                <Zap size={20} />
                            </div>
                        </div>
                    )) : (
                        <div className="col-span-2 py-10 text-center border border-dashed border-white/10 rounded-[32px]">
                            <p className="text-xs font-black uppercase text-slate-600 tracking-widest">No Active Registrations</p>
                        </div>
                    )}
                </div>
            </div>

          </div>
        </div>
      </div>

      {/* OVERLAY MODAL */}
      {showPasswordModal && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] flex items-center justify-center p-6">
            <div className="bg-slate-900 border border-white/10 w-full max-w-md rounded-[48px] p-10 shadow-2xl animate-in zoom-in duration-300">
              <div className="flex justify-between items-center mb-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600/20 rounded-xl flex items-center justify-center text-blue-500">
                        <Lock size={20} />
                    </div>
                    <h3 className="text-2xl font-black uppercase italic">Security Update</h3>
                </div>
                <button onClick={()=>setShowPasswordModal(false)} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors"><X size={20}/></button>
              </div>
              <form onSubmit={handleChangePassword} className="space-y-6">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2 block ml-1">Current Protocol</label>
                  <div className="relative">
                    <input type={showPass ? "text" : "password"} required className="w-full bg-slate-950 border border-white/10 rounded-2xl p-4 text-white focus:border-blue-500 outline-none transition-all" value={passwords.current} onChange={(e)=>setPasswords({...passwords, current: e.target.value})} />
                    <button type="button" onClick={()=>setShowPass(!showPass)} className="absolute right-4 top-4.5 text-slate-600">{showPass ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
                  </div>
                </div>
                {['new', 'confirm'].map((type) => (
                  <div key={type}>
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2 block ml-1">{type === 'new' ? 'New Protocol' : 'Verify Protocol'}</label>
                    <input type="password" required className="w-full bg-slate-950 border border-white/10 rounded-2xl p-4 text-white focus:border-blue-500 outline-none transition-all" value={passwords[type]} onChange={(e)=>setPasswords({...passwords, [type]: e.target.value})} />
                  </div>
                ))}
                <button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase italic mt-4 hover:bg-blue-500 transition-all shadow-[0_10px_30px_rgba(37,99,235,0.3)]">Update Access Key</button>
              </form>
            </div>
          </div>
        )}
    </div>
  );
}