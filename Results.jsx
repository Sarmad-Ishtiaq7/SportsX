import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Trophy, Search, ArrowLeft, Star, UserCircle, 
  Activity, ChevronDown, Filter, Medal, Award, Crown, SearchX,
  History, Calendar, Box, Ghost, ZapOff, Scale
} from 'lucide-react';

export default function Results() {
  const { sportId } = useParams();
  const navigate = useNavigate();
  const [liveData, setLiveData] = useState([]);
  const [allEvents, setAllEvents] = useState([]); 
  const [activeTab, setActiveTab] = useState('standings');
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchTerm, setSearchTerm] = useState(''); 
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const dropdownRef = useRef(null);

  const mainSports = ['Football', 'Basketball', 'Badminton', 'Cricket', 'Table Tennis', 'Volleyball', 'Chess', 'E-Sports'];

  // --- SYNC LOGIC ---
  useEffect(() => {
    const fetchData = () => {
      try {
        const rawLive = localStorage.getItem('live_sports_data');
        if (rawLive) {
          const parsedLive = JSON.parse(rawLive);
          setLiveData(parsedLive);
        }
        const rawEvents = localStorage.getItem('university_events');
        if (rawEvents) {
          setAllEvents(JSON.parse(rawEvents));
        }
      } catch (e) {
        console.error("Sync Error:", e);
      }
    };

    fetchData(); 
    window.addEventListener('storage', fetchData); 
    const fastInterval = setInterval(fetchData, 500); 

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsCategoryOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('storage', fetchData);
      document.removeEventListener('mousedown', handleClickOutside);
      clearInterval(fastInterval);
    };
  }, []);

  const selectedSport = liveData.find(s => String(s.id) === String(sportId));

  const getVal = (obj, keys) => {
    if (!obj) return 0;
    for (let key of keys) {
      if (obj[key] !== undefined && obj[key] !== null && obj[key] !== "") {
        return obj[key];
      }
    }
    return 0;
  };

  const sortStandingsMirror = (standings = []) => {
    return [...standings]
      .filter(s => (s.team || "").toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => {
        const ptsA = Number(getVal(a, ['points', 'pts', 'p', 'totalPoints']));
        const ptsB = Number(getVal(b, ['points', 'pts', 'p', 'totalPoints']));
        return ptsB - ptsA;
      });
  };

  const RenderEmptyState = ({ type }) => {
    const config = {
      active: {
        icon: <ZapOff size={48} className="text-blue-500/40" />,
        title: "Arena Quiet",
        subtitle: "The stadium is currently empty. No active tournaments are running right now.",
        accent: "border-blue-500/10 bg-blue-500/5"
      },
      legacy: {
        icon: <Ghost size={48} className="text-amber-500/40" />,
        title: "Vault Sealed",
        subtitle: "No historical records found. The legends of the past are yet to be written here.",
        accent: "border-amber-500/10 bg-amber-500/5"
      }
    };
    const style = config[type];
    return (
      <div className={`w-full py-20 px-6 rounded-[4rem] border-2 border-dashed ${style.accent} flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-700`}>
        <div className="mb-6 p-6 rounded-full bg-slate-900/50 backdrop-blur-xl border border-white/5">{style.icon}</div>
        <h4 className="text-2xl font-[1000] uppercase italic tracking-tighter text-white mb-2">{style.title}</h4>
        <p className="max-w-xs text-slate-500 text-[10px] font-black uppercase tracking-widest leading-relaxed">{style.subtitle}</p>
      </div>
    );
  };

  if (!selectedSport) {
    const activeArena = liveData.filter(s => {
      if (!s.tournament || s.status === 'archived') return false;
      const matchesGlobal = (s.tournament + s.name).toLowerCase().includes(globalSearch.toLowerCase());
      let matchesCategory = true;
      if (selectedCategory === 'Others') matchesCategory = !mainSports.includes(s.name);
      else if (selectedCategory !== 'All Categories') matchesCategory = s.name === selectedCategory;
      return matchesGlobal && matchesCategory;
    });

    const legacyVault = liveData.filter(s => {
      if (s.status !== 'archived') return false;
      const matchesGlobal = (s.tournament + s.name).toLowerCase().includes(globalSearch.toLowerCase());
      let matchesCategory = true;
      if (selectedCategory === 'Others') matchesCategory = !mainSports.includes(s.name);
      else if (selectedCategory !== 'All Categories') matchesCategory = s.name === selectedCategory;
      return matchesGlobal && matchesCategory;
    });

    const renderCard = (sport) => {
      const matchedEvent = allEvents.find(e => String(e.id) === String(sport.id));
      const eventImage = sport.status === 'archived' 
        ? (sport.historyData?.photo || sport.image || sport.coverImage || matchedEvent?.image)
        : (sport.image || sport.coverImage || matchedEvent?.image);

      return (
        <div key={sport.id} onClick={() => navigate(`/results/${sport.id}`)} className="group relative flex flex-col h-[480px] w-full rounded-[4rem] overflow-hidden cursor-pointer bg-slate-900/40 border border-white/5 transition-all duration-500 hover:-translate-y-3 hover:border-blue-500/50 hover:shadow-[0_0_60px_-15px_rgba(37,99,235,0.3)]">
          <div className="relative w-full h-[55%] overflow-hidden shrink-0">
            {eventImage ? (
              <img src={eventImage} alt={sport.tournament} className="w-full h-full object-cover transition-all duration-[1.5s] group-hover:scale-110 opacity-80 group-hover:opacity-100" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
            <div className="absolute top-6 left-8">
              <span className="px-4 py-1.5 rounded-full bg-blue-600/20 backdrop-blur-md border border-blue-500/30 text-[8px] font-black uppercase tracking-widest text-blue-400">{sport.name}</span>
            </div>
            {sport.status === 'archived' && (
               <div className="absolute top-6 right-8">
                 <span className="px-4 py-1.5 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-500/30 text-[8px] font-black uppercase tracking-widest text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]">Legacy</span>
               </div>
            )}
          </div>
          <div className="flex-1 p-8 flex flex-col justify-between relative bg-slate-950/40">
            <div>
              <div className="flex items-center gap-2 mb-3">
                 <div className={`h-1.5 w-1.5 rounded-full ${sport.status?.toLowerCase() === 'live' ? 'bg-red-500 animate-pulse shadow-[0_0_10px_red]' : sport.status === 'archived' ? 'bg-amber-500' : 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]'}`} />
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                   {sport.status === 'archived' ? `Ended: ${sport.historyData?.date || sport.date || 'Past Season'}` : sport.status || 'Active'}
                 </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-[1000] uppercase italic tracking-tighter leading-none text-white group-hover:text-blue-400 transition-colors line-clamp-2">{sport.tournament}</h2>
            </div>
            {(sport.tournamentWinner || sport.historyData?.champion) && (
              <div className="flex items-center gap-4 p-4 rounded-[2.5rem] bg-amber-400 shadow-[0_10px_30px_-5px_rgba(251,191,36,0.5)] transform transition-transform group-hover:scale-[1.03]">
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-950 shrink-0 shadow-lg"><Trophy size={18} className="text-amber-400" /></div>
                <div className="text-left overflow-hidden">
                  <p className="text-[8px] font-black text-slate-900/60 uppercase leading-none mb-1">Champion</p>
                  <p className="text-sm font-[1000] uppercase italic text-slate-900 leading-none truncate">{sport.status === 'archived' ? (sport.historyData?.champion || sport.tournamentWinner) : sport.tournamentWinner}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    };

    return (
      <div className="min-h-screen bg-[#020617] text-white selection:bg-blue-500/30 overflow-x-hidden">
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-600/20 blur-[140px] rounded-full" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[120px] rounded-full" />
        </div>
        <div className="max-w-7xl mx-auto p-6 md:p-12 relative z-10">
          <div className="flex flex-col gap-12 mb-20">
            <div className="max-w-4xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-[3px] w-12 bg-blue-600 shadow-[0_0_20px_#2563eb]" />
                <span className="text-blue-500 text-xs font-black uppercase tracking-[0.6em]">The Chronicles</span>
              </div>
              <h1 className="text-6xl md:text-8xl font-[1000] italic uppercase tracking-tighter leading-[0.85] mb-6">Hall of <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Champions</span></h1>
            </div>
            <div className="flex flex-col md:flex-row gap-3 p-3 bg-slate-900/40 backdrop-blur-3xl rounded-[3rem] border border-white/10 shadow-2xl">
              <div className="relative flex-[2]">
                <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                <input type="text" placeholder="SEARCH FOR GLORY..." className="w-full pl-16 pr-8 py-5 bg-white/5 rounded-full text-[11px] font-[900] uppercase outline-none focus:ring-2 ring-blue-500/50 transition-all text-white placeholder:text-slate-600" value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} />
              </div>
              <div className="relative flex-1" ref={dropdownRef}>
                <button onClick={() => setIsCategoryOpen(!isCategoryOpen)} className="w-full h-full flex items-center justify-between px-8 py-5 bg-blue-600 rounded-full text-[11px] font-black uppercase tracking-widest transition-all shadow-lg">
                  <div className="flex items-center gap-3"><Filter size={16}/><span>{selectedCategory}</span></div>
                  <ChevronDown size={16} className={`${isCategoryOpen ? 'rotate-180' : ''}`} />
                </button>
                {isCategoryOpen && (
                  <div className="absolute top-full mt-4 right-0 w-full bg-slate-900/95 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 z-50 p-3 shadow-3xl">
                    {['All Categories', ...mainSports, 'Others'].map(cat => (
                      <button key={cat} onClick={() => { setSelectedCategory(cat); setIsCategoryOpen(false); }} className={`w-full text-left px-6 py-4 rounded-2xl text-[10px] font-black uppercase transition-all ${selectedCategory === cat ? 'bg-blue-600' : 'hover:bg-white/5 text-slate-400'}`}>
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="mb-24">
            <div className="flex items-center gap-4 mb-10">
              <div className="p-3 rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/20 shadow-[0_0_20px_rgba(37,99,235,0.2)]"><Activity size={20} /></div>
              <h3 className="text-2xl font-[1000] uppercase italic tracking-tighter">Active Arena</h3>
            </div>
            {activeArena.length > 0 ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">{activeArena.map(renderCard)}</div> : <RenderEmptyState type="active" />}
          </div>
          <div>
            <div className="flex items-center gap-4 mb-10">
              <div className="p-3 rounded-2xl bg-slate-800 text-slate-400 border border-white/5"><History size={20} /></div>
              <h3 className="text-2xl font-[1000] uppercase italic tracking-tighter">Tournament History</h3>
            </div>
            {legacyVault.length > 0 ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 opacity-80 hover:opacity-100 transition-opacity">{legacyVault.map(renderCard)}</div> : <RenderEmptyState type="legacy" />}
          </div>
        </div>
      </div>
    );
  }

  const detailHeaderImage = selectedSport.status === 'archived'
    ? (selectedSport.historyData?.photo || selectedSport.image || selectedSport.coverImage)
    : (selectedSport.image || selectedSport.coverImage);

  return (
    <div key={JSON.stringify(selectedSport)} className="min-h-screen bg-[#FDFDFF] pb-32">
      <div className="w-full bg-slate-900 p-8 md:p-14 text-white relative overflow-hidden border-b border-white/5 shadow-2xl">
          {detailHeaderImage && (
            <div className="absolute inset-0 z-0">
               <img src={detailHeaderImage} className="w-full h-full object-cover opacity-20" alt="Header Bg" />
               <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent" />
            </div>
          )}

          <div className="max-w-7xl mx-auto relative z-10 flex flex-col items-start">
            <button onClick={() => navigate('/results')} className="inline-flex items-center gap-3 text-white/40 text-[9px] font-black uppercase mb-8 hover:text-white transition-all group">
              <div className="bg-white/5 p-2 rounded-full group-hover:bg-blue-600 transition-all"><ArrowLeft size={14}/></div>
              Back to Records
            </button>
            <div className="flex items-center gap-4 mb-4">
              <div className={`h-2 w-2 rounded-full ${selectedSport.status === 'archived' ? 'bg-amber-500' : 'bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,1)]'}`}/>
              <span className="text-blue-400 text-[10px] font-black uppercase tracking-[0.4em]">
                {selectedSport.name} {selectedSport.status === 'archived' ? 'Archive' : 'Tournament'}
              </span>
            </div>
            <h1 className="text-5xl md:text-8xl font-[1000] italic uppercase tracking-tighter leading-[0.85] text-white hover:text-blue-400 transition-all duration-500 drop-shadow-[0_0_20px_rgba(59,130,246,0.3)]">
              {selectedSport.tournament}
            </h1>
          </div>
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-600/20 blur-[100px] rounded-full -mr-32 -mt-32 animate-pulse"></div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-12 flex flex-col items-center">
        <div className="flex bg-slate-100/80 backdrop-blur-xl border border-slate-200 p-1.5 rounded-full w-full max-w-md mb-12 shadow-lg">
          {['standings', 'matches', 'performances'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 py-3.5 rounded-full text-[9px] font-[1000] uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-slate-900 text-white shadow-xl scale-[1.02]' : 'text-slate-400 hover:text-slate-600'}`}>
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'standings' && (
          <div className="w-full bg-[#020617] rounded-[3rem] shadow-2xl border border-white/5 overflow-hidden transform transition-all">
            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse">
                <thead className="bg-slate-950 text-white/50 text-[9px] font-black uppercase tracking-[0.2em]">
                  <tr>
                    <th className="p-6">Pos</th>
                    <th className="p-6 text-left">Squad / Team</th>
                    <th className="p-6">MP</th>
                    <th className="p-6 text-green-400">W</th>
                    <th className="p-6 text-amber-400">D</th>
                    <th className="p-6 text-red-400">L</th>
                    <th className="p-6 bg-blue-600 text-white">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {sortStandingsMirror(selectedSport.standings || []).map((s, idx) => {
                    const isChampion = selectedSport.tournamentWinner && s.team === selectedSport.tournamentWinner;
                    return (
                      <tr key={idx} className={`group transition-all relative ${isChampion ? 'bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-transparent' : 'hover:bg-white/5'}`}>
                        <td className={`p-6 font-[1000] italic text-2xl transition-colors ${isChampion ? 'text-amber-400' : 'text-slate-700 group-hover:text-blue-400'}`}>#{idx + 1}</td>
                        <td className="p-6 text-left">
                          <div className="flex items-center gap-4">
                            <span className={`font-[1000] uppercase italic text-xl leading-none transition-colors block ${isChampion ? 'text-amber-400' : 'text-white group-hover:text-blue-400'}`}>
                              {s.team}
                            </span>
                            {isChampion && (
                              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.5)]">
                                <Trophy size={14} className="text-slate-950 fill-slate-950" />
                                <span className="text-[8px] font-black text-slate-950 uppercase italic tracking-tighter">Winner</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-6 font-black text-slate-500 text-lg italic">{getVal(s, ['played', 'p', 'mp'])}</td>
                        <td className="p-6 font-black text-green-500/80 text-lg italic">{getVal(s, ['wins', 'won', 'w'])}</td>
                        <td className="p-6 font-black text-amber-500/80 text-lg italic">{getVal(s, ['draws', 'draw', 'd'])}</td>
                        <td className="p-6 font-black text-red-500/80 text-lg italic">{getVal(s, ['losses', 'lost', 'l'])}</td>
                        <td className="p-6 font-black">
                          <div className={`mx-auto w-12 h-12 flex items-center justify-center rounded-xl text-lg italic transition-all ${isChampion ? 'bg-amber-500 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.6)]' : 'bg-white/5 text-white group-hover:bg-blue-600'}`}>
                            {getVal(s, ['points', 'pts', 'p', 'totalPoints'])}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'matches' && (
          <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6 animate-in zoom-in-95">
            {(selectedSport.matches || []).length > 0 ? selectedSport.matches.map((m, i) => {
              const teamsArr = m.teams.split(' VS ');
              const isDraw = m.winnerTeam === 'DRAW';
              const winnerName = m.winnerTeam;
              const isFinalMatch = m.round?.toLowerCase().includes('final');

              return (
                <div key={i} className="bg-[#020617] p-8 rounded-[3.5rem] border border-white/5 flex flex-col items-center gap-4 shadow-2xl hover:border-blue-500/50 transition-all relative group overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-[50px] rounded-full group-hover:bg-blue-600/20 transition-all" />
                  
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] px-5 py-1.5 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 relative z-10">{m.round}</span>
                  
                  <div className="flex items-center justify-center gap-4 w-full relative z-10">
                    <div className="flex flex-col items-end flex-1">
                      <div className={`flex items-center gap-2 ${isFinalMatch && winnerName === teamsArr[0] ? 'p-2 border-2 border-amber-400/50 rounded-2xl shadow-[0_0_15px_rgba(251,191,36,0.3)]' : ''}`}>
                        {winnerName === teamsArr[0] && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest">Winner</span>
                            <Trophy size={16} className="text-amber-500 shrink-0" />
                          </div>
                        )}
                        <h3 className={`text-xl font-[1000] uppercase italic tracking-tighter leading-tight text-right ${winnerName === teamsArr[0] ? 'text-blue-400' : 'text-white'}`}>
                          {teamsArr[0]}
                        </h3>
                      </div>
                    </div>

                    <span className="text-slate-700 font-black italic">VS</span>

                    <div className="flex flex-col items-start flex-1">
                      <div className={`flex items-center gap-2 ${isFinalMatch && winnerName === teamsArr[1] ? 'p-2 border-2 border-amber-400/50 rounded-2xl shadow-[0_0_15px_rgba(251,191,36,0.3)]' : ''}`}>
                        <h3 className={`text-xl font-[1000] uppercase italic tracking-tighter leading-tight text-left ${winnerName === teamsArr[1] ? 'text-blue-400' : 'text-white'}`}>
                          {teamsArr[1]}
                        </h3>
                        {winnerName === teamsArr[1] && (
                          <div className="flex items-center gap-1.5">
                            <Trophy size={16} className="text-amber-500 shrink-0" />
                            <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest">Winner</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/5 text-white py-4 px-10 rounded-[2.5rem] font-[1000] text-3xl italic shadow-xl relative overflow-hidden group/score border border-white/10">
                    <div className="relative z-10 flex items-center gap-3">
                      {isDraw && <Scale size={20} className="text-amber-400" />}
                      {m.score || 'VS'}
                      {isDraw && <Scale size={20} className="text-amber-400" />}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-transparent group-hover/score:translate-x-full transition-transform duration-1000"></div>
                  </div>
                  {isDraw && <span className="text-[8px] font-black text-amber-500 uppercase italic tracking-widest">Draw</span>}
                </div>
              );
            }) : (
              <div className="col-span-full py-20 text-center bg-[#020617] rounded-[3.5rem] border-4 border-dashed border-white/5">
                  <p className="text-slate-700 font-black uppercase italic tracking-[0.3em] text-[10px]">No Match History Recorded</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'performances' && (
          <div className="w-full flex flex-wrap gap-8 justify-center animate-in fade-in">
            {(selectedSport.performances || []).length > 0 ? selectedSport.performances.map((perf, i) => (
              <div key={i} className="group w-full md:w-[380px] bg-[#020617] rounded-[4rem] border border-white/5 overflow-hidden shadow-2xl relative transition-all duration-500 hover:-translate-y-4 hover:border-blue-500/50 hover:shadow-[0_0_80px_-20px_rgba(37,99,235,0.6)]">
                
                {/* INTENSE BACKGROUND GLOW EFFECTS */}
                <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/20 blur-[80px] rounded-full group-hover:bg-blue-500/40 group-hover:scale-150 transition-all duration-700" />
                <div className="absolute bottom-0 left-0 w-56 h-56 bg-indigo-900/20 blur-[90px] rounded-full group-hover:bg-blue-700/30 group-hover:scale-125 transition-all duration-700" />
                
                {/* EXTRA PULSING MID-BLUE CENTER GLOW */}
                <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 animate-pulse blur-[100px] rounded-full pointer-events-none" />

                <div className="bg-slate-950/60 backdrop-blur-xl p-8 text-center border-b border-white/10 relative z-10">
                  <h4 className="text-blue-400 text-[11px] font-[1000] uppercase tracking-[0.5em] drop-shadow-[0_0_12px_rgba(96,165,250,0.8)]">{perf.category}</h4>
                </div>

                <div className="p-8 space-y-4 relative z-20">
                  {(perf.players || []).sort((a,b) => b.score - a.score).map((p, pi) => (
                    <div key={pi} className={`relative flex justify-between items-center p-5 rounded-[2.5rem] border transition-all duration-700 overflow-hidden ${
                      pi === 0 
                        ? 'bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-600 border-amber-200 shadow-[0_15px_40px_-10px_rgba(245,158,11,0.7)] scale-[1.04] mb-6' 
                        : 'bg-white/5 border-white/5 hover:bg-blue-600/20 hover:border-blue-500/50 hover:shadow-[0_0_20px_rgba(37,99,235,0.3)]'
                    }`}>
                      
                      {/* GOLD SHINE ANIMATION (Only for 1st place) */}
                      {pi === 0 && (
                        <div className="absolute inset-0 w-full h-full pointer-events-none">
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]" style={{ transform: 'skewX(-20deg)' }} />
                        </div>
                      )}

                      <div className="flex items-center gap-4 relative z-10">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-[1000] italic transition-all ${
                          pi === 0 ? 'bg-slate-950 text-amber-400 border border-amber-400/50' : 'bg-slate-950/80 text-blue-400 border border-white/10'
                        }`}>
                          #{pi + 1}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`font-[1000] uppercase italic text-base tracking-tight transition-colors ${
                            pi === 0 ? 'text-slate-950' : 'text-slate-100 group-hover:text-blue-300'
                          }`}>{p.name}</span>
                          {pi === 0 && <Crown size={22} className="text-slate-950 fill-slate-950/20 animate-bounce" />}
                          {pi === 1 && <Medal size={18} className="text-slate-300 drop-shadow-[0_0_10px_rgba(255,255,255,0.4)]" />}
                          {pi === 2 && <Award size={18} className="text-orange-400 drop-shadow-[0_0_10px_rgba(251,146,60,0.4)]" />}
                        </div>
                      </div>
                      <div className={`min-w-[55px] h-10 flex items-center justify-center rounded-2xl font-[1000] text-lg italic shadow-2xl transition-all relative z-10 ${
                        pi === 0 ? 'bg-slate-950 text-white' : 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.5)]'
                      }`}>
                        {p.score}
                      </div>
                    </div>
                  ))}
                </div>

                {/* BOTTOM NEON LINE */}
                <div className="h-1.5 w-full bg-gradient-to-r from-transparent via-blue-500/40 to-transparent absolute bottom-0 group-hover:via-cyan-400 group-hover:shadow-[0_-10px_20px_rgba(34,211,238,0.6)] transition-all duration-700" />
              </div>
            )) : (
              <div className="w-full py-20 text-center bg-[#020617] rounded-[4rem] border-2 border-dashed border-white/5">
                <p className="text-slate-700 font-black uppercase italic tracking-[0.4em] text-[10px]">Vault Records Empty</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* INJECTED SHIMMER KEYFRAMES */}
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-150%) skewX(-20deg); }
          100% { transform: translateX(250%) skewX(-20deg); }
        }
      `}</style>
    </div>
  );
}