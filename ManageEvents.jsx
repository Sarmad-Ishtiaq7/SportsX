import React, { useState, useEffect } from 'react';
import { Edit2, Trash2, Check, X, ChevronLeft, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({ 
    tournament: '', 
    name: '', 
    date: '', 
    location: '', 
    status: '',
    maxParticipants: '',
    type: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    const savedEvents = JSON.parse(localStorage.getItem('university_events') || '[]');
    const allRegs = JSON.parse(localStorage.getItem('all_registrations') || '[]');
    const allLive = JSON.parse(localStorage.getItem('live_sports_data') || '[]');

    const syncedEvents = savedEvents.map(event => {
      const liveData = allLive.find(s => String(s.id) === String(event.id));
      return liveData ? { ...event, status: liveData.status || event.status } : event;
    });

    setEvents(syncedEvents);
    setRegistrations(allRegs);
    localStorage.setItem('university_events', JSON.stringify(syncedEvents));
  }, []);

  const syncAllData = (updatedEvents) => {
    // 1. Update Management list
    localStorage.setItem('university_events', JSON.stringify(updatedEvents));
    setEvents(updatedEvents);

    // 2. Update Live Data WITHOUT deleting anything
    const allLive = JSON.parse(localStorage.getItem('live_sports_data') || '[]');
    const updatedLive = allLive.map(liveSport => {
      const match = updatedEvents.find(e => String(e.id) === String(liveSport.id));
      // If found in management, sync metadata. If NOT found, return as is (don't delete)
      return match ? { 
        ...liveSport, 
        status: match.status, 
        tournament: match.tournament, 
        location: match.location 
      } : liveSport;
    });
    localStorage.setItem('live_sports_data', JSON.stringify(updatedLive));
  };

  const getOccupiedSlots = (eventId) => registrations.filter(reg => reg.eventId === eventId).length;

  const handleEditClick = (event) => {
    setEditingId(event.id);
    setEditFormData({ 
      tournament: event.tournament || '', 
      name: event.name || '', 
      date: event.date || '', 
      location: event.location || event.venue || '', 
      status: event.status || 'Upcoming',
      maxParticipants: event.maxParticipants || 16,
      type: event.type || 'Team'
    });
  };

  const handleSave = (id) => {
    const updated = events.map(e => e.id === id ? { ...e, ...editFormData } : e);
    syncAllData(updated);
    setEditingId(null);
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this event from Management? (Note: It will remain on the Live Score Dashboard)")) {
      // ONLY filter out from the Management Events state and storage
      const updatedEvents = events.filter(e => e.id !== id);
      
      localStorage.setItem('university_events', JSON.stringify(updatedEvents));
      setEvents(updatedEvents);

      // Clean up registrations for this event as they are management-specific
      const updatedRegs = registrations.filter(reg => reg.eventId !== id);
      localStorage.setItem('all_registrations', JSON.stringify(updatedRegs));
      setRegistrations(updatedRegs);
      localStorage.removeItem(`registrations_${id}`);
      
      // We explicitly DO NOT touch 'live_sports_data' here.
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen bg-slate-50/50">
      <div className="flex justify-between items-center mb-8">
        <div>
           <button 
            onClick={() => navigate('/admin-dashboard')} 
            className="flex items-center text-slate-500 mb-2 hover:text-blue-600 font-bold transition-colors"
          >
            <ChevronLeft size={20} /> Back to Dashboard
          </button>
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">
            Event <span className="text-blue-600">Management</span>
          </h1>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/60 overflow-hidden border border-slate-100">
        <table className="w-full text-left">
          <thead>
            <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 border-b border-slate-100">
              <th className="p-8">Tournament</th>
              <th className="p-8">Schedule & Venue</th>
              <th className="p-8">Slots</th>
              <th className="p-8">Live Status</th>
              <th className="p-8 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {events.map((event) => {
              const occupied = getOccupiedSlots(event.id);
              const total = parseInt(event.maxParticipants) || 16;
              return (
                <tr key={event.id} className="hover:bg-blue-50/10 transition-all">
                  {editingId === event.id ? (
                    <>
                      <td className="p-6">
                        <input type="text" value={editFormData.tournament} className="w-full p-2 border-2 border-blue-600 rounded-lg text-sm font-bold uppercase" onChange={(e) => setEditFormData({...editFormData, tournament: e.target.value})} />
                      </td>
                      <td className="p-6 space-y-2">
                        <input type="date" value={editFormData.date} className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold" onChange={(e) => setEditFormData({...editFormData, date: e.target.value})} />
                        <input type="text" placeholder="Venue Location" value={editFormData.location} className="w-full p-2 border border-slate-200 rounded-lg text-xs font-bold" onChange={(e) => setEditFormData({...editFormData, location: e.target.value})} />
                      </td>
                      <td className="p-6">
                        <input type="number" value={editFormData.maxParticipants} className="w-20 p-2 border border-blue-200 rounded-lg text-xs font-bold" onChange={(e) => setEditFormData({...editFormData, maxParticipants: e.target.value})} />
                      </td>
                      <td className="p-6">
                        <select 
                          value={editFormData.status} 
                          className="p-2 border-2 border-blue-600 rounded-lg text-[10px] font-black uppercase outline-none bg-white" 
                          onChange={(e) => setEditFormData({...editFormData, status: e.target.value})}
                        >
                          <option value="Upcoming">Upcoming</option>
                          <option value="Registration Open">Registration Open</option>
                          <option value="Registration Closed">Registration Closed</option>
                          <option value="Started">Started</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                      <td className="p-6 text-right space-x-2 text-nowrap">
                        <button onClick={() => handleSave(event.id)} className="p-2 bg-blue-600 text-white rounded-lg hover:bg-slate-900 transition-all shadow-lg shadow-blue-200"><Check size={16}/></button>
                        <button onClick={() => setEditingId(null)} className="p-2 bg-slate-100 text-slate-400 rounded-lg hover:bg-slate-200"><X size={16}/></button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="p-8">
                        <div className="font-black text-slate-900 text-lg uppercase italic tracking-tighter leading-tight">{event.tournament}</div>
                        <div className="text-[10px] text-blue-600 uppercase font-black tracking-widest bg-blue-50 px-2 py-0.5 rounded-md inline-block mt-1">{event.name}</div>
                      </td>
                      <td className="p-8">
                        <div className="font-black text-xs text-slate-700">{event.date}</div>
                        <div className="flex items-center gap-1 text-slate-400 mt-1 font-bold text-[10px] uppercase">
                          <MapPin size={10} className="text-blue-500" />
                          {event.location || event.venue || "No Venue Set"}
                        </div>
                      </td>
                      <td className="p-8 font-black text-xs text-slate-900">{occupied} / {total}</td>
                      <td className="p-8">
                        <span className={`text-[9px] font-black px-4 py-2 rounded-xl uppercase italic tracking-widest border-2 ${
                          event.status === 'Registration Closed' ? 'bg-red-50 text-red-600 border-red-100' :
                          event.status === 'Started' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                          event.status === 'Registration Open' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                          event.status === 'Upcoming' ? 'bg-slate-50 text-slate-500 border-slate-100' :
                          event.status === 'Completed' ? 'bg-amber-100 text-amber-600 border-amber-200' :
                          'bg-white text-slate-400 border-slate-100'
                        }`}>
                          {event.status || 'Upcoming'}
                        </span>
                      </td>
                      <td className="p-8 text-right space-x-2 text-nowrap">
                        <button onClick={() => handleEditClick(event)} title="Edit Event" className="p-3 text-slate-400 hover:text-blue-600 transition-all hover:bg-blue-50 rounded-xl"><Edit2 size={18} /></button>
                        <button onClick={() => handleDelete(event.id)} title="Delete Event" className="p-3 text-slate-400 hover:text-red-600 transition-all hover:bg-red-50 rounded-xl"><Trash2 size={18} /></button>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}