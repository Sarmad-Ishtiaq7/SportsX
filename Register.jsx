import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Users, User, ShieldCheck, Plus, Trash2, 
  ChevronLeft, Building2, AlertCircle, CheckCircle2 
} from 'lucide-react';

export default function Register() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  
  // --- REFS FOR AUTO-FOCUS & SCROLLING ---
  const teamNameRef = useRef(null);
  const nameRef = useRef(null);
  const studentIdRef = useRef(null);

  const [eventDetails, setEventDetails] = useState(null);
  const [teamPlayers, setTeamPlayers] = useState(['']); 
  const [idError, setIdError] = useState(''); 
  const [errors, setErrors] = useState({}); 
  const [showSuccess, setShowSuccess] = useState(false); 
  
  const [formData, setFormData] = useState({
    name: '', 
    studentId: '',
    teamName: '', 
    department: '',
    sport: decodeURIComponent(id)
  });

  const departments = [
    "Computer Science", "Software Engineering", "Information Technology",
    "Business Administration", "Mechanical Engineering", "Electrical Engineering",
    "Civil Engineering", "Psychology", "Law", "Other"
  ];

  useEffect(() => {
    const allEvents = JSON.parse(localStorage.getItem('university_events') || '[]');
    const decodedId = decodeURIComponent(id);

    const currentEvent = allEvents.find(e => 
      String(e.id) === decodedId || e.name === decodedId || e.tournament === decodedId
    );
    
    if (!currentEvent || currentEvent.status !== 'Registration Open') {
      navigate('/events');
      return;
    }

    setEventDetails(currentEvent);
    setFormData(prev => ({ ...prev, sport: currentEvent.name }));
  }, [id, navigate]);

  // --- VALIDATION LOGIC WITH AUTO-FOCUS ---
  const validateForm = () => {
    const newErrors = {};

    // 1. Check Team Name (If it's a team event)
    if (eventDetails.type === 'Team' && !formData.teamName.trim()) {
      newErrors.teamName = true;
      teamNameRef.current?.focus();
      teamNameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } 
    // 2. Check Full Name
    else if (!formData.name.trim()) {
      newErrors.name = true;
      nameRef.current?.focus();
      nameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } 
    // 3. Check Student ID
    else if (!formData.studentId.trim()) {
      newErrors.studentId = true;
      studentIdRef.current?.focus();
      studentIdRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIdError(''); 
    
    if (!validateForm()) return;

    // Validate User ID against System Accounts
    const systemUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const userExists = systemUsers.some(u => String(u.studentId) === String(formData.studentId));
    
    if (!userExists) {
      setIdError('Invalid User ID. Account not found.');
      studentIdRef.current?.focus();
      return;
    }

    // Prevent Duplicate Registration
    const masterList = JSON.parse(localStorage.getItem('all_registrations') || '[]');
    const isAlreadyRegistered = masterList.some(reg => 
      String(reg.studentId) === String(formData.studentId) && String(reg.eventId) === String(eventDetails.id)
    );

    if (isAlreadyRegistered) {
      setIdError('User already registered for this tournament.');
      studentIdRef.current?.focus();
      return;
    }

    // Data Processing
    const isTeamGame = eventDetails.type === 'Team';
    const finalDisplayName = (isTeamGame ? formData.teamName : formData.name).toUpperCase();
    
    const finalRegistrationEntry = {
      ...formData,
      eventId: eventDetails.id, 
      id: `reg-${Date.now()}`,
      isTeam: isTeamGame,
      displayName: finalDisplayName, 
      players: isTeamGame ? teamPlayers.filter(p => p.trim() !== '') : [formData.name],
      registrationDate: new Date().toISOString() 
    };

    // Storage updates
    localStorage.setItem(`registrations_${eventDetails.id}`, JSON.stringify([
      ...JSON.parse(localStorage.getItem(`registrations_${eventDetails.id}`) || '[]'), 
      finalRegistrationEntry
    ]));
    localStorage.setItem('all_registrations', JSON.stringify([...masterList, finalRegistrationEntry]));

    // SHOW SUCCESS MODAL
    setShowSuccess(true);
    setTimeout(() => {
        navigate('/events');
    }, 2500);
  };

  if (!eventDetails) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 flex flex-col items-center justify-center relative font-sans">
      
      {/* --- SUCCESS MODAL OVERLAY --- */}
      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white rounded-[3.5rem] p-12 text-center shadow-2xl max-w-sm w-full animate-in zoom-in-95 duration-300 border border-white/20">
                <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                    <CheckCircle2 size={48} />
                </div>
                <h2 className="text-3xl font-black uppercase italic tracking-tighter text-slate-900 mb-2">Success!</h2>
                <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest leading-relaxed px-4">
                  Registration Locked. See you in the arena!
                </p>
            </div>
        </div>
      )}

      <div className="max-w-2xl w-full">
        <button onClick={() => navigate('/events')} className="flex items-center gap-2 text-slate-400 hover:text-blue-600 font-black uppercase text-[10px] mb-6 transition-all group">
          <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Events
        </button>

        <div className="bg-white rounded-[3.5rem] shadow-[0_40px_80px_-15px_rgba(0,0,0,0.1)] overflow-hidden border border-slate-100">
          <div className="bg-slate-900 p-12 text-white text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 blur-3xl rounded-full"></div>
            <h1 className="text-4xl font-black italic uppercase tracking-tighter leading-none mb-3 relative z-10">
               {eventDetails.tournament || eventDetails.name}
            </h1>
            <p className="text-blue-500 text-[10px] font-black uppercase tracking-[0.3em] relative z-10">Entry Form</p>
          </div>

          <form onSubmit={handleSubmit} className="p-10 md:p-14 space-y-8">
            {/* TEAM NAME */}
            <div className="space-y-3">
              <label className={`text-[10px] font-black uppercase ml-5 italic ${errors.teamName ? 'text-red-500' : 'text-blue-600'}`}>
                {eventDetails.type === 'Team' ? 'Team Name (Required)' : 'Team Name / Nickname (Optional)'}
              </label>
              <div className="relative">
                <Users className={`absolute left-5 top-1/2 -translate-y-1/2 ${errors.teamName ? 'text-red-500' : 'text-blue-600'}`} size={22} />
                <input 
                  ref={teamNameRef}
                  type="text" 
                  placeholder="e.g. TITANS XI" 
                  className={`w-full pl-14 p-6 rounded-[2rem] border-2 outline-none font-black italic uppercase transition-all tracking-tight ${
                    errors.teamName ? 'border-red-500 bg-red-50 focus:ring-4 ring-red-100' : 'border-blue-50 bg-blue-50/30 focus:border-blue-600'
                  }`}
                  value={formData.teamName}
                  onChange={(e) => {
                    setFormData({...formData, teamName: e.target.value});
                    if(errors.teamName) setErrors({...errors, teamName: false});
                  }} 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* FULL NAME */}
              <div className="space-y-3">
                <label className={`text-[10px] font-black uppercase ml-5 tracking-widest ${errors.name ? 'text-red-500' : 'text-slate-400'}`}>Full Name</label>
                <div className="relative">
                  <User className={`absolute left-5 top-1/2 -translate-y-1/2 ${errors.name ? 'text-red-500' : 'text-slate-400'}`} size={20} />
                  <input 
                    ref={nameRef}
                    type="text" 
                    placeholder="John Doe" 
                    className={`w-full pl-14 p-5 rounded-[1.8rem] border-2 outline-none font-bold transition-all ${
                        errors.name ? 'border-red-500 bg-red-50 focus:ring-4 ring-red-100' : 'border-transparent bg-slate-50 focus:border-blue-600'
                    }`}
                    value={formData.name}
                    onChange={(e) => {
                        setFormData({...formData, name: e.target.value});
                        if(errors.name) setErrors({...errors, name: false});
                    }} 
                  />
                </div>
              </div>

              {/* USER ID */}
              <div className="space-y-3">
                <label className={`text-[10px] font-black uppercase ml-5 tracking-widest ${idError || errors.studentId ? 'text-red-500' : 'text-slate-400'}`}>User ID</label>
                <div className="relative">
                  <ShieldCheck className={`absolute left-5 top-1/2 -translate-y-1/2 ${idError || errors.studentId ? 'text-red-500' : 'text-slate-400'}`} size={20} />
                  <input 
                    ref={studentIdRef}
                    type="text" 
                    placeholder="Enter ID" 
                    className={`w-full pl-14 p-5 rounded-[1.8rem] border-2 outline-none font-bold transition-all ${
                        idError || errors.studentId ? 'border-red-500 bg-red-50 focus:ring-4 ring-red-100' : 'border-transparent bg-slate-50 focus:border-blue-600'
                    }`}
                    value={formData.studentId}
                    onChange={(e) => {
                        setFormData({...formData, studentId: e.target.value});
                        setIdError('');
                        if(errors.studentId) setErrors({...errors, studentId: false});
                    }} 
                  />
                </div>
                {idError && <p className="text-[9px] text-red-500 font-black uppercase italic ml-5 flex items-center gap-1.5"><AlertCircle size={12}/> {idError}</p>}
              </div>
            </div>

            {/* DEPARTMENT */}
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-5">Select Department</label>
              <div className="relative">
                <Building2 className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <select 
                  className="w-full pl-14 p-5 bg-slate-50 rounded-[1.8rem] border-2 border-transparent focus:border-blue-600 outline-none font-bold appearance-none cursor-pointer"
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                >
                  <option value="">Choose your Faculty</option>
                  {departments.map((dept, i) => (
                    <option key={i} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* TEAM MEMBERS LIST */}
            {eventDetails.type === 'Team' && (
              <div className="space-y-5 pt-8 border-t border-slate-100">
                <div className="bg-slate-50 p-8 rounded-[2.5rem] space-y-4">
                   <div className="flex justify-between items-center px-2 mb-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Squad Roster</label>
                    {teamPlayers.length < (eventDetails.maxPlayers || 11) && (
                      <button type="button" onClick={() => setTeamPlayers([...teamPlayers, ''])} className="bg-white p-2.5 rounded-xl text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-slate-100">
                        <Plus size={18}/>
                      </button>
                    )}
                  </div>
                  {teamPlayers.map((player, index) => (
                    <div key={index} className="flex gap-3 group">
                      <input required type="text" placeholder={`Teammate #${index + 1}`} 
                        value={player}
                        className="flex-grow p-4 rounded-2xl border-2 border-white focus:border-blue-400 outline-none text-sm font-bold shadow-sm transition-all"
                        onChange={(e) => {
                            const updated = [...teamPlayers];
                            updated[index] = e.target.value;
                            setTeamPlayers(updated);
                        }} />
                      {index > 0 && (
                        <button type="button" onClick={() => setTeamPlayers(teamPlayers.filter((_, i) => i !== index))} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                          <Trash2 size={20}/>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button type="submit" className="w-full bg-blue-600 text-white p-7 rounded-[2.2rem] font-black uppercase italic hover:bg-slate-900 transition-all shadow-2xl shadow-blue-200 flex items-center justify-center gap-4 group active:scale-[0.98]">
              Confirm Arena Entry <Plus size={22} className="group-hover:rotate-90 transition-transform duration-500"/>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}