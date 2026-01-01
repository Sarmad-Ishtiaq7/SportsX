import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Trophy, UserCheck, User } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Transition to glass effect after 50px of scrolling
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav 
      className={`fixed w-full z-[100] top-0 transition-all duration-500 px-4 md:px-8 
      ${scrolled 
        ? 'bg-slate-900/70 backdrop-blur-lg border-b border-white/10 py-3 shadow-2xl' // Glass Effect on Scroll
        : 'bg-slate-950 py-6' // Solid Color at Top
      }`}
    >
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        
        {/* LOGO */}
        <Link to="/" className="flex items-center space-x-2 group">
          <div className="bg-blue-600 p-2 rounded-xl group-hover:scale-110 transition-transform shadow-lg shadow-blue-600/20">
            <Trophy className="text-white" size={20} />
          </div>
          <span className="font-black text-2xl italic tracking-tighter uppercase text-white">
            Sports<span className="text-blue-500">X</span>
          </span>
        </Link>

        {/* DESKTOP LINKS */}
        <div className="hidden md:flex items-center space-x-8">
          <Link to="/" className="font-bold uppercase text-[11px] tracking-widest text-white/80 hover:text-white transition-colors">Home</Link>
          <Link to="/events" className="font-bold uppercase text-[11px] tracking-widest text-white/80 hover:text-white transition-colors">Events</Link>
          <Link to="/results" className="font-bold uppercase text-[11px] tracking-widest text-white/80 hover:text-white transition-colors">Results</Link>
          
          {/* My Status */}
          <Link 
            to="/check-status" 
            className="flex items-center gap-2 border border-white/20 bg-white/5 px-4 py-2 rounded-full transition-all hover:bg-white/10 group backdrop-blur-md"
          >
            <UserCheck size={16} className="text-blue-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-white">My Status</span>
          </Link>

          {/* My Profile */}
          <Link 
            to="/profile" 
            className="flex items-center gap-2 text-white/80 hover:text-blue-400 transition-colors group"
          >
            <User size={18} className="text-white/60 group-hover:text-blue-500 transition-colors" />
            <span className="font-bold uppercase text-[11px] tracking-widest">My Profile</span>
          </Link>

          <Link to="/login-student" className="bg-blue-600 px-6 py-2.5 rounded-full font-black text-xs uppercase italic tracking-wider text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">
            Login
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden p-2 text-white" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* MOBILE MENU */}
      {isOpen && (
        <div className="md:hidden fixed inset-x-4 top-24 bg-slate-900/95 backdrop-blur-2xl p-6 space-y-4 pb-10 rounded-[2.5rem] border border-white/10 shadow-2xl animate-in fade-in zoom-in-95 duration-300">
          <Link to="/" onClick={() => setIsOpen(false)} className="block font-black uppercase italic text-lg text-white">Home</Link>
          <Link to="/events" onClick={() => setIsOpen(false)} className="block font-black uppercase italic text-lg text-white">Events</Link>
          <Link to="/results" onClick={() => setIsOpen(false)} className="block font-black uppercase italic text-lg text-white">Results</Link>
          <div className="h-px bg-white/10 my-2" />
          <Link to="/check-status" onClick={() => setIsOpen(false)} className="flex items-center gap-3 font-black uppercase italic text-lg text-blue-400">
            <UserCheck size={20} /> My Status
          </Link>
          <div className="pt-4 flex flex-col gap-3">
            <Link to="/login-student" onClick={() => setIsOpen(false)} className="bg-blue-600 text-center py-4 rounded-2xl font-black uppercase italic text-white">Login</Link>
          </div>
        </div>
      )}
    </nav>
  );
}