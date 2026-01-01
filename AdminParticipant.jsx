import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ChevronLeft, Users, User, Eye, X, Edit2, Save, Download, Trophy } from 'lucide-react';

export default function Participants() {
  const [groupedRegs, setGroupedRegs] = useState({});
  const [allRegistrations, setAllRegistrations] = useState([]); 
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    // --- AUTO-SYNC DELETION LOGIC ---
    // 1. Get all registrations and all current events
    const savedRegs = JSON.parse(localStorage.getItem('all_registrations') || '[]');
    const currentEvents = JSON.parse(localStorage.getItem('university_events') || '[]');
    const currentEventIds = currentEvents.map(event => String(event.id));

    // 2. Filter out registrations whose eventId no longer exists in university_events
    // This ensures that if an event is deleted elsewhere, it disappears here too
    const syncedRegs = savedRegs.filter(reg => {
      // If the registration doesn't have an eventId (legacy), we keep it
      if (!reg.eventId) return true; 
      // Only keep if the eventId exists in the current events list
      return currentEventIds.includes(String(reg.eventId));
    });

    // 3. Update localStorage if we found and removed orphaned participants
    if (syncedRegs.length !== savedRegs.length) {
      localStorage.setItem('all_registrations', JSON.stringify(syncedRegs));
    }

    setAllRegistrations(syncedRegs);
    
    // 4. Group for UI
    const grouped = syncedRegs.reduce((acc, reg) => {
      const eventName = reg.sport || 'Uncategorized';
      if (!acc[eventName]) acc[eventName] = [];
      acc[eventName].push(reg);
      return acc;
    }, {});
    setGroupedRegs(grouped);
  };

  const exportToCSV = () => {
    if (allRegistrations.length === 0) return alert("No data to export!");
    const headers = ["Sport", "Entry Type", "Name/Team Name", "Captain/Individual", "User ID", "Roster"];
    const rows = allRegistrations.map(reg => [
      reg.sport,
      reg.isTeam ? "Team" : "Individual",
      reg.isTeam ? reg.teamName : reg.name,
      reg.name,
      reg.studentID || reg.studentId || "N/A",
      reg.players ? reg.players.join(" | ") : "N/A"
    ]);

    let csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `SportsX_Admin_Export_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEditClick = (entry) => {
    setEditData({ 
        ...entry, 
        studentID: entry.studentID || entry.studentId || '' 
    });
    setIsEditing(true);
    setSelectedEntry(entry);
  };

  const saveEdit = () => {
    const allRegs = JSON.parse(localStorage.getItem('all_registrations') || '[]');
    const updatedAll = allRegs.map(r => 
      r.registrationDate === editData.registrationDate ? { ...editData } : r
    );
    localStorage.setItem('all_registrations', JSON.stringify(updatedAll));

    if (editData.eventId) {
      const eventKey = `registrations_${editData.eventId}`;
      const eventRegs = JSON.parse(localStorage.getItem(eventKey) || '[]');
      const updatedEventRegs = eventRegs.map(r => 
        r.registrationDate === editData.registrationDate ? { ...editData } : r
      );
      localStorage.setItem(eventKey, JSON.stringify(updatedEventRegs));
    }
    
    setIsEditing(false);
    setSelectedEntry(null);
    loadData();
    alert("Roster record updated successfully in all systems!");
  };

  const handleDelete = (targetDate) => {
    if (window.confirm("Permanent Action: Remove this participant from the roster, standings, and match history?")) {
      const allRegs = JSON.parse(localStorage.getItem('all_registrations') || '[]');
      const entryToDelete = allRegs.find(r => r.registrationDate === targetDate);

      if (!entryToDelete) {
        alert("Record not found!");
        return;
      }

      const identifier = (entryToDelete.isTeam ? entryToDelete.teamName : entryToDelete.name).toLowerCase().trim();

      const updatedMaster = allRegs.filter(r => r.registrationDate !== targetDate);
      localStorage.setItem('all_registrations', JSON.stringify(updatedMaster));

      if (entryToDelete.eventId) {
        const eventKey = `registrations_${entryToDelete.eventId}`;
        const eventRegs = JSON.parse(localStorage.getItem(eventKey) || '[]');
        const updatedEventRegs = eventRegs.filter(r => r.registrationDate !== targetDate);
        localStorage.setItem(eventKey, JSON.stringify(updatedEventRegs));

        const cleanSportData = (keyName) => {
          const data = JSON.parse(localStorage.getItem(keyName) || '[]');
          const updated = data.map(sport => {
            if (String(sport.id) === String(entryToDelete.eventId)) {
              const newStandings = (sport.standings || []).filter(s => 
                s.team.toLowerCase().trim() !== identifier
              );

              const newMatches = (sport.matches || []).filter(match => {
                const matchTeams = match.teams.toLowerCase().split(' vs ').map(t => t.trim());
                return !matchTeams.includes(identifier);
              });

              return { ...sport, standings: newStandings, matches: newMatches };
            }
            return sport;
          });
          localStorage.setItem(keyName, JSON.stringify(updated));
        };

        cleanSportData('sports_data');
        cleanSportData('live_sports_data');
      }

      loadData();
      alert("Participant and all related data purged successfully.");
    }
  };

  return (
    <div className="p-10 max-w-7xl mx-auto min-h-screen bg-slate-50">
      <div className="flex justify-between items-center mb-10">
        <button onClick={() => navigate('/admin-dashboard')} className="flex items-center text-slate-500 hover:text-blue-600 font-bold transition-colors">
          <ChevronLeft size={20} /> Back to Dashboard
        </button>
        <button onClick={exportToCSV} className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-black uppercase italic hover:bg-blue-600 transition-all shadow-lg">
          <Download size={18} /> Export CSV
        </button>
      </div>

      <h1 className="text-4xl font-black italic uppercase mb-10">Roster <span className="text-blue-600">Management</span></h1>

      {Object.entries(groupedRegs).length > 0 ? (
        Object.entries(groupedRegs).map(([eventName, participants]) => (
          <div key={eventName} className="mb-12">
            <div className="bg-slate-900 text-white px-8 py-4 rounded-t-[2rem] flex justify-between items-center">
              <h2 className="text-xl font-black uppercase italic tracking-tighter">{eventName}</h2>
              <span className="bg-blue-600 text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest">{participants.length} Entries</span>
            </div>
            <div className="bg-white rounded-b-[2rem] shadow-xl overflow-hidden border border-slate-100 mb-6">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    <th className="p-6">Participant / Team</th>
                    <th className="p-6 text-center">User ID</th>
                    <th className="p-6 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {participants.map((reg, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="p-6">
                        <div className="cursor-pointer" onClick={() => setSelectedEntry(reg)}>
                          {reg.isTeam ? (
                            <>
                              <div className="flex items-center gap-2 text-blue-600 font-black uppercase italic">
                                <Users size={16} /> {reg.teamName}
                              </div>
                              <div className="text-[11px] text-slate-400 font-bold mt-1 uppercase tracking-tighter">Captain: {reg.name}</div>
                            </>
                          ) : (
                            <div className="flex items-center gap-2 font-bold text-slate-900">
                              <User size={16} className="text-slate-400" /> {reg.name}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-6 text-center font-black italic uppercase text-slate-500">
                        {reg.studentID || reg.studentId || 'N/A'}
                      </td>
                      <td className="p-6 text-right space-x-2">
                        <button onClick={() => handleEditClick(reg)} className="p-2 text-slate-400 hover:text-blue-600 transition-all hover:bg-blue-50 rounded-lg">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => handleDelete(reg.registrationDate)} className="p-2 text-slate-400 hover:text-red-600 transition-all hover:bg-red-50 rounded-lg">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-40 bg-white rounded-[3rem] border-2 border-dashed border-slate-200">
            <p className="text-slate-400 font-black uppercase italic tracking-widest">No participants found</p>
        </div>
      )}

      {selectedEntry && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden">
            <div className={`p-8 text-white transition-colors duration-500 ${isEditing ? 'bg-orange-500' : 'bg-blue-600'}`}>
              <div className="flex justify-between items-center mb-6">
                <button onClick={() => { setSelectedEntry(null); setIsEditing(false); }} className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1.5 rounded-full hover:bg-white/30 flex items-center gap-1">
                  <X size={14} /> Close
                </button>
                {!isEditing && (
                  <button onClick={() => handleEditClick(selectedEntry)} className="bg-white/20 p-2 rounded-xl hover:bg-white/40"><Edit2 size={18} /></button>
                )}
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-70">
                {isEditing ? "Editing Entry" : "Entry Details"}
              </p>
              {isEditing ? (
                <input 
                  className="bg-white/20 text-white text-2xl font-black uppercase italic p-3 rounded-xl outline-none w-full border-2 border-white/30"
                  value={editData.isTeam ? editData.teamName : editData.name}
                  onChange={(e) => setEditData(editData.isTeam ? {...editData, teamName: e.target.value} : {...editData, name: e.target.value})}
                />
              ) : (
                <h2 className="text-3xl font-black uppercase italic leading-tight">
                    {selectedEntry.isTeam ? selectedEntry.teamName : selectedEntry.name}
                </h2>
              )}
            </div>
            <div className="p-8 space-y-6">
               <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2">User ID (Official Identification)</p>
                  {isEditing ? (
                    <input 
                      className="w-full p-4 bg-slate-50 rounded-xl border-2 border-orange-100 focus:border-orange-500 outline-none font-bold text-slate-700" 
                      value={editData.studentID} 
                      onChange={(e) => setEditData({...editData, studentID: e.target.value})} 
                    />
                  ) : (
                    <p className="font-bold text-slate-700 uppercase italic bg-slate-50 p-4 rounded-xl">
                      {selectedEntry.studentID || selectedEntry.studentId || 'N/A'}
                    </p>
                  )}
               </div>
               {isEditing && (
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Event Category</p>
                   <input 
                      className="w-full p-4 bg-slate-50 rounded-xl border-2 border-orange-100 focus:border-orange-500 outline-none font-bold text-slate-700" 
                      value={editData.sport} 
                      onChange={(e) => setEditData({...editData, sport: e.target.value})} 
                    />
                </div>
               )}
               {isEditing ? (
                  <button onClick={saveEdit} className="w-full bg-orange-500 text-white p-5 rounded-2xl font-black uppercase italic hover:bg-slate-900 transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-100">
                    <Save size={18} /> Save Changes
                  </button>
               ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase italic">
                        <Trophy size={14}/> Registered for {selectedEntry.sport}
                    </div>
                    <button onClick={() => setSelectedEntry(null)} className="w-full bg-slate-900 text-white p-5 rounded-2xl font-black uppercase italic">Done</button>
                  </div>
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}