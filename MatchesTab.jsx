import React, { useState } from 'react';
import { Trash2, RotateCcw, Plus, Scale, Trophy, Save, Lock, Unlock } from 'lucide-react';

// --- SUB-COMPONENT FOR SCORE EDITING ---
const LocalScoreInput = ({ initialScore, onSave }) => {
  const [draftScore, setDraftScore] = useState(initialScore);
  const hasChanged = draftScore !== initialScore;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative group">
        <input 
          className={`min-w-[50px] max-w-[110px] h-9 bg-slate-900 rounded-xl text-white text-xs font-black italic text-center outline-none border-2 transition-all px-2 ${
            hasChanged ? 'border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]' : 'border-slate-800 focus:border-blue-500'
          }`}
          value={draftScore} 
          placeholder="0-0" 
          onChange={(e) => setDraftScore(e.target.value)} 
        />
        {hasChanged && (
          <button 
            onClick={() => onSave(draftScore)}
            className="absolute -right-8 top-1/2 -translate-y-1/2 bg-blue-600 text-white p-1.5 rounded-lg shadow-lg hover:bg-blue-500 animate-in fade-in zoom-in"
          >
            <Save size={12} />
          </button>
        )}
      </div>
    </div>
  );
};

const MatchesTab = ({ 
  selectedSport, 
  matchFilter, 
  setMatchFilter, 
  updateSportData, 
  undoMatchResult, 
  deleteMatchAndSyncPoints, 
  handleMatchWinner 
}) => {

  // --- THE MASTER SYNC FUNCTION ---
  const executeMasterSync = (updatedMatches, newStatus, forceWinner = null) => {
    // --- START RECALCULATION BLOCK ---
    // This ensures standings update whenever matches change
    let updatedStandings = [...(selectedSport.standings || [])].map(team => ({
      ...team, played: 0, wins: 0, losses: 0, draws: 0, points: 0
    }));

    updatedMatches.forEach(m => {
      if (m.round.toLowerCase().includes('round') && m.winnerTeam) {
        const teams = m.teams.split(' VS ').map(t => t.trim());
        const winner = m.winnerTeam.trim();

        updatedStandings = updatedStandings.map(s => {
          if (!teams.includes(s.team)) return s;
          
          let { played, wins, losses, draws, points } = s;
          played += 1;

          if (winner === 'DRAW') {
            draws += 1;
            points += (Number(selectedSport.drawPoints) || 1);
          } else if (s.team === winner) {
            wins += 1;
            points += (Number(selectedSport.winPoints) || 3);
          } else {
            losses += 1;
          }
          return { ...s, played, wins, losses, draws, points };
        });
      }
    });
    // --- END RECALCULATION BLOCK ---

    updateSportData('matches', updatedMatches);
    updateSportData('status', newStatus);
    updateSportData('standings', updatedStandings); // Push recalculated standings
    
    if (forceWinner === 'CLEAR') updateSportData('tournamentWinner', null);
    else if (forceWinner) updateSportData('tournamentWinner', forceWinner);

    // 1. Sync university_events
    const savedEvents = JSON.parse(localStorage.getItem('university_events') || '[]');
    const updatedEvents = savedEvents.map(ev => {
      if (String(ev.id) === String(selectedSport.id)) {
        const updatedEv = { ...ev, status: newStatus }; 
        if (forceWinner === 'CLEAR') { delete updatedEv.champion; }
        else if (forceWinner) { updatedEv.champion = forceWinner; }
        return updatedEv;
      }
      return ev;
    });
    localStorage.setItem('university_events', JSON.stringify(updatedEvents));

    // 2. Sync live_sports_data
    const allLive = JSON.parse(localStorage.getItem('live_sports_data') || '[]');
    const updatedLive = allLive.map(s => 
      String(s.id) === String(selectedSport.id) ? { 
        ...s, 
        status: newStatus, 
        matches: updatedMatches,
        standings: updatedStandings, // Persist standings here too
        tournamentWinner: (forceWinner === 'CLEAR' ? null : (forceWinner || s.tournamentWinner)) 
      } : s
    );
    localStorage.setItem('live_sports_data', JSON.stringify(updatedLive));
  };

  const declareWinner = (matchIdx, winnerName) => {
    const match = selectedSport.matches[matchIdx];
    // Create updated matches array locally to pass to sync
    const newMatches = [...selectedSport.matches];
    newMatches[matchIdx] = { ...newMatches[matchIdx], winnerTeam: winnerName };

    if (match.round.toLowerCase().includes('final') && winnerName !== 'DRAW') {
      if (window.confirm(`Is ${winnerName} the overall winner?`)) {
        handleMatchWinner(matchIdx, winnerName);
        executeMasterSync(newMatches, 'Completed', winnerName);
      }
    } else {
      handleMatchWinner(matchIdx, winnerName);
      executeMasterSync(newMatches, 'Started');
    }
  };

  const handleUndo = (originalIdx) => {
    undoMatchResult(originalIdx);
    const cleaned = [...selectedSport.matches];
    cleaned[originalIdx].winnerTeam = null;
    const isFinal = cleaned[originalIdx].round.toLowerCase().includes('final');
    executeMasterSync(cleaned, 'Started', isFinal ? 'CLEAR' : null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center px-2">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${selectedSport.matches.length > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">Live Sync Active</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
            <button 
              title="Open Registration"
              onClick={() => executeMasterSync(selectedSport.matches, 'Registration Open')}
              className={`p-1.5 rounded-lg transition-all ${selectedSport.status === 'Registration Open' ? 'bg-white shadow-sm text-green-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <Unlock size={14}/>
            </button>
            <button 
              title="Close Registration"
              onClick={() => executeMasterSync(selectedSport.matches, 'Registration Closed')}
              className={`p-1.5 rounded-lg transition-all ${selectedSport.status === 'Registration Closed' ? 'bg-white shadow-sm text-red-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <Lock size={14}/>
            </button>
          </div>

          <div className={`text-[9px] font-black px-3 py-1.5 rounded-full uppercase border-2 ${
            selectedSport.status === 'Completed' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
            selectedSport.status === 'Registration Open' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
            'bg-slate-50 text-slate-600 border-slate-100'
          }`}>
            {selectedSport.status || 'Started'}
          </div>
        </div>
      </div>

      {selectedSport.tournamentWinner && (
        <div className="bg-gradient-to-r from-amber-500 to-yellow-600 p-6 rounded-3xl flex items-center gap-4 shadow-xl">
          <Trophy className="text-white" size={32} />
          <div>
            <p className="text-[10px] font-black text-white/80 uppercase italic">Tournament Champion</p>
            <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">{selectedSport.tournamentWinner}</h3>
          </div>
        </div>
      )}

      <div className="flex justify-center border-b border-slate-100 pb-2 gap-4">
        {['All', 'Round', 'Qualifier', 'Final'].map(f => (
          <button 
            key={f} 
            onClick={() => setMatchFilter(f)} 
            className={`text-[10px] font-black uppercase italic ${matchFilter === f ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400'}`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {selectedSport.matches
          .filter(m => matchFilter === 'All' ? true : m.round.toLowerCase().includes(matchFilter.toLowerCase()))
          .map((m, idx) => {
            const originalIdx = selectedSport.matches.indexOf(m);
            const teamsArr = m.teams.split(' VS ');
            const isDraw = m.winnerTeam === 'DRAW';

            return (
              <div key={originalIdx} className={`bg-white rounded-2xl p-4 border-2 transition-all relative ${m.winnerTeam ? (isDraw ? 'border-amber-400 bg-amber-50/20' : 'border-green-500 bg-green-50/20') : 'border-slate-100'}`}>
                <div className="flex justify-between items-center mb-4 border-b border-slate-50 pb-2">
                  <input className="text-[9px] font-black uppercase text-blue-600 bg-transparent outline-none" value={m.round} onChange={(e) => {
                      const u = [...selectedSport.matches]; u[originalIdx].round = e.target.value; executeMasterSync(u, 'Started');
                  }} />
                  <div className="flex items-center gap-3">
                    {m.winnerTeam && (
                      <button onClick={() => handleUndo(originalIdx)} className="text-red-500 text-[8px] font-black uppercase flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-red-100">
                        <RotateCcw size={10}/> Undo
                      </button>
                    )}
                    <button onClick={() => {
                        const remaining = selectedSport.matches.filter((_, i) => i !== originalIdx);
                        deleteMatchAndSyncPoints(originalIdx);
                        executeMasterSync(remaining, 'Started');
                    }} className="text-slate-300 hover:text-red-600">
                      <Trash2 size={14}/>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center flex-1">
                    <select disabled={!!m.winnerTeam} className="text-[11px] font-black uppercase italic text-center w-full bg-transparent outline-none" value={teamsArr[0]} onChange={(e) => {
                        const u = [...selectedSport.matches]; const p = u[originalIdx].teams.split(' VS '); p[0] = e.target.value; u[originalIdx].teams = p.join(' VS '); executeMasterSync(u, 'Started');
                    }}>
                      <option value="TBD">Team 1</option>
                      {selectedSport.standings?.map((t) => <option key={t.team} value={t.team}>{t.team}</option>)}
                    </select>
                    {!m.winnerTeam && teamsArr[0] !== 'TBD' && <button onClick={() => declareWinner(originalIdx, teamsArr[0])} className="mt-2 text-[8px] font-black bg-slate-900 text-white px-3 py-1 rounded-md">WIN</button>}
                    {m.winnerTeam === teamsArr[0] && <span className="mt-2 text-[8px] font-black text-green-600 uppercase italic">Winner</span>}
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <LocalScoreInput initialScore={m.score} onSave={(s) => { const u = [...selectedSport.matches]; u[originalIdx].score = s; executeMasterSync(u, 'Started'); }} />
                    {!m.winnerTeam && teamsArr[0] !== 'TBD' && teamsArr[1] !== 'TBD' && (
                       <button onClick={() => declareWinner(originalIdx, 'DRAW')} className="text-[8px] font-black bg-slate-100 text-slate-500 px-3 py-1 rounded-md flex items-center gap-1 hover:bg-amber-500 hover:text-white transition-all">
                        <Scale size={10}/> DRAW
                       </button>
                    )}
                    {isDraw && <span className="text-[8px] font-black text-amber-600 uppercase italic">Draw</span>}
                  </div>

                  <div className="flex flex-col items-center flex-1">
                    <select disabled={!!m.winnerTeam} className="text-[11px] font-black uppercase italic text-center w-full bg-transparent outline-none" value={teamsArr[1]} onChange={(e) => {
                        const u = [...selectedSport.matches]; const p = u[originalIdx].teams.split(' VS '); p[1] = e.target.value; u[originalIdx].teams = p.join(' VS '); executeMasterSync(u, 'Started');
                    }}>
                      <option value="TBD">Team 2</option>
                      {selectedSport.standings?.map((t) => <option key={t.team} value={t.team}>{t.team}</option>)}
                    </select>
                    {!m.winnerTeam && teamsArr[1] !== 'TBD' && <button onClick={() => declareWinner(originalIdx, teamsArr[1])} className="mt-2 text-[8px] font-black bg-slate-900 text-white px-3 py-1 rounded-md">WIN</button>}
                    {m.winnerTeam === teamsArr[1] && <span className="mt-2 text-[8px] font-black text-green-600 uppercase italic">Winner</span>}
                  </div>
                </div>
              </div>
            );
          })}
        
        <button 
          onClick={() => {
            const newMatch = { teams: 'TBD VS TBD', score: '0-0', round: (matchFilter === 'All' ? 'Round' : matchFilter), winnerTeam: null };
            executeMasterSync([newMatch, ...selectedSport.matches], 'Started');
          }} 
          className="border-2 border-dashed border-slate-200 rounded-2xl p-4 flex items-center justify-center gap-2 text-slate-300 font-black uppercase text-[10px] hover:border-blue-400 hover:text-blue-500 transition-all min-h-[120px]"
        >
          <Plus size={14}/> Add New Match
        </button>
      </div>
    </div>
  );
};

export default MatchesTab;