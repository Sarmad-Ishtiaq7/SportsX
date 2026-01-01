import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trophy, Users, ArrowRight, Star, Shield, Zap, Activity, Award, Medal, Dumbbell, ChevronRight, Layout, BarChart3 } from 'lucide-react';

const useReveal = (onReveal) => {
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('opacity-100', 'translate-y-0');
          entry.target.classList.remove('opacity-0', 'translate-y-10');
          if (onReveal) onReveal();
        }
      },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [onReveal]);
  return ref;
};

// UPDATED BRAND COMPONENT: X is much bigger, slightly tilted, and just touches the 's'
const SportsXBrand = ({ className = "" }) => (
  <span className={`inline-flex items-center group/brand cursor-default ${className}`}>
    <span className="tracking-tighter">Sports</span>
    <span className="text-white font-black text-[1.6em] ml-[0.05em] italic inline-block transform rotate-[8deg] transition-all duration-300 group-hover/brand:scale-110 group-hover/brand:drop-shadow-[0_0_20px_rgba(255,255,255,0.9)] drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]">
      X
    </span>
  </span>
);

export default function Home() {
  const [activeEvents, setActiveEvents] = useState([]);
  const [scrollY, setScrollY] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  
  const battlegroundRef = useRef(null);

  // Smooth Scroll logic - strictly no registration redirect here
  const handleJoinArena = (e) => {
    e.preventDefault();
    battlegroundRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleHistoryReveal = () => {
    if (!showConfetti) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
    }
  };

  const revealFeatures = useReveal();
  const revealBattleground = useReveal();
  const revealHistory = useReveal(handleHistoryReveal);
  const revealStats = useReveal();

  useEffect(() => {
    const events = JSON.parse(localStorage.getItem('university_events') || '[]');
    setActiveEvents(events.slice(0, 3)); 

    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="bg-white min-h-screen w-full overflow-x-hidden">
      
      {/* --- SECTION 1: HERO SECTION --- */}
      <div className="px-0 md:px-0"> 
        <div className="relative h-screen flex items-center justify-center overflow-hidden bg-slate-950">
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-950/40 to-blue-900/20 z-10" />
            <img 
              src="https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=1920" 
              alt="Sports Background"
              className="w-full h-full object-cover opacity-60"
            />
            <div className="absolute inset-0 backdrop-blur-[2px] z-10" />
          </div>

          <div className="relative z-20 text-center px-6 max-w-6xl mx-auto flex flex-col justify-center h-full">
            <div className="animate-in fade-in slide-in-from-top-4 duration-1000 mb-8 flex justify-center">
              <div className="relative px-6 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md overflow-hidden">
                <span className="text-[10px] md:text-xs font-black tracking-[0.4em] uppercase flex items-center gap-4 animate-color-text">
                  <span className="h-[1px] w-8 animate-color-bg hidden md:block"></span>
                  THE OFFICIAL <SportsXBrand /> PORTAL
                  <span className="h-[1px] w-8 animate-color-bg hidden md:block"></span>
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-shimmer" />
              </div>
            </div>

            <div className="animate-in fade-in zoom-in duration-1000">
              <h1 className="font-sporty text-6xl md:text-8xl lg:text-[7.5rem] text-white font-black leading-[0.9] mb-8 uppercase italic tracking-tighter">
                DRIVEN BY <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-blue-200 to-blue-500 animate-gradient">PASSION</span>
              </h1>
              <p className="text-slate-300 text-lg md:text-xl mb-12 max-w-2xl mx-auto leading-relaxed font-light">
                Unleash your potential and compete with the best at <br className="hidden md:block" />
                <span className="animate-color-text font-black italic tracking-wider text-2xl border-b-2 border-blue-500 pb-1 uppercase">
                  <SportsXBrand />
                </span>
              </p>

              <div className="flex flex-col sm:flex-row gap-4 md:gap-6 justify-center items-center">
                <button 
                  onClick={handleJoinArena}
                  className="group relative px-12 py-5 bg-blue-600 text-white font-bold text-lg rounded-full overflow-hidden transition-all hover:scale-105 shadow-[0_0_40px_rgba(37,99,235,0.3)]"
                >
                  <span className="relative z-10 uppercase italic">Join the Arena</span>
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                </button>
                <Link to="/results" className="px-12 py-5 bg-white/10 text-white font-bold text-lg rounded-full border border-white/20 backdrop-blur-xl hover:bg-white/20 transition-all uppercase italic">
                  View Scoreboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="h-12 bg-white" />

      {/* --- SECTION 2: DARK BLUE FEATURES --- */}
      <div ref={revealFeatures} className="px-4 md:px-12 opacity-0 translate-y-10 transition-all duration-1000 ease-out">
        <section className="relative bg-[#0f172a] rounded-[3rem] md:rounded-[4rem] overflow-hidden p-8 md:p-16 min-h-[85vh] flex items-center shadow-[0_40px_100px_rgba(0,0,0,0.4)] border border-white/5">
          <div className="absolute top-1/4 left-0 w-[500px] h-[500px] bg-blue-500/10 blur-[150px] rounded-full" />
          
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative w-full">
            
            <div className="lg:col-span-5 z-10">
              <div className="mb-6">
                <div className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/80 text-[10px] font-bold uppercase tracking-[0.2em] italic mb-6">
                  Features
                </div>
                <h2 className="text-white font-black text-5xl md:text-7xl uppercase italic leading-[0.9] mb-8 tracking-tighter">
                  NEXT-GEN <br /> <span className="text-blue-400">EXPERIENCE</span>
                </h2>
              </div>
              
              <div className="space-y-8 mb-10">
                <FeatureItemSmall icon={<BarChart3 size={18} />} title="Elite Performance Tracking" desc="Advanced metrics to monitor every move and score." />
                <FeatureItemSmall icon={<Zap size={18} />} title="Instant Match Updates" desc="Zero-latency synchronization for all live events." />
                <FeatureItemSmall icon={<Layout size={18} />} title="Live Dynamic Leaderboards" desc="Experience real-time shifts in ranking as the action unfolds." />
              </div>

              <p className="text-slate-400 text-sm md:text-base font-medium mb-10 max-w-sm leading-relaxed italic">
                Experience sports management like never before with our high-fidelity tracking and real-time arena synchronization.
              </p>

              <button onClick={handleJoinArena} className="inline-block bg-[#00f2fe] hover:bg-[#00e0ea] text-slate-900 font-black px-12 py-4 rounded-full text-xs uppercase italic transition-all shadow-[0_0_25px_rgba(0,242,254,0.4)] hover:scale-105">
                Join the Arena
              </button>
            </div>

            <div className="lg:col-span-7 relative">
              <div className="grid grid-cols-2 gap-5 relative pt-10 pr-4">
                
                <div className="group bg-slate-900 rounded-[2.5rem] aspect-video flex flex-col items-center justify-center relative overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.3)] animate-float border border-white/5">
                   <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent" />
                   <h4 className="relative italic leading-none tracking-tighter flex items-center">
                     <span className="text-blue-500 font-black text-4xl md:text-5xl">Sports</span>
                     <span className="text-white font-black text-7xl md:text-8xl ml-[0.05em] inline-block transform rotate-[8deg] drop-shadow-[0_0_25px_rgba(255,255,255,0.7)]">X</span>
                   </h4>
                   <div className="mt-2 h-1 w-12 bg-blue-500 rounded-full animate-width-grow" />
                </div>
                
                <div className="group relative bg-[#1e293b] border border-white/10 rounded-[2.5rem] aspect-video overflow-hidden shadow-xl transition-all duration-500 hover:-translate-y-2 hover:border-[#00f2fe]/50 hover:shadow-[0_0_30px_rgba(0,242,254,0.2)]">
                   <img src="images/2.jpg" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100" alt="card" />
                </div>

                <div className="group relative bg-[#1e293b] border border-white/10 rounded-[2.5rem] aspect-video overflow-hidden shadow-xl transition-all duration-500 hover:-translate-y-2 hover:border-[#00f2fe]/50 hover:shadow-[0_0_30px_rgba(0,242,254,0.2)]">
                   <img src="images/1.jpg" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100" alt="Live scoreboard" />
                   <div className="absolute top-4 right-4 bg-blue-500/20 backdrop-blur-md p-2 rounded-xl">
                      <BarChart3 className="text-[#00f2fe]" size={16} />
                   </div>
                </div>

                <div className="group relative bg-[#1e293b] border border-white/10 rounded-[2.5rem] aspect-video overflow-hidden shadow-xl transition-all duration-500 hover:-translate-y-2 hover:border-[#00f2fe]/50 hover:shadow-[0_0_30px_rgba(0,242,254,0.2)]">
                   <img src="images/3.jpg" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100" alt="card" />
                </div>

                <div className="absolute top-1/2 left-[55%] -translate-x-1/2 -translate-y-1/2 z-40 transform rotate-[15deg] transition-all duration-700 hover:rotate-0 hover:scale-105 hidden md:block">
                  <div className="relative group">
                    <div className="absolute -inset-4 bg-blue-500/20 rounded-[4rem] blur-2xl opacity-0 group-hover:opacity-100 transition duration-1000"></div>
                    <div className="w-56 h-[400px] bg-[#020617] rounded-[3.5rem] border-[10px] border-[#1e293b] shadow-[0_40px_80px_rgba(0,0,0,0.8)] overflow-hidden relative">
                      <img src="images/4.jpg" className="w-full h-full object-cover" alt="mobile app" />
                      <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 via-transparent to-transparent" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="h-12 bg-white" />

      {/* --- SECTION 3: THE BATTLEGROUND (AUTO-GLOWING) --- */}
      <div 
        ref={(el) => { revealBattleground.current = el; battlegroundRef.current = el; }} 
        className="px-4 md:px-12 relative group opacity-0 translate-y-10 transition-all duration-1000 ease-out delay-100"
      >
        <section className="relative min-h-[55vh] py-12 px-8 flex flex-col justify-start overflow-hidden rounded-[3rem] md:rounded-[4.5rem] shadow-[0_30px_100px_rgba(0,0,0,0.4)] bg-[#020617] border border-white/10 animate-border-glow">
          
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/30 blur-[120px] rounded-full animate-pulse-slow" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/20 blur-[100px] rounded-full animate-pulse-slow delay-700" />

          <div className="relative z-20 w-full mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div>
                <span className="text-emerald-400 font-black text-[10px] tracking-[0.5em] uppercase mb-2 block animate-pulse">Live Now</span>
                <h3 className="text-4xl md:text-5xl font-black text-white tracking-tighter italic uppercase leading-none">The Battleground</h3>
              </div>
              <Link to="/events" className="group flex items-center gap-3 text-white transition-all text-xs font-black uppercase tracking-widest bg-white/5 border border-white/10 backdrop-blur-xl px-6 py-3 rounded-full hover:bg-emerald-500 hover:text-black">
                View All <ChevronRight size={16} />
              </Link>
          </div>
          <div className="relative z-20 grid grid-cols-1 md:grid-cols-3 gap-6">
            {activeEvents.length > 0 ? (activeEvents.map((event, idx) => <EventCard key={idx} event={event} />)) : (
              <div className="col-span-3 py-16 text-center bg-white/5 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 border-dashed">
                <Trophy size={40} className="mx-auto text-slate-500 mb-4" />
                <p className="text-slate-400 text-base font-black uppercase italic tracking-widest">Awaiting Competition</p>
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="h-12 bg-white" />

      {/* --- SECTION 4: READY TO MAKE HISTORY (AUTO-GLOWING) --- */}
      <div ref={revealHistory} className="px-4 md:px-12 opacity-0 translate-y-10 transition-all duration-1000 ease-out">
        <section className="relative min-h-[50vh] bg-slate-950 rounded-[4rem] md:rounded-[5.5rem] overflow-hidden flex flex-col items-center justify-center p-8 md:p-16 shadow-2xl animate-border-glow-blue">
          
          <div className="absolute top-10 left-10 w-32 h-32 bg-blue-500/15 blur-3xl rounded-full animate-float-slow" />
          <div className="absolute bottom-10 right-10 w-48 h-48 bg-purple-500/10 blur-3xl rounded-full animate-float-slow delay-1000" />
          
          {showConfetti && (
            <div className="absolute inset-0 z-30 pointer-events-none">
              {[...Array(50)].map((_, i) => (
                <div key={i} className="absolute animate-confetti-fall"
                  style={{ left: `${Math.random() * 100}%`, backgroundColor: i % 2 === 0 ? '#3b82f6' : '#ffffff', width: '8px', height: '8px', borderRadius: i % 3 === 0 ? '50%' : '0%', animationDuration: `${2 + Math.random() * 3}s` }}
                />
              ))}
            </div>
          )}
          <div className="absolute inset-0 opacity-[0.05] pointer-events-none grid grid-cols-4 md:grid-cols-6 gap-10 p-10 grayscale invert" style={{ transform: `translateY(${scrollY * 0.1}px)` }}>
            {[...Array(18)].map((_, i) => (
              <div key={i} className="flex items-center justify-center">
                {i % 3 === 0 ? <Trophy size={70} /> : i % 3 === 1 ? <Medal size={70} /> : <Dumbbell size={70} />}
              </div>
            ))}
          </div>
          <div className="relative z-10 text-center max-w-4xl">
            <h2 className="text-4xl md:text-7xl font-black text-white uppercase italic leading-none mb-6 tracking-tighter">
              READY TO MAKE <br /> <span className="text-blue-500 drop-shadow-[0_0_20px_rgba(59,130,246,0.6)]">HISTORY?</span>
            </h2>
            <button 
              onClick={handleJoinArena}
              className="bg-blue-600 hover:bg-blue-500 text-white px-12 py-5 rounded-full font-black uppercase italic hover:scale-105 transition-all inline-block shadow-[0_10px_40px_rgba(37,99,235,0.4)] text-lg"
            >
              Get Started Now
            </button>
          </div>
        </section>
      </div>

      <div className="h-12 bg-white" />

      {/* --- SECTION 5: STATS BOX --- */}
      <div ref={revealStats} className="px-4 md:px-12 pb-16 opacity-0 translate-y-10 transition-all duration-1000 ease-out delay-200">
        <section className="relative py-16 bg-[#020617] rounded-[3rem] md:rounded-[4rem] overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.5)] border border-white/10 max-w-6xl mx-auto">
          <div className="absolute top-[-20%] left-[-5%] w-[40%] h-[40%] bg-blue-600/20 blur-[100px] rounded-full animate-pulse" />
          <div className="max-w-5xl mx-auto px-8 relative z-10 text-center">
            <h4 className="text-blue-500 font-black uppercase tracking-[0.4em] text-[9px] mb-2 animate-pulse">Platform Impact</h4>
            <h3 className="text-3xl md:text-4xl font-black text-white tracking-tight uppercase italic mb-12">
               The <SportsXBrand /> Stats
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              <GlassStatCard icon={<Activity />} label="Disciplines" value="15+" accent="bg-blue-500" />
              <GlassStatCard icon={<Users />} label="Active Members" value="500+" accent="bg-blue-400" />
              <GlassStatCard icon={<Award />} label="Recognition" value="Annual" accent="bg-blue-300" />
            </div>
          </div>
        </section>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes color-text { 0%, 100% { color: #3b82f6; } 33% { color: #22d3ee; } 66% { color: #6366f1; } }
        @keyframes color-bg { 0%, 100% { background-color: #3b82f6; } 33% { background-color: #22d3ee; } 66% { background-color: #6366f1; } }
        @keyframes shimmer { 0% { transform: translateX(-100%); } 50% { transform: translateX(100%); } 100% { transform: translateX(100%); } }
        @keyframes border-glow { 0%, 100% { border-color: rgba(16, 185, 129, 0.2); box-shadow: 0 30px 100px rgba(0,0,0,0.4); } 50% { border-color: rgba(16, 185, 129, 0.6); box-shadow: 0 0 50px rgba(16, 185, 129, 0.1); } }
        @keyframes border-glow-blue { 0%, 100% { border-color: rgba(59, 130, 246, 0.1); } 50% { border-color: rgba(59, 130, 246, 0.5); } }
        
        .animate-color-text { animation: color-text 6s infinite ease-in-out; }
        .animate-color-bg { animation: color-bg 6s infinite ease-in-out; }
        .animate-shimmer { animation: shimmer 3s infinite ease-in-out; }
        .animate-border-glow { animation: border-glow 4s infinite ease-in-out; }
        .animate-border-glow-blue { animation: border-glow-blue 5s infinite ease-in-out; }
        
        @keyframes float { 0%, 100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-15px) rotate(1deg); } }
        @keyframes float-slow { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(20px, -20px); } }
        @keyframes width-grow { 0%, 100% { width: 2rem; opacity: 0.5; } 50% { width: 6rem; opacity: 1; } }
        @keyframes pulse-slow { 0%, 100% { opacity: 0.3; transform: scale(1); } 50% { opacity: 0.6; transform: scale(1.1); } }
        
        .animate-float { animation: float 5s ease-in-out infinite; }
        .animate-float-slow { animation: float-slow 8s ease-in-out infinite; }
        .animate-width-grow { animation: width-grow 3s infinite ease-in-out; }
        .animate-pulse-slow { animation: pulse-slow 6s infinite ease-in-out; }
        
        @keyframes confetti-fall { 0% { transform: translateY(-10vh) rotate(0deg); opacity: 1; } 100% { transform: translateY(60vh) rotate(720deg); opacity: 0; } }
        .animate-confetti-fall { animation: confetti-fall linear forwards; }
      `}} />
    </div>
  );
}

// Sub-components
function FeatureItemSmall({ icon, title, desc }) {
  return (
    <div className="flex gap-4 items-start">
      <div className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center text-white shrink-0 mt-1">
        {icon}
      </div>
      <div>
        <h4 className="text-white font-bold text-sm">{title}</h4>
        <p className="text-white/60 text-[11px] leading-tight">{desc}</p>
      </div>
    </div>
  );
}

function GlassStatCard({ icon, label, value, accent }) {
  return (
    <div className="group relative p-8 rounded-[2rem] bg-white/[0.03] backdrop-blur-3xl border border-white/10 overflow-hidden transition-all duration-500 hover:bg-white/[0.07] hover:-translate-y-3">
      <div className={`absolute top-0 left-0 w-1 h-full ${accent} opacity-10 group-hover:opacity-100 transition-all`} />
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-blue-600 transition-all">
          {React.cloneElement(icon, { size: 28, className: "text-white" })}
        </div>
        <p className="text-3xl font-black text-white italic uppercase group-hover:text-blue-400 transition-all">{value}</p>
        <p className="text-slate-500 text-[9px] uppercase tracking-[0.25em] font-bold">{label}</p>
      </div>
    </div>
  );
}

function EventCard({ event }) {
  return (
    <div className="group bg-white/5 backdrop-blur-3xl rounded-[2.5rem] overflow-hidden border border-white/10 hover:border-emerald-500/50 hover:-translate-y-2 transition-all duration-500">
      <div className="h-44 overflow-hidden relative">
        <img src={event.image || 'https://images.unsplash.com/photo-1541252260730-0412e8e2108e?q=80&w=800'} alt={event.tournament} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-70" />
        <div className="absolute top-4 left-4 bg-emerald-500 text-black text-[9px] font-black px-3 py-1.5 rounded-full uppercase italic animate-pulse">Active</div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent opacity-60" />
      </div>
      <div className="p-6 text-left">
        <h4 className="text-xl font-black text-white mb-5 italic uppercase">{event.tournament}</h4>
        <Link to="/events" className="relative group/btn flex items-center justify-center w-full py-3.5 bg-emerald-950/30 border border-emerald-500/40 rounded-xl overflow-hidden">
          <div className="absolute inset-0 w-0 bg-emerald-500 transition-all duration-500 group-hover/btn:w-full" />
          <span className="relative z-10 text-emerald-400 group-hover/btn:text-black font-black uppercase italic tracking-widest text-[11px] flex items-center gap-2">
            Secure Slot <ArrowRight size={16} />
          </span>
        </Link>
      </div>
    </div>
  );
}