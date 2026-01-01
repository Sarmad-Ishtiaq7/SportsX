import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Image as ImageIcon, Trophy, Calendar, X, MapPin, Hash, Users, ShieldCheck, Edit3, User } from 'lucide-react';

export default function CreateEvent() {
  const navigate = useNavigate();
  const [preview, setPreview] = useState(null);
  const [isOtherSport, setIsOtherSport] = useState(false);
  
  const [eventData, setEventData] = useState({
    name: '',         // The Sport (e.g., Football)
    tournament: '',     // THE CARD TITLE (e.g., Winter Cup)
    type: 'Team',       // Team or Individual
    maxPlayers: 11,     // Players per team
    maxParticipants: 16,// Total slots (Teams or Solos)
    date: '',
    location: '',
    image: '',
    rules: ''
  });

  const sportOptions = ["Football", "Cricket", "Basketball", "Badminton", "Table Tennis", "Volleyball", "Chess", "E-Sports", "Other"];

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
        setEventData({ ...eventData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSportChange = (val) => {
    if (val === "Other") {
      setIsOtherSport(true);
      setEventData({ ...eventData, name: '' });
    } else {
      setIsOtherSport(false);
      setEventData({ ...eventData, name: val });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const eventId = `event-${Date.now()}`;
    
    const finalEvent = { 
      ...eventData, 
      id: eventId,
      status: 'Registration Open',
      currentParticipants: 0,
      displayName: eventData.tournament, 
      sportCategory: eventData.name      
    };

    const existingEvents = JSON.parse(localStorage.getItem('university_events') || '[]');
    localStorage.setItem('university_events', JSON.stringify([...existingEvents, finalEvent]));

    const existingScores = JSON.parse(localStorage.getItem('live_sports_data') || '[]');
    localStorage.setItem('live_sports_data', JSON.stringify([...existingScores, {
      id: eventId,
      name: eventData.name,
      tournament: eventData.tournament,
      rules: eventData.rules,
      participantType: eventData.type,
      standings: [],
      matches: []
    }]));

    alert(`Event "${eventData.tournament}" is live!`);
    
    setEventData({
        name: '', tournament: '', type: 'Team', maxPlayers: 11, maxParticipants: 16,
        date: '', location: '', image: '', rules: ''
    });
    setPreview(null);
    e.target.reset();
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        {/* Updated Back Button to match Dashboard style */}
        <button 
          onClick={() => navigate('/admin-dashboard')} 
          className="flex items-center text-slate-500 mb-6 font-bold hover:text-blue-600 transition-colors"
        >
          <ChevronLeft size={20} /> Back to Dashboard
        </button>

        <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100">
          
          {/* HEADER PREVIEW */}
          <div className="bg-slate-900 p-10 text-white text-center">
            <h1 className="text-4xl font-black italic uppercase tracking-tighter leading-tight mb-1">
              {eventData.tournament || "TOURNAMENT NAME"}
            </h1>
            <p className="text-blue-500 font-bold text-[10px] uppercase tracking-[0.3em]">
              {eventData.name || "Sport Category"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {/* IMAGE UPLOAD */}
            <div className="border-4 border-dashed border-slate-100 rounded-[2rem] p-4 bg-slate-50/50">
              {preview ? (
                <div className="relative h-40 rounded-2xl overflow-hidden">
                  <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => setPreview(null)} className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full"><X size={14}/></button>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center py-6">
                  <ImageIcon className="text-blue-600 mb-2" size={30} />
                  <span className="text-[10px] font-black uppercase text-slate-400">Tournament Banner</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                </label>
              )}
            </div>

            {/* EVENT NAME & SPORT */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={18} />
                <input required type="text" placeholder="Tournament Title" 
                  className="w-full pl-12 p-4 bg-blue-50/50 rounded-2xl border-2 border-transparent focus:border-blue-600 outline-none font-black text-blue-900 uppercase italic shadow-inner"
                  value={eventData.tournament}
                  onChange={(e) => setEventData({...eventData, tournament: e.target.value})} />
              </div>

              <div className="relative">
                <Trophy className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <select required className="w-full pl-12 p-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-blue-600 outline-none font-bold appearance-none cursor-pointer"
                  onChange={(e) => handleSportChange(e.target.value)}>
                  <option value="">Select Sport...</option>
                  {sportOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
            </div>

            {isOtherSport && (
              <div className="relative animate-in slide-in-from-top-2">
                <Edit3 className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={18} />
                <input required type="text" placeholder="Custom Sport Name" 
                  className="w-full pl-12 p-4 bg-blue-50/50 rounded-2xl border-2 border-blue-200 outline-none font-black uppercase"
                  value={eventData.name}
                  onChange={(e) => setEventData({...eventData, name: e.target.value})} />
              </div>
            )}

            {/* TYPE & LIMITS */}
            <div className="bg-slate-900 p-6 rounded-[2.5rem] space-y-4 shadow-xl">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-500 ml-2 italic">Format</label>
                  <div className="flex bg-slate-800 p-1 rounded-xl">
                    <button type="button" onClick={() => setEventData({...eventData, type: 'Individual'})}
                      className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${eventData.type === 'Individual' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>
                      Solo
                    </button>
                    <button type="button" onClick={() => setEventData({...eventData, type: 'Team'})}
                      className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${eventData.type === 'Team' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>
                      Team
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-500 ml-2 italic">Slot Limit</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500" size={14} />
                    <input type="number" placeholder="Total Slots" 
                      className="w-full pl-9 p-3 bg-slate-800 rounded-xl border-none outline-none font-black text-blue-400 text-xs"
                      value={eventData.maxParticipants} onChange={(e) => setEventData({...eventData, maxParticipants: e.target.value})} />
                  </div>
                </div>
              </div>

              {eventData.type === 'Team' && (
                <div className="space-y-1 animate-in zoom-in-95 duration-200">
                  <label className="text-[9px] font-black uppercase text-slate-500 ml-2 italic">Players Per Team</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500" size={14} />
                    <input type="number" placeholder="e.g. 11" 
                      className="w-full pl-9 p-3 bg-slate-800 rounded-xl border-none outline-none font-black text-blue-400 text-xs"
                      value={eventData.maxPlayers} onChange={(e) => setEventData({...eventData, maxPlayers: e.target.value})} />
                  </div>
                </div>
              )}
            </div>

            {/* RULES & DATE */}
            <div className="grid grid-cols-2 gap-4">
              <input required type="date" className="p-4 bg-slate-50 rounded-2xl outline-none font-bold text-xs"
                value={eventData.date}
                onChange={(e) => setEventData({...eventData, date: e.target.value})} />
              <input required type="text" placeholder="Venue" className="p-4 bg-slate-50 rounded-2xl outline-none font-bold text-xs"
                value={eventData.location}
                onChange={(e) => setEventData({...eventData, location: e.target.value})} />
            </div>

            <textarea required rows="3" placeholder="Tournament Rules..." 
              className="w-full p-5 bg-slate-50 rounded-[2rem] border-none outline-none font-bold text-sm shadow-inner resize-none"
              value={eventData.rules}
              onChange={(e) => setEventData({...eventData, rules: e.target.value})} />

            <button type="submit" className="w-full bg-blue-600 text-white p-6 rounded-[2.2rem] font-black uppercase italic hover:bg-slate-900 transition-all shadow-xl shadow-blue-100">
              Launch Tournament
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}