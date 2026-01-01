import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, CheckCircle, MapPin, 
  ShieldCheck, X, ArrowRight, User, Users2, Hash, Info
} from 'lucide-react';

export default function MyRegistrations() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleInputChange = (e) => {
    setQuery(e.target.value);
    if (hasSearched) {
      setResults([]);        
      setHasSearched(false); 
    }
  };

  const checkStatus = () => {
    const cleanQuery = query.toLowerCase().trim();
    if (!cleanQuery || cleanQuery.length < 2) return;
    
    const allRegs = JSON.parse(localStorage.getItem('all_registrations') || '[]');
    const allEvents = JSON.parse(localStorage.getItem('university_events') || '[]');

    const filtered = allRegs.map(reg => {
      const parentEvent = allEvents.find(e => String(e.id) === String(reg.eventId));
      
      // SEARCH IN ALL FIELDS
      const targetName = (reg.name || '').toLowerCase();
      const targetTeam = (reg.teamName || '').toLowerCase();
      const targetId = (reg.studentId || reg.id || '').toLowerCase();

      const isMatch = 
        targetName.includes(cleanQuery) || 
        targetTeam.includes(cleanQuery) || 
        targetId.includes(cleanQuery);

      return { 
        ...reg, 
        isMatch,
        displayTournament: parentEvent ? parentEvent.tournament : (reg.tournament || "TOURNAMENT"),
        displayLocation: parentEvent ? (parentEvent.location || parentEvent.venue) : (reg.location || "TBA"),
        displaySport: parentEvent ? parentEvent.name : (reg.sport || "SPORT"),
      };
    })
    .filter(r => r.isMatch);

    setResults(filtered);
    setHasSearched(true);
  };

  return (
    <div className="min-h-screen bg-[#0a0f1d] text-white overflow-x-hidden selection:bg-blue-500/30 relative">
      
      {/* BACKGROUND GLOWS */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 blur-[120px] rounded-full"></div>
      </div>

      <div className="max-w-4xl mx-auto p-6 md:p-12 pt-28 relative z-10">
        
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600/10 border border-blue-500/30 text-blue-500 rounded-[2.5rem] mb-8 shadow-[0_0_40px_rgba(37,99,235,0.15)]">
            <ShieldCheck size={40} className="drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
          </div>
          <h1 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter leading-none">
            REGISTRATION <br />
            <span className="text-blue-600">PORTAL</span>
          </h1>
        </div>

        {/* SEARCH BOX - SUPER ROUNDED */}
        <div className="relative mb-10 group">
          <div className="absolute inset-y-0 left-8 flex items-center pointer-events-none">
            <Search className={`transition-colors duration-300 ${query ? 'text-blue-500' : 'text-slate-600'}`} size={22} />
          </div>
          <input 
            type="text" 
            placeholder="NAME, TEAM OR STUDENT ID..." 
            className="w-full pl-20 pr-44 p-7 bg-slate-900/50 border border-white/10 rounded-full outline-none text-lg font-black italic placeholder:text-slate-700 focus:border-blue-500/50 transition-all text-white shadow-[0_20px_50px_rgba(0,0,0,0.4)]"
            value={query}
            onChange={handleInputChange}
            onKeyDown={(e) => e.key === 'Enter' && checkStatus()}
          />
          <button 
            onClick={checkStatus}
            className="absolute right-3 top-3 bottom-3 bg-blue-600 text-white px-12 rounded-full font-black uppercase italic hover:bg-blue-500 transition-all shadow-xl active:scale-95 flex items-center gap-2"
          >
            SEARCH <ArrowRight size={18} />
          </button>
        </div>

        {/* SEARCH TIPS - SUPER ROUNDED */}
        <div className="flex flex-wrap justify-center gap-3 mb-16">
           <span className="bg-white/5 border border-white/10 px-4 py-2 rounded-full text-[9px] font-bold text-slate-400 uppercase flex items-center gap-2">
             <Info size={12} className="text-blue-500"/> Tip: Use Student ID for exact match
           </span>
        </div>

        {/* RESULTS GRID */}
        <div className="space-y-6">
          {results.length > 0 ? (
            results.map((reg, i) => (
              <div 
                key={i} 
                className="group bg-slate-900/40 backdrop-blur-md p-8 rounded-[3.5rem] border border-white/5 hover:border-blue-500/30 transition-all duration-500 animate-in fade-in slide-in-from-bottom-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-blue-600/10 border border-blue-500/20 rounded-[1.5rem] flex items-center justify-center text-blue-500">
                      {reg.type === 'Team' ? <Users2 size={32} /> : <User size={32} />}
                    </div>
                    <div>
                      <h3 className="text-2xl md:text-3xl font-black uppercase italic text-white leading-none mb-2">
                        {reg.displayTournament}
                      </h3>
                      <p className="text-blue-500 font-black uppercase text-[10px] md:text-xs tracking-[0.2em] italic mb-4">
                        {reg.displaySport}
                      </p>
                      
                      <div className="flex flex-wrap gap-4 text-slate-500">
                        <span className="text-[9px] font-black uppercase flex items-center gap-1 bg-white/5 px-3 py-1 rounded-full border border-white/5">
                          <MapPin size={12} className="text-blue-600"/> 
                          {reg.displayLocation}
                        </span>
                        <span className="text-[9px] font-black uppercase flex items-center gap-1 bg-white/5 px-3 py-1 rounded-full border border-white/5">
                          <Hash size={10} className="text-blue-600"/> ID: {reg.studentId || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col md:items-end border-t md:border-t-0 md:border-l border-white/5 pt-6 md:pt-0 md:pl-10">
                    <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 px-5 py-2 rounded-full text-[10px] font-black uppercase border border-emerald-500/20">
                      ENTRY CONFIRMED
                    </div>
                    <p className="mt-4 font-black text-white text-sm md:text-base uppercase italic tracking-wide">
                      {reg.type === 'Team' ? `Squad: ${reg.teamName}` : `Player: ${reg.name}`}
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            hasSearched && (
              <div className="text-center py-24 bg-slate-900/10 rounded-[4.5rem] border-2 border-dashed border-white/5 animate-in zoom-in-95">
                <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <X className="text-red-500" size={32} />
                </div>
                <h3 className="text-white font-black uppercase italic tracking-[0.2em] text-sm mb-2">
                    NO MATCH DETECTED
                </h3>
                <p className="text-slate-500 text-[10px] font-bold uppercase">Double check your Student ID or Name spelling</p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}