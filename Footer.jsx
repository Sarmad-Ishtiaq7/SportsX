import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Trophy, Mail, Instagram, Twitter, Youtube, 
  Facebook, MapPin, Headphones, User, Linkedin, Music2 
} from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-white py-16 px-6 md:px-12 border-t border-white/5">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        
        {/* Brand Section */}
        <div className="space-y-4">
          <Link to="/" className="flex items-center space-x-2">
            <div className="bg-blue-600 p-2 rounded-xl">
              <Trophy className="text-white" size={20} />
            </div>
            <span className="font-black text-2xl italic tracking-tighter uppercase">
              Sports<span className="text-blue-500">X</span>
            </span>
          </Link>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] leading-relaxed">
            The heart of Sports. <br/> Track scores, join events, <br/> and stay updated.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-black uppercase italic text-blue-500 mb-6 tracking-tighter">Quick Links</h4>
          <ul className="space-y-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><Link to="/events" className="hover:text-white transition-colors">Events</Link></li>
            <li><Link to="/results" className="hover:text-white transition-colors">Results</Link></li>
            <li><Link to="/check-status" className="hover:text-white transition-colors">My Status</Link></li>
            <li>
              <Link to="/profile" className="flex items-center gap-2 hover:text-white transition-colors text-blue-400/80">
                <User size={12} /> My Profile
              </Link>
            </li>
          </ul>
        </div>

        {/* Support Section */}
        <div>
          <h4 className="font-black uppercase italic text-blue-500 mb-6 tracking-tighter flex items-center gap-2">
            <Headphones size={16}/> Support
          </h4>
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-slate-400">
              <Mail size={16} className="text-blue-500" />
              <span className="text-[11px] font-bold uppercase">support@sportsx.com</span>
            </div>
            <div className="flex items-start gap-3 text-slate-400">
              <MapPin size={16} className="text-blue-500 mt-0.5" />
              <span className="text-[11px] font-bold uppercase leading-tight">
                Athlete Help Desk<br/>Building B, Level 2
              </span>
            </div>
          </div>
        </div>

        {/* Community Section with Brand-Colored Hovers */}
        <div>
          <h4 className="font-black uppercase italic text-blue-500 mb-6 tracking-tighter">Community</h4>
          <div className="grid grid-cols-3 gap-3">
            <a href="#" className="p-3 bg-white/5 rounded-xl transition-all flex items-center justify-center text-slate-400 hover:text-white hover:bg-pink-600 border border-white/5 shadow-lg hover:shadow-pink-600/20">
              <Instagram size={18} />
            </a>
            <a href="#" className="p-3 bg-white/5 rounded-xl transition-all flex items-center justify-center text-slate-400 hover:text-white hover:bg-blue-700 border border-white/5 shadow-lg hover:shadow-blue-700/20">
              <Facebook size={18} />
            </a>
            <a href="#" className="p-3 bg-white/5 rounded-xl transition-all flex items-center justify-center text-slate-400 hover:text-white hover:bg-black border border-white/10 shadow-lg hover:shadow-white/5">
              <Music2 size={18} />
            </a>
            <a href="#" className="p-3 bg-white/5 rounded-xl transition-all flex items-center justify-center text-slate-400 hover:text-white hover:bg-sky-500 border border-white/5 shadow-lg hover:shadow-sky-500/20">
              <Twitter size={18} />
            </a>
            <a href="#" className="p-3 bg-white/5 rounded-xl transition-all flex items-center justify-center text-slate-400 hover:text-white hover:bg-red-600 border border-white/5 shadow-lg hover:shadow-red-600/20">
              <Youtube size={18} />
            </a>
            <a href="#" className="p-3 bg-white/5 rounded-xl transition-all flex items-center justify-center text-slate-400 hover:text-white hover:bg-blue-800 border border-white/5 shadow-lg hover:shadow-blue-800/20">
              <Linkedin size={18} />
            </a>
          </div>
          <p className="mt-4 text-[9px] font-bold uppercase tracking-widest text-slate-600 text-center italic">Join the Movement</p>
        </div>
      </div>

      {/* Bottom Bar with Functional Legal Links */}
      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[9px] font-bold uppercase tracking-[0.4em] text-slate-700">
        <p>© 2025 SportsX Portal.</p>
        <div className="flex gap-6">
           <Link to="/legal" className="hover:text-blue-500 transition-colors">Privacy</Link>
           <Link to="/legal" className="hover:text-blue-500 transition-colors">Terms</Link>
           <Link to="/legal" className="hover:text-blue-500 transition-colors">Cookies</Link>
        </div>
      </div>
    </footer>
  );
}