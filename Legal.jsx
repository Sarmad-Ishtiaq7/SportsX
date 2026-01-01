import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, Scale, Cookie, ChevronRight, 
  FileText, ChevronLeft, Mail, Send, CheckCircle 
} from 'lucide-react';

export default function Legal() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('privacy');
  
  // HINT: This keeps track of if the message was sent or not
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    // HINT: After 3 seconds, it lets them send another message if they want
    setTimeout(() => setSubmitted(false), 3000);
  };

  const content = {
    privacy: {
      title: "Privacy Policy",
      icon: <ShieldCheck className="text-blue-500" />,
      text: [
        { h: "Data Collection", p: "We collect your name, student ID, and email to facilitate tournament registrations." },
        { h: "Usage", p: "Your data is used solely for sports scheduling and displaying match results." },
        { h: "Storage", p: "Data is stored locally on your device and our secure servers. We never sell your info." }
      ]
    },
    terms: {
      title: "Terms of Service",
      icon: <Scale className="text-purple-500" />,
      text: [
        { h: "User Conduct", p: "Students must provide accurate information. Fraudulent registrations will be banned." },
        { h: "Fair Play", p: "Match scores must be reported honestly. Admins have the final say in disputes." },
        { h: "Account Safety", p: "You are responsible for keeping your login credentials secure." }
      ]
    },
    cookies: {
      title: "Cookie Policy",
      icon: <Cookie className="text-amber-500" />,
      text: [
        { h: "Local Storage", p: "We use browser local storage to keep you logged in between sessions." },
        { h: "Functionality", p: "Cookies help us remember your preferences, like your favorite sports." },
        { h: "Third Party", p: "We do not use tracking cookies for advertising purposes." }
      ]
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      
      {/* HINT: BACK BUTTON */}
      <button 
        onClick={() => navigate('/')} 
        className="flex items-center gap-2 text-slate-400 hover:text-blue-600 font-black uppercase text-[10px] tracking-widest mb-12 transition-all group"
      >
        <div className="bg-white p-2 rounded-xl shadow-sm group-hover:shadow-md group-hover:-translate-x-1 transition-all">
          <ChevronLeft size={16} />
        </div>
        Back to Home
      </button>

      <div className="text-center mb-16">
        <h1 className="text-4xl font-black uppercase italic tracking-tighter text-slate-900">
          Legal <span className="text-blue-600">Center</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* SIDEBAR TABS */}
        <div className="lg:col-span-3 space-y-2">
          {Object.keys(content).map((key) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all font-black uppercase text-[10px] tracking-widest ${
                activeTab === key 
                ? 'bg-slate-900 text-white shadow-xl translate-x-2' 
                : 'bg-white text-slate-400 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                {React.cloneElement(content[key].icon, { size: 16 })}
                {content[key].title}
              </div>
              <ChevronRight size={14} />
            </button>
          ))}
        </div>

        {/* CONTENT AREA */}
        <div className="lg:col-span-5 bg-white rounded-[2.5rem] p-8 md:p-10 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 bg-slate-50 rounded-2xl">
              {React.cloneElement(content[activeTab].icon, { size: 32 })}
            </div>
            <h2 className="text-2xl font-black uppercase italic text-slate-900">
              {content[activeTab].title}
            </h2>
          </div>

          <div className="space-y-8">
            {content[activeTab].text.map((item, index) => (
              <div key={index} className="border-l-4 border-slate-100 pl-6 hover:border-blue-500 transition-colors">
                <h4 className="font-black uppercase text-xs tracking-widest text-blue-600 mb-2">{item.h}</h4>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">{item.p}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CONTACT FORM WITH SUCCESS STATE */}
        <div className="lg:col-span-4 bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl h-fit sticky top-24">
          {!submitted ? (
            <>
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-blue-600 p-2 rounded-lg">
                  <Mail size={18} />
                </div>
                <h3 className="font-black uppercase italic text-lg tracking-tighter">Have Questions?</h3>
              </div>
              
              <form className="space-y-4" onSubmit={handleSubmit}>
                <input 
                  required
                  type="text" 
                  placeholder="Full Name"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-600"
                />
                <input 
                  required
                  type="email" 
                  placeholder="Student Email"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-600"
                />
                <textarea 
                  required
                  rows="4"
                  placeholder="Your message..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-600 resize-none"
                ></textarea>
                
                <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black uppercase text-[11px] tracking-[0.2em] py-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-blue-600/20">
                  <Send size={16} />
                  Send Message
                </button>
              </form>
            </>
          ) : (
            /* HINT: This shows up only after they click Send */
            <div className="py-12 flex flex-col items-center text-center animate-in fade-in zoom-in duration-300">
              <div className="bg-green-500/20 p-4 rounded-full mb-4">
                <CheckCircle size={48} className="text-green-500" />
              </div>
              <h3 className="font-black uppercase italic text-xl mb-2">Message Sent!</h3>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
                We'll get back to you soon.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}