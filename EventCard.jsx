import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, CalendarDays, ArrowRight } from 'lucide-react';

export default function EventCard({ event }) {
  const navigate = useNavigate();

  // We use event.title or event.name to match the :id param in App.js
  const eventId = event.name || event.title;

  return (
    <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-slate-100 group hover:-translate-y-2 transition-all duration-300">
      <div className="h-44 bg-slate-900 overflow-hidden relative">
        <img 
          src={event.image} 
          alt={event.name} 
          className="w-full h-full object-cover opacity-70 group-hover:scale-110 transition duration-500" 
        />
        <span className="absolute top-4 right-4 bg-blue-600 text-white text-[9px] font-black px-4 py-1.5 rounded-full uppercase italic tracking-[0.15em] shadow-lg">
          {event.status || 'Registration Open'}
        </span>
      </div>

      <div className="p-8">
        <h3 className="text-3xl font-black italic text-slate-900 uppercase tracking-tighter mb-4 group-hover:text-blue-600 transition-colors leading-none">
          {event.name}
        </h3>
        
        <div className="space-y-3 mb-8">
          <div className="flex items-center text-slate-500 font-black text-[10px] gap-3 uppercase tracking-wider">
            <MapPin size={16} className="text-blue-500" /> {event.venue}
          </div>
          <div className="flex items-center text-slate-500 font-black text-[10px] gap-3 uppercase tracking-wider">
            <CalendarDays size={16} className="text-blue-500" /> {event.date}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Detailed View Link */}
          <button 
            onClick={() => navigate(`/events/${eventId}`)}
            className="py-4 px-2 border-2 border-slate-100 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-[0.1em] hover:text-slate-900 hover:bg-slate-50 transition-all italic"
          >
            Details
          </button>

          {/* Registration Link */}
          <Link 
            to={`/register/${eventId}`} 
            className="flex items-center justify-center gap-2 py-4 px-2 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.1em] italic hover:bg-blue-600 transition-all shadow-lg shadow-blue-100"
          >
            Join <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}