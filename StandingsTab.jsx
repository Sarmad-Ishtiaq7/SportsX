import React, { useEffect } from 'react';
import { Trash2, Info, Plus, RefreshCw } from 'lucide-react';

const StandingsTab = ({ selectedSport, updateSportData, sortStandings }) => {
  
  // 1. SYNC & CLEANUP LOGIC (Runs on sport change)
  useEffect(() => {
    if (selectedSport && selectedSport.id) {
      const regKey = `registrations_${selectedSport.id}`;
      const registrations = JSON.parse(localStorage.getItem(regKey) || '[]');

      // A. Add New Entries
      if (registrations.length > 0) {
        const currentStandings = selectedSport.standings || [];
        const existingNames = currentStandings.map(s => s.team.toLowerCase().trim());

        const newEntries = registrations
          .filter(reg => {
            const name = (reg.isTeam ? reg.teamName : reg.name).toLowerCase().trim();
            return !existingNames.includes(name);
          })
          .map(reg => ({
            team: reg.isTeam ? reg.teamName : reg.name,
            played: 0, wins: 0, losses: 0, draws: 0, points: 0
          }));

        if (newEntries.length > 0) {
          updateSportData('standings', [...currentStandings, ...newEntries]);
        }
      }

      // B. CLEANUP: If a team is in Standings but NO LONGER in Registrations, remove it
      // Note: We only do this if registrations exist, to avoid wiping manual teams
      const currentStandings = selectedSport.standings || [];
      if (registrations.length > 0 && currentStandings.length > 0) {
          const regNames = registrations.map(r => (r.isTeam ? r.teamName : r.name).toLowerCase().trim());
          
          const cleanedStandings = currentStandings.filter(s => {
              const teamKey = s.team.toLowerCase().trim();
              // Keep the team if it's in registrations OR if it was added manually (no registration record)
              return regNames.includes(teamKey) || s.isManual; 
          });

          if (cleanedStandings.length !== currentStandings.length) {
              updateSportData('standings', cleanedStandings);
          }
      }
    }
  }, [selectedSport.id]);

  // 2. THE FIXED RECALCULATION LOGIC
  const recalculateStandings = () => {
    if (!selectedSport.matches || !selectedSport.standings) return;

    const statsMap = {};
    selectedSport.standings.forEach(s => {
      const key = s.team.toLowerCase().trim();
      statsMap[key] = { 
        team: s.team, 
        played: 0, wins: 0, losses: 0, draws: 0, points: 0,
        isManual: s.isManual // Preserve manual flag
      };
    });

    const roundMatches = selectedSport.matches.filter(m => 
      m.round.toLowerCase().includes('round') && m.winnerTeam
    );

    roundMatches.forEach(match => {
      const teamsArr = match.teams.split(' VS ').map(t => t.toLowerCase().trim());
      const teamAKey = teamsArr[0];
      const teamBKey = teamsArr[1];
      const winnerKey = match.winnerTeam.toLowerCase().trim();

      if (statsMap[teamAKey]) statsMap[teamAKey].played += 1;
      if (statsMap[teamBKey]) statsMap[teamBKey].played += 1;

      if (winnerKey === 'draw') {
        if (statsMap[teamAKey]) {
          statsMap[teamAKey].draws += 1;
          statsMap[teamAKey].points += (Number(selectedSport.drawPoints) || 1);
        }
        if (statsMap[teamBKey]) {
          statsMap[teamBKey].draws += 1;
          statsMap[teamBKey].points += (Number(selectedSport.drawPoints) || 1);
        }
      } else {
        if (statsMap[winnerKey]) {
          statsMap[winnerKey].wins += 1;
          statsMap[winnerKey].points += (Number(selectedSport.winPoints) || 3);
        }
        const loserKey = teamsArr.find(t => t !== winnerKey);
        if (loserKey && statsMap[loserKey]) {
          statsMap[loserKey].losses += 1;
        }
      }
    });

    updateSportData('standings', Object.values(statsMap));
  };

  const handleAddTeam = () => {
    const newTeamName = `TEAM ${selectedSport.standings.length + 1}`;
    // Added isManual: true so the cleanup logic doesn't delete manual teams
    const newTeam = { team: newTeamName, played: 0, wins: 0, losses: 0, draws: 0, points: 0, isManual: true };
    updateSportData('standings', [...(selectedSport.standings || []), newTeam]);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      {/* Rules Header */}
      <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100 shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-2">
            <h3 className="text-[10px] font-black uppercase text-blue-600 tracking-widest flex items-center gap-2">
              <Info size={12}/> Standings Controller
            </h3>
            <button 
              onClick={recalculateStandings}
              className="flex items-center gap-3 bg-slate-900 text-white text-[10px] font-black px-6 py-3 rounded-xl hover:bg-blue-600 transition-all uppercase italic shadow-lg active:scale-95"
            >
              <RefreshCw size={14} /> Sync Round Points
            </button>
          </div>
          
          <div className="flex gap-4">
            <div className="flex flex-col items-center bg-white p-2 px-4 rounded-xl border border-blue-100">
              <span className="text-[8px] font-black uppercase text-slate-400">Win Pts</span>
              <input type="number" className="w-8 text-center font-black text-blue-600 outline-none" value={selectedSport.winPoints || 3} onChange={(e) => updateSportData('winPoints', Number(e.target.value))} />
            </div>
            <div className="flex flex-col items-center bg-white p-2 px-4 rounded-xl border border-blue-100">
              <span className="text-[8px] font-black uppercase text-slate-400">Draw Pts</span>
              <input type="number" className="w-8 text-center font-black text-blue-600 outline-none" value={selectedSport.drawPoints || 1} onChange={(e) => updateSportData('drawPoints', Number(e.target.value))} />
            </div>
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900 text-white text-[9px] font-black uppercase">
              <tr>
                <th className="p-4">Team</th>
                <th className="p-4 text-center">P</th>
                <th className="p-4 text-center">W</th>
                <th className="p-4 text-center">L</th>
                <th className="p-4 text-center">D</th>
                <th className="p-4 text-center bg-slate-800">PTS</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortStandings(selectedSport.standings || []).map((s, idx) => {
                const masterIdx = selectedSport.standings.findIndex(item => item.team === s.team);
                return (
                  <tr key={`standing-${idx}`} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <input 
                        className="font-black uppercase italic text-xs outline-none bg-transparent w-full text-slate-900 focus:text-blue-600" 
                        value={s.team} 
                        onChange={(e) => {
                          const updated = [...selectedSport.standings];
                          updated[masterIdx].team = e.target.value; 
                          updateSportData('standings', updated);
                        }} 
                      />
                    </td>
                    <td className="text-center font-bold text-xs text-slate-500">{s.played || 0}</td>
                    <td className="text-center font-bold text-xs text-green-600">{s.wins || 0}</td>
                    <td className="text-center font-bold text-xs text-red-500">{s.losses || 0}</td>
                    <td className="text-center font-bold text-xs text-amber-500">{s.draws || 0}</td>
                    <td className="text-center">
                      <span className="bg-blue-600 text-white px-3 py-1 rounded-lg font-black text-xs shadow-md">
                        {s.points || 0}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => {
                          if(window.confirm(`Delete ${s.team}?`)) {
                            const filtered = selectedSport.standings.filter((_, i) => i !== masterIdx);
                            updateSportData('standings', filtered);
                          }
                      }} className="text-slate-300 hover:text-red-600 transition-colors"><Trash2 size={16}/></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        <button onClick={handleAddTeam} className="w-full py-5 bg-slate-50 text-[10px] font-black uppercase text-slate-400 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-2 border-t border-slate-100">
          <Plus size={14} /> Add Manual Team
        </button>
      </div>
    </div>
  );
};

export default StandingsTab;