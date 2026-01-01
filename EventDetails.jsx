import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { 
  MapPin, Calendar, Trophy, ChevronLeft, X, Users, 
  ShieldCheck, Search, Filter, User, ChevronRight, Activity, Flame, Users2, ArrowRight
} from 'lucide-react';

export default function EventsManager() {
  // --- STATE MANAGEMENT ---
  const [activeEvents, setActiveEvents] = useState([]); 
  const [selectedEvent, setSelectedEvent] = useState(null); 
  const [registeredPlayers, setRegisteredPlayers] = useState([]); 
  const [searchTerm, setSearchTerm] = useState(''); 
  const [selectedCategory, setSelectedCategory] = useState('All'); 
  const [isFilterOpen, setIsFilterOpen] = useState(false); // Controls the custom menu

  const navigate = useNavigate();
  const { id: urlId } = useParams(); 
  const filterRef = useRef(null); // Detects clicks outside to close menu

  // --- INITIAL DATA LOAD ---
  useEffect(() => {
    const savedEvents = JSON.parse(localStorage.getItem('university_events') || '[]');
    setActiveEvents(savedEvents);
  }, []);

  // CLOSE DROPDOWN WHEN CLICKING OUTSIDE
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // --- SEARCH & FILTER LOGIC ---
  const filteredEvents = activeEvents.filter(event => {
    const matchesSearch = 
      event.tournament?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      event.name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (selectedCategory === 'All') return matchesSearch;
    
    const standardCategories = [
      'Cricket', 'Football', 'Basket Ball', 'Volley Ball', 
      'Table Tennis', 'Chess', 'Badminton', 'E-Sports'
    ];

    if (selectedCategory === 'Others') {
      return matchesSearch && !standardCategories.includes(event.name);
    }

    return matchesSearch && event.name === selectedCategory;
  });

  const handleOpenDetails = (event) => {
    setSelectedEvent(event);
    const registrations = JSON.parse(localStorage.getItem(`registrations_${event.id}`) || '[]');
    setRegisteredPlayers(registrations);
  };

  // --- DETAILED ATHLETE / TEAM LIST VIEW ---
  if (urlId) {
    const allRegs = JSON.parse(localStorage.getItem('all_registrations') || '[]');
    const currentEventConfig = activeEvents.find(e => String(e.id) === String(urlId));
    
    const displayEventName = currentEventConfig?.tournament || currentEventConfig?.name || decodeURIComponent(urlId);
    const teamSports = ['Cricket', 'Football', 'Basket Ball', 'Volley Ball'];
    const isTeamBased = currentEventConfig?.isTeam || teamSports.includes(currentEventConfig?.name);

    const participants = allRegs.filter(reg => {
        const registrationEventId = String(reg.eventId);
        const targetId = String(urlId);
        return registrationEventId === targetId || (reg.sport?.toLowerCase() === decodeURIComponent(targetId).toLowerCase());
    });

    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-5xl mx-auto p-4 md:p-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <button onClick={() => navigate('/events')} className="flex items-center text-slate-500 mb-8 font-bold hover:text-blue-600 active:scale-90 transition-all uppercase text-[10px] tracking-widest group">
            <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back to Events
          </button>

          <div className="bg-slate-900 rounded-[2.5rem] md:rounded-[3rem] shadow-2xl overflow-hidden border border-white/5 text-white">
            <div className="bg-gradient-to-br from-slate-900 to-blue-900/30 p-8 md:p-10 border-b border-white/5 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[80px] rounded-full"></div>
              <h1 className="text-2xl md:text-4xl font-black italic uppercase tracking-tighter relative z-10 leading-tight">
                {displayEventName} <br className="md:hidden" />
                <span className="text-blue-500 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                    {isTeamBased ? ' Registered Teams' : ' Registered Athletes'}
                </span>
              </h1>
              <p className="text-slate-400 font-bold text-[10px] md:text-xs uppercase tracking-widest mt-4 flex items-center gap-2 relative z-10">
                {isTeamBased ? <Users2 size={14} className="text-blue-500" /> : <Users size={14} className="text-blue-500" />} 
                Total Entry Count: {participants.length}
              </p>
            </div>

            <div className="p-6 md:p-10">
              {participants.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {participants.map((player, idx) => (
                    <div key={idx} className="bg-white/5 p-5 rounded-2xl border border-white/5 hover:border-blue-500/50 active:bg-white/10 transition-all group flex items-center justify-between animate-in fade-in slide-in-from-right-4" style={{ animationDelay: `${idx * 50}ms` }}>
                      <div className="flex items-center space-x-4">
                        <div className="bg-blue-600/20 p-3 rounded-xl text-blue-500 border border-blue-500/20">
                            {isTeamBased ? <Trophy size={20}/> : <User size={20}/>}
                        </div>
                        <div>
                          <p className="font-black text-white uppercase italic tracking-tight text-sm md:text-base">
                            {isTeamBased ? (player.teamName || 'Independent Squad') : (player.name || player.playerName)}
                          </p>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                            {isTeamBased ? `Captain: ${player.name}` : (player.department || player.studentId)}
                          </p>
                        </div>
                      </div>
                      <ChevronRight size={18} className="text-slate-700 group-hover:text-blue-500 transition-colors" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-white/5 rounded-[2rem] border-2 border-dashed border-white/5">
                  <p className="text-slate-500 font-black uppercase italic tracking-widest text-xs md:text-sm">No registrations recorded for this arena</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      
      {/* SECTION 1: HERO */}
      <section className="relative max-w-7xl mx-auto my-6 md:my-12 bg-slate-900 border border-white/10 rounded-[2.5rem] md:rounded-[4rem] overflow-hidden pt-16 pb-14 px-6 md:px-12 shadow-2xl text-white group/hero">
        {/* ENHANCED GLOW EFFECTS */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,_var(--tw-gradient-stops))] from-blue-600/20 via-transparent to-transparent -z-10 animate-pulse"></div>
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-600/20 blur-[120px] rounded-full mix-blend-screen animate-blob"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-900/30 blur-[120px] rounded-full mix-blend-screen animate-blob animation-delay-2000"></div>
        
        <div className="flex flex-col items-center text-center mb-12 relative z-10">
          <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-blue-600/10 border border-blue-500/30 text-blue-400 text-[10px] font-black uppercase tracking-[0.3em] mb-6 shadow-[0_0_20px_rgba(37,99,235,0.2)]">
            <Flame size={12} className="animate-bounce text-orange-500" /> The Arena is Waiting
          </div>
          <h1 className="text-3xl md:text-6xl font-black italic uppercase tracking-tighter leading-none mb-6 drop-shadow-2xl">
            FORGE YOUR <span className="text-blue-600 drop-shadow-[0_0_25px_rgba(37,99,235,0.6)]">LEGACY</span>
          </h1>
          <p className="max-w-2xl text-slate-400 font-bold text-[9px] md:text-xs leading-relaxed italic uppercase tracking-wider">
            Unleash your skill in the ultimate university sports arena. <br className="hidden md:block"/> 
            Join live tournaments and claim your victory.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 md:gap-6 max-w-4xl mx-auto relative z-10">
          {[
            { label: 'Active Events', val: activeEvents.length, icon: Activity },
            { label: 'Categories', val: '10+', icon: Trophy },
            { label: 'Live Arenas', val: 'Online', icon: MapPin },
          ].map((stat, i) => (
            <div key={i} className="group/stat aspect-square md:aspect-auto p-2 md:p-5 bg-white/5 border border-white/5 rounded-2xl md:rounded-[2rem] flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-4 transition-all duration-500 hover:bg-white/10 hover:border-blue-500/50 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4),0_0_20px_rgba(37,99,235,0.1)] cursor-default overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500/10 to-transparent -translate-x-full group-hover/stat:animate-[shimmer_2s_infinite] pointer-events-none"></div>
              
              <div className="p-2 md:p-3 bg-blue-600/20 rounded-lg md:rounded-xl text-blue-500 group-hover/stat:bg-blue-600 group-hover/stat:text-white transition-all duration-500 group-hover/stat:scale-110 group-hover/stat:shadow-[0_0_15px_rgba(37,99,235,0.5)]">
                <stat.icon className="w-4 h-4 md:w-5 md:h-5" />
              </div>
              <div className="text-center md:text-left">
                <p className="text-[7px] md:text-[9px] font-black uppercase text-slate-500 tracking-tighter md:tracking-widest group-hover/stat:text-blue-400 transition-colors">{stat.label}</p>
                <p className="text-[10px] md:text-lg font-black italic text-white leading-none group-hover/stat:scale-105 origin-left transition-transform">{stat.val}</p>
              </div>
            </div>
            
          ))}
        </div>
      </section>

      {/* SECTION 2: SEARCH & CUSTOM FILTER */}
      <section className="max-w-4xl mx-auto my-10 md:my-20 px-6">
        <div className="p-4 md:p-5 bg-slate-900 border border-white/10 rounded-[2rem] md:rounded-full shadow-2xl">
          <div className="flex flex-col md:flex-row items-center gap-4">
            
            <div className="relative flex-grow group w-full">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="text"
                placeholder="SEARCH TOURNAMENT..."
                className="pl-16 pr-8 py-5 bg-slate-950 border border-white/5 rounded-2xl md:rounded-full text-[11px] md:text-[12px] font-black uppercase italic w-full outline-none focus:border-blue-500/50 text-white placeholder:text-slate-700 transition-all shadow-inner"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="relative w-full md:w-72" ref={filterRef}>
              <Filter className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 z-10" size={18} />
              <div 
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="pl-16 pr-12 py-5 bg-slate-950 border border-white/5 rounded-2xl md:rounded-full text-[11px] md:text-[12px] font-black uppercase italic text-white cursor-pointer flex items-center justify-between transition-all hover:border-blue-500/30 shadow-inner"
              >
                <span className="truncate">{selectedCategory === 'All' ? 'ALL SPORTS' : selectedCategory}</span>
                <ChevronRight size={16} className={`transition-transform duration-300 text-slate-500 ${isFilterOpen ? 'rotate-90 text-blue-500' : ''}`} />
              </div>

              {isFilterOpen && (
                <div className="absolute top-full left-0 w-full mt-3 bg-slate-950 border border-white/10 rounded-[2rem] overflow-hidden z-[110] shadow-[0_20px_50px_rgba(0,0,0,0.7)] animate-in fade-in zoom-in-95 duration-200">
                  <div className="max-h-64 overflow-y-auto scrollbar-hide">
                    {['All', 'Cricket', 'Football', 'Basket Ball', 'Volley Ball', 'Table Tennis', 'Chess', 'Badminton', 'E-Sports', 'Others'].map((cat) => (
                      <div 
                        key={cat}
                        onClick={() => {
                          setSelectedCategory(cat);
                          setIsFilterOpen(false);
                        }}
                        className={`px-8 py-4 text-[10px] font-black uppercase italic transition-all border-b border-white/5 last:border-0 cursor-pointer ${
                          selectedCategory === cat ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-blue-400'
                        }`}
                      >
                        {cat === 'All' ? 'ALL SPORTS' : cat}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: EVENTS GRID */}
      <div className="max-w-[95rem] mx-auto px-4 mb-20">
        <div className="bg-slate-950 py-16 md:py-24 relative overflow-hidden rounded-[3rem] md:rounded-[5rem] border border-white/5 shadow-[0_0_60px_rgba(37,99,235,0.1)]">
          {/* ADDED GLOWING EFFECT TO THE SECTION BACKGROUND */}
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(37,99,235,0.05)_0%,transparent_70%)] pointer-events-none"></div>
          
          <section className="relative z-10 max-w-7xl mx-auto px-6 md:px-10">
            <div className="mb-12 flex flex-col md:flex-row justify-between items-end">
                <div className="text-center md:text-left">
                   <h2 className="text-3xl md:text-6xl font-black italic uppercase tracking-tighter text-white mb-2">
                     COMMAND THE <span className="text-blue-600 drop-shadow-[0_0_15px_rgba(37,99,235,0.4)]">STADIUM</span>
                   </h2>
                   <p className="text-slate-400 font-bold text-[9px] md:text-xs italic uppercase tracking-widest max-w-xl mb-4">
                     Fortune favors the bold. Select your discipline, rally your squad, and claim your place among the legends.
                   </p>
                   <div className="h-1 w-20 bg-blue-600 mb-6 mx-auto md:mx-0 shadow-[0_0_15px_rgba(37,99,235,0.5)]"></div>
                </div>

                {/* REPHRASED EVENT COUNTER IN RIGHT CORNER */}
                <div className="hidden md:block text-right mb-6">
                    <p className="text-blue-500 font-black italic uppercase text-[10px] tracking-widest">Active Events</p>
                    <h4 className="text-white text-3xl font-black italic uppercase tracking-tighter">
                      {filteredEvents.length} <span className="text-slate-600"></span>
                    </h4>
                </div>
            </div>

            {filteredEvents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredEvents.map((event, index) => {
                  const currentRegs = JSON.parse(localStorage.getItem(`registrations_${event.id}`) || '[]').length;
                  const isFull = currentRegs >= (event.maxParticipants || 16);
                  const canRegister = event.status === 'Registration Open' && !isFull;

                  return (
                    <div key={index} className="bg-slate-900/50 backdrop-blur-md rounded-[3rem] overflow-hidden border border-white/5 group flex flex-col h-full transition-all duration-500 hover:border-blue-500/40 hover:-translate-y-2">
                      <div className="h-52 w-full relative overflow-hidden bg-slate-800">
                        {event.image ? (
                          <img src={event.image} alt={event.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-all duration-700" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-700 bg-slate-950"><Trophy size={50} /></div>
                        )}
                        <div className="absolute top-6 left-6">
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border backdrop-blur-md ${
                            event.status === 'Registration Open' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'
                          }`}>
                            {event.status || 'Upcoming'}
                          </span>
                        </div>
                      </div>

                      <div className="p-8 flex flex-col flex-grow text-white">
                        <p className="text-blue-500 font-black uppercase text-[10px] mb-2">{event.name}</p>
                        <h3 className="text-2xl font-black uppercase italic text-white leading-tight mb-6">{event.tournament || event.name}</h3>

                        <div className="space-y-3 mb-8 border-t border-white/5 pt-6">
                          <div className="flex items-center gap-3 text-slate-400 font-bold text-[10px] uppercase">
                            <MapPin size={16} className="text-blue-500" /> {event.location || 'Venue TBA'}
                          </div>
                          <div className="flex items-center gap-3 text-slate-400 font-bold text-[10px] uppercase">
                            <Calendar size={16} className="text-blue-500" /> {event.date || 'Date TBA'}
                          </div>
                        </div>

                        <div className="mt-auto space-y-4">
                          <button onClick={() => handleOpenDetails(event)} className="w-full text-center text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-blue-500 active:scale-95 transition-all py-2 border-b border-white/5">
                              RULES & SQUADS →
                          </button>
                          
                          <button 
                            disabled={!canRegister}
                            onClick={() => navigate(`/register/${encodeURIComponent(event.id)}`)}
                            className={`group/join relative w-full py-4 rounded-2xl font-black uppercase italic text-[10px] tracking-widest overflow-hidden transition-all duration-500 active:scale-95 ${
                              canRegister 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-lg' 
                                : 'bg-white/5 text-slate-600 cursor-not-allowed border border-white/5'
                            }`}
                          >
                            {canRegister && (
                              <>
                                <div className="absolute inset-0 w-0 bg-emerald-400 transition-all duration-500 group-hover:w-full md:group-hover:w-full z-0" />
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] z-20"></div>
                              </>
                            )}
                            <span className="relative z-10 flex items-center justify-center gap-2 group-hover:text-black transition-colors duration-500">
                              {isFull ? 'Tournament Full' : 'SECURE YOUR SLOT'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 bg-slate-900 rounded-[2rem] border-2 border-dashed border-white/10 text-white">
                <Trophy size={40} className="mx-auto text-slate-800 mb-4" />
                <h3 className="text-slate-500 font-black uppercase italic tracking-widest text-xs">No Active Matches</h3>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* MODAL VIEW */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/98 backdrop-blur-xl">
          <div className="bg-slate-900 w-full max-w-2xl max-h-[85vh] rounded-[2.5rem] md:rounded-[3.5rem] overflow-hidden flex flex-col border border-white/10 text-white shadow-2xl relative">
            <div className="p-8 md:p-12 bg-gradient-to-r from-slate-900 to-blue-900/40 flex justify-between items-center border-b border-white/5">
              <div>
                <h2 className="text-2xl md:text-3xl font-black uppercase italic text-blue-400">{selectedEvent.tournament || selectedEvent.name}</h2>
                <p className="text-white/60 text-[10px] font-black uppercase tracking-widest mt-2">LIVE ARENA FEED</p>
              </div>
              <button onClick={() => setSelectedEvent(null)} className="bg-white/5 p-4 rounded-2xl text-white hover:bg-red-500 active:rotate-90 transition-all">
                <X size={20} />
              </button>
            </div>

            <div className="p-8 md:p-12 overflow-y-auto space-y-12 scrollbar-hide">
              <section>
                <div className="flex items-center gap-4 mb-4 text-blue-500">
                  <ShieldCheck size={24} />
                  <h4 className="font-black uppercase italic text-white text-lg">Arena Rules</h4>
                </div>
                <div className="bg-white/5 p-6 rounded-2xl border border-white/5 text-slate-400 text-[11px] md:text-xs italic font-bold leading-relaxed">
                  {selectedEvent.rules || "Standard tournament regulations apply. Respect the game."}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4 text-blue-500">
                    <Users size={24} />
                    <h4 className="font-black uppercase italic text-white text-lg">Live Participants</h4>
                  </div>
                  <button onClick={() => { navigate(`/events/${encodeURIComponent(selectedEvent.id)}`); setSelectedEvent(null); }} className="text-[10px] font-black text-blue-500 underline underline-offset-8 active:scale-95 transition-all">
                    VIEW FULL ARENA
                  </button>
                </div>
                {registeredPlayers.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {registeredPlayers.slice(0, 6).map((player, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5 active:bg-blue-600/20 transition-all">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-[10px] font-black italic">{i + 1}</div>
                        <span className="font-black text-slate-200 text-xs uppercase italic truncate">{player.teamName || player.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 bg-white/5 rounded-2xl text-slate-500 font-black text-[10px] uppercase italic">Awaiting first arrival...</div>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}} />
    </div>
  );
}