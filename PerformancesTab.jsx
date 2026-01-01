import React from 'react';
import { Trash2, Medal, X, RefreshCw, Plus } from 'lucide-react';

const PerformancesTab = ({ selectedSport, updateSportData }) => (
  <div className={`grid grid-cols-1 ${selectedSport.performances.length === 1 ? 'max-w-2xl mx-auto' : 'md:grid-cols-2'} gap-6`}>
    {selectedSport.performances.map((perf, pIdx) => (
      <div key={`perf-cat-${pIdx}`} className="bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden flex flex-col">
        <div className="bg-slate-900 p-5 flex justify-between items-center">
          <div className="flex-1">
            <span className="text-[9px] font-black text-blue-400 uppercase tracking-[0.2em] block mb-1">Performance Category</span>
            <input className="bg-transparent text-white font-black uppercase italic text-lg outline-none w-full border-b border-transparent focus:border-blue-500 transition-all" value={perf.category} onChange={(e) => {
                const u = [...selectedSport.performances]; u[pIdx].category = e.target.value; updateSportData('performances', u);
            }} />
          </div>
          <button onClick={() => updateSportData('performances', selectedSport.performances.filter((_, i) => i !== pIdx))} className="text-slate-500 hover:text-red-500 ml-4 p-2 hover:bg-white/10 rounded-full transition-all">
            <Trash2 size={20}/>
          </button>
        </div>

        <div className="p-0 flex-1 overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase">
              <tr>
                <th className="p-4 text-center w-16">Rank</th>
                <th className="p-4">Participant Name</th>
                <th className="p-4 text-center w-28">Score</th>
                <th className="p-4 text-center w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {perf.players.map((player, plIdx) => {
                const isGold = plIdx === 0;
                const isSilver = plIdx === 1;
                const isBronze = plIdx === 2;
                return (
                  <tr key={`player-${pIdx}-${plIdx}`} className="group hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto transition-all ${isGold ? 'bg-amber-100 text-amber-600 shadow-sm border border-amber-200' : isSilver ? 'bg-slate-100 text-slate-500 border border-slate-200' : isBronze ? 'bg-orange-100 text-orange-700 border border-orange-200' : 'text-slate-300 font-black'}`}>
                        {plIdx < 3 ? <Medal size={18} fill="currentColor" /> : <span className="text-xs">{plIdx + 1}</span>}
                      </div>
                    </td>
                    <td className="p-4">
                      <input className={`bg-transparent font-black uppercase italic text-sm outline-none w-full border-b border-transparent focus:border-blue-500 ${plIdx < 3 ? 'text-slate-900' : 'text-slate-600'}`} placeholder="ENTER NAME" value={player.name} onChange={(e) => {
                          const u = [...selectedSport.performances]; u[pIdx].players[plIdx].name = e.target.value; updateSportData('performances', u);
                      }} />
                    </td>
                    <td className="p-4">
                      <input className={`w-full rounded-xl font-black text-center text-base py-2.5 outline-none border-2 transition-all ${isGold ? 'bg-amber-50 border-amber-200 text-amber-700 focus:bg-white focus:border-amber-400' : isSilver ? 'bg-slate-50 border-slate-200 text-slate-600 focus:bg-white focus:border-slate-400' : isBronze ? 'bg-orange-50 border-orange-200 text-orange-800 focus:bg-white focus:border-orange-400' : 'bg-slate-100 border-transparent text-slate-800 focus:bg-white focus:border-blue-600'}`} placeholder="0" value={player.score} onChange={(e) => {
                          const u = [...selectedSport.performances]; u[pIdx].players[plIdx].score = e.target.value; updateSportData('performances', u);
                      }} />
                    </td>
                    <td className="p-4 text-center">
                      <button onClick={() => {
                          const u = [...selectedSport.performances]; u[pIdx].players = u[pIdx].players.filter((_, i) => i !== plIdx); updateSportData('performances', u);
                        }} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all"><X size={18}/></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="p-4 bg-slate-50 flex gap-2">
            <button onClick={() => {
                const u = [...selectedSport.performances]; u[pIdx].players.push({ name: '', score: '' }); updateSportData('performances', u);
              }} className="flex-1 py-3 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase text-slate-500 hover:text-blue-600 hover:border-blue-200 shadow-sm transition-all">+ Add Entry</button>
            <button onClick={() => {
                const u = [...selectedSport.performances]; u[pIdx].players.sort((a, b) => parseInt(b.score || 0) - parseInt(a.score || 0)); updateSportData('performances', u);
              }} title="Sort" className="px-4 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-indigo-600 hover:border-indigo-200 shadow-sm transition-all"><RefreshCw size={14} /></button>
          </div>
        </div>
      </div>
    ))}
    <button onClick={() => updateSportData('performances', [...selectedSport.performances, { category: 'NEW PERFORMANCE', players: [] }])} className="border-4 border-dashed border-slate-200 rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-slate-300 hover:text-blue-500 hover:border-blue-200 hover:bg-blue-50/30 transition-all group">
        <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-50 transition-all"><Plus size={32} /></div>
        <span className="text-[10px] font-black uppercase mt-4 tracking-widest">New Leaderboard</span>
    </button>
  </div>
);

export default PerformancesTab;