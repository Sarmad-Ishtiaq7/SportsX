import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Trash2, Archive, Globe, RefreshCw, Upload, X, CheckCircle2 } from 'lucide-react';

import Dashboard from '../../components/admin/Dashboard';
import StandingsTab from '../../components/admin/StandingsTab';
import MatchesTab from '../../components/admin/MatchesTab';
import PerformancesTab from '../../components/admin/PerformancesTab';

export default function AdminAddResults() {
  const [liveData, setLiveData] = useState([]);
  const [selectedSport, setSelectedSport] = useState(null);
  const [activeTab, setActiveTab] = useState('matches');
  const [matchFilter, setMatchFilter] = useState('All');
  const [isSaving, setIsSaving] = useState(false);
  const [dashboardFilter, setDashboardFilter] = useState('ongoing');
  
  // Logic State for Archiving Modal
  const [archivingSport, setArchivingSport] = useState(null);
  const [archiveForm, setArchiveForm] = useState({ champion: '', date: '', photo: '' });

  useEffect(() => {
    const syncAllData = () => {
      const data = JSON.parse(localStorage.getItem('live_sports_data')) || [];
      setLiveData(data);
      
      if (selectedSport) {
        const refreshedSport = data.find(s => s.id === selectedSport.id);
        if (refreshedSport) {
          setSelectedSport(refreshedSport);
        }
      }
    };

    syncAllData();
    window.addEventListener('storage', syncAllData);
    const interval = setInterval(syncAllData, 2000);

    return () => {
      window.removeEventListener('storage', syncAllData);
      clearInterval(interval);
    };
  }, [selectedSport?.id]);

  const recalculateStandings = (currentSport, updatedMatches) => {
    const winPts = Number(currentSport.winPoints) || 3;
    const drawPts = Number(currentSport.drawPoints) || 1;

    const statsMap = {};
    // Initialize stats for ALL teams currently in the standings list
    currentSport.standings.forEach(teamObj => {
      const cleanName = teamObj.team.trim().toUpperCase();
      statsMap[cleanName] = { played: 0, wins: 0, losses: 0, draws: 0, points: 0 };
    });

    updatedMatches.forEach(match => {
      if (!match.winnerTeam) return;

      const teamsArr = match.teams.split(' VS ');
      if (teamsArr.length < 2) return;

      const name1 = teamsArr[0].trim().toUpperCase();
      const name2 = teamsArr[1].trim().toUpperCase();
      const winner = match.winnerTeam.trim().toUpperCase();

      if (statsMap[name1] !== undefined && statsMap[name2] !== undefined) {
        statsMap[name1].played += 1;
        statsMap[name2].played += 1;

        if (winner === 'DRAW') {
          statsMap[name1].draws += 1;
          statsMap[name1].points += drawPts;
          statsMap[name2].draws += 1;
          statsMap[name2].points += drawPts;
        } else if (winner === name1) {
          statsMap[name1].wins += 1;
          statsMap[name1].points += winPts;
          statsMap[name2].losses += 1;
        } else if (winner === name2) {
          statsMap[name2].wins += 1;
          statsMap[name2].points += winPts;
          statsMap[name1].losses += 1;
        }
      }
    });

    return currentSport.standings.map(t => {
      const cleanName = t.team.trim().toUpperCase();
      return {
        ...t,
        ...(statsMap[cleanName] || { played: 0, wins: 0, losses: 0, draws: 0, points: 0 })
      };
    });
  };

  const syncData = (updatedFullData) => {
    try {
      setIsSaving(true);
      localStorage.setItem('live_sports_data', JSON.stringify(updatedFullData));
      setLiveData(updatedFullData);
      
      if (selectedSport) {
        const refreshed = updatedFullData.find(s => s.id === selectedSport.id);
        setSelectedSport(refreshed || null);
      }
    } catch (error) {
      console.error("Storage Error:", error);
      alert("Storage Full! Try clearing browser cache or using smaller images.");
    } finally {
      setTimeout(() => setIsSaving(false), 500);
    }
  };

  const updateSportData = (type, newData) => {
    const updated = liveData.map(s => {
      if (s.id === selectedSport.id) {
        const updatedSport = { 
          ...s, 
          [type]: newData,
          matches: type === 'matches' ? newData : (s.matches || []),
          performances: type === 'performances' ? newData : (s.performances || []),
          standings: type === 'standings' ? newData : (s.standings || [])
        };
        
        // Only trigger recalculation for rules or match changes
        if (type === 'matches' || type === 'winPoints' || type === 'drawPoints') {
          updatedSport.standings = recalculateStandings(updatedSport, updatedSport.matches);
        }
        
        return updatedSport;
      }
      return s;
    });
    syncData(updated);
  };

  const handleMatchWinner = (matchIdx, result) => {
    const matches = [...selectedSport.matches];
    matches[matchIdx].winnerTeam = result;
    const newStandings = recalculateStandings(selectedSport, matches);
    const updated = liveData.map(s => 
      s.id === selectedSport.id ? { ...s, matches, standings: newStandings } : s
    );
    syncData(updated);
  };

  const undoMatchResult = (idx) => {
    const matches = [...selectedSport.matches];
    matches[idx].winnerTeam = null;
    const newStandings = recalculateStandings(selectedSport, matches);
    const updated = liveData.map(s => 
      s.id === selectedSport.id ? { ...s, matches, standings: newStandings } : s
    );
    syncData(updated);
  };

  const deleteMatchAndSyncPoints = (idx) => {
    const matches = selectedSport.matches.filter((_, i) => i !== idx);
    const newStandings = recalculateStandings(selectedSport, matches);
    const updated = liveData.map(s => 
      s.id === selectedSport.id ? { ...s, matches, standings: newStandings } : s
    );
    syncData(updated);
  };

  const sortStandings = (standings = []) => {
    return [...standings].sort((a, b) => {
        if (Number(b.points) !== Number(a.points)) return Number(b.points) - Number(a.points);
        return Number(a.played) - Number(b.played);
    });
  };

  const resetTournamentStats = () => {
    if (window.confirm("Reset stats? Teams stay, but points go to zero.")) {
      const resetMatches = selectedSport.matches.map(m => ({ ...m, winnerTeam: null }));
      const resetStandings = selectedSport.standings.map(t => ({
        ...t, played: 0, wins: 0, losses: 0, draws: 0, points: 0
      }));
      const updated = liveData.map(s => 
        s.id === selectedSport.id ? { ...s, matches: resetMatches, standings: resetStandings } : s
      );
      syncData(updated);
    }
  };

  /* ---------------- LOGIC: ARCHIVING & IMAGE COMPRESSION ---------------- */

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800; 
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scaleSize;

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          setArchiveForm(prev => ({ ...prev, photo: compressedBase64 }));
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const archiveSportEvent = (e, sport) => {
    e.stopPropagation();
    setArchivingSport(sport);
    setArchiveForm({ champion: '', date: new Date().toLocaleDateString(), photo: '' });
  };

  const finalizeArchive = () => {
    const updated = liveData.map(s => {
      if (s.id === archivingSport.id) {
        return {
          ...s,
          status: 'archived',
          historyData: { ...archiveForm }
        };
      }
      return s;
    });
    syncData(updated);
    setArchivingSport(null);
  };

  const revertSportFromArchive = (e, sportId) => {
    e.stopPropagation();
    if (window.confirm("Revert this tournament to Live status? History details will be cleared.")) {
      const updated = liveData.map(s => {
        if (s.id === sportId) {
          const { historyData, ...rest } = s; 
          return { ...rest, status: 'ongoing' };
        }
        return s;
      });
      syncData(updated);
    }
  };

  const deleteArchivedEvents = () => {
    if (window.confirm("Permanently purge all archived history?")) {
      const updated = liveData.filter(s => s.status !== 'archived');
      syncData(updated);
    }
  };

  if (!selectedSport) {
    return (
      <>
        <Dashboard 
          liveData={liveData} 
          dashboardFilter={dashboardFilter} 
          setDashboardFilter={setDashboardFilter} 
          deleteSportEvent={(e, id) => {
              e.stopPropagation();
              if(window.confirm("Delete entire sport?")) syncData(liveData.filter(s => s.id !== id));
          }} 
          setSelectedSport={setSelectedSport}
          archiveSportEvent={archiveSportEvent}
          revertSportEvent={revertSportFromArchive}
          deleteArchivedEvents={deleteArchivedEvents}
        />

        {archivingSport && (
          <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in duration-300">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-black uppercase italic text-slate-900">Finalize Results</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{archivingSport.name}</p>
                </div>
                <button onClick={() => setArchivingSport(null)} className="p-2 bg-slate-100 rounded-full text-slate-400 hover:text-red-500">
                  <X size={20}/>
                </button>
              </div>

              <div className="space-y-4">
                <div className="relative group border-4 border-dashed border-slate-100 rounded-[2rem] h-40 overflow-hidden flex flex-col items-center justify-center transition-all hover:border-blue-200 bg-slate-50">
                  {archiveForm.photo ? (
                    <>
                      <img src={archiveForm.photo} className="absolute inset-0 w-full h-full object-cover" alt="Champ" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity gap-4">
                        <label className="cursor-pointer p-2 bg-white rounded-full text-blue-600 shadow-lg hover:scale-110 transition-transform">
                           <Upload size={20} />
                           <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                        </label>
                        <button onClick={() => setArchiveForm(prev => ({...prev, photo: ''}))} className="p-2 bg-white rounded-full text-red-600 shadow-lg hover:scale-110 transition-transform">
                           <X size={20} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <label className="cursor-pointer w-full h-full flex flex-col items-center justify-center">
                      <Upload className="text-slate-300 mb-2" size={32} />
                      <span className="text-[10px] font-black text-slate-400 uppercase">Winner Photo (Optional)</span>
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                    </label>
                  )}
                </div>

                <div>
                  <label className="text-[9px] font-black uppercase text-slate-400 ml-4 mb-1 block">Champion Name</label>
                  <input 
                    type="text" 
                    value={archiveForm.champion}
                    onChange={(e) => setArchiveForm(prev => ({ ...prev, champion: e.target.value }))}
                    placeholder="e.g. TEAM TITANS" 
                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3 text-sm font-bold placeholder:text-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-black uppercase text-slate-400 ml-4 mb-1 block">Completion Date</label>
                  <input 
                    type="text" 
                    value={archiveForm.date}
                    onChange={(e) => setArchiveForm(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <button 
                  onClick={finalizeArchive}
                  disabled={!archiveForm.champion}
                  className="w-full bg-blue-600 disabled:bg-slate-200 text-white font-black uppercase italic py-4 rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={18}/> Archive Event
                </button>
                {!archiveForm.photo && archiveForm.champion && (
                    <p className="text-center text-[8px] font-bold text-slate-400 uppercase tracking-tighter">No photo selected - archiving with text only</p>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-3 md:p-6 pb-32 pt-12">
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => setSelectedSport(null)} className="flex items-center gap-1 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:text-slate-600 transition-colors">
          <ChevronLeft size={14}/> Dashboard
        </button>
        <button onClick={resetTournamentStats} className="bg-red-600 text-white px-3 py-2 rounded-xl text-[8px] font-black uppercase italic flex items-center gap-1 hover:bg-red-700 transition-colors shadow-lg shadow-red-100">
            <RefreshCw size={10}/> Reset Stats
        </button>
      </div>

      <div className="flex bg-slate-100 p-1 rounded-full mb-8 max-w-sm mx-auto shadow-inner">
        {['matches', 'standings', 'performances'].map(t => (
          <button key={t} onClick={() => { setActiveTab(t); setMatchFilter('All'); }} className={`flex-1 py-2 rounded-full text-[9px] font-black uppercase transition-all ${activeTab === t ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}>{t}</button>
        ))}
      </div>

      <div className="animate-in fade-in duration-500">
        {activeTab === 'standings' && <StandingsTab selectedSport={selectedSport} updateSportData={updateSportData} sortStandings={sortStandings} />}
        {activeTab === 'matches' && <MatchesTab selectedSport={selectedSport} matchFilter={matchFilter} setMatchFilter={setMatchFilter} updateSportData={updateSportData} undoMatchResult={undoMatchResult} deleteMatchAndSyncPoints={deleteMatchAndSyncPoints} handleMatchWinner={handleMatchWinner} />}
        {activeTab === 'performances' && <PerformancesTab selectedSport={selectedSport} updateSportData={updateSportData} />}
      </div>

      {isSaving && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-6 py-2 rounded-full font-black uppercase italic text-[10px] animate-bounce shadow-2xl z-50">
          Syncing to Database...
        </div>
      )}
    </div>
  );
}