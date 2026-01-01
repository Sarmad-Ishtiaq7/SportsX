import React, { useState } from 'react';
import { Lock, User, ShieldCheck, Info, BellRing, Save, Database, AlertTriangle } from 'lucide-react';

export default function SystemSettingsView({ 
  adminSettings, setAdminSettings, 
  securityData, setSecurityData, 
  allUsers 
}) {
  const [isSaving, setIsSaving] = useState(false);

  // --- CORE FUNCTIONALITY: SAVE SETTINGS ---
  const handleSaveAll = () => {
    // 1. Password Validation Logic
    if (securityData.newPassword !== "") {
      if (securityData.newPassword !== securityData.confirmPassword) {
        alert("❌ Passwords do not match!");
        return;
      }
      if (securityData.newPassword.length < 6) {
        alert("❌ New password must be at least 6 characters.");
        return;
      }
    }

    setIsSaving(true);

    // 2. Update Admin Security Data
    const updatedAdmin = {
      username: securityData.currentUsername,
      displayName: securityData.displayName,
      // Only update password if a new one was typed
      password: securityData.newPassword !== "" ? securityData.newPassword : securityData.currentPassword 
    };

    // Save Security to LocalStorage
    localStorage.setItem('admin_user', JSON.stringify(updatedAdmin));

    // 3. Save General System Settings (University Name, Toggles)
    localStorage.setItem('admin_settings', JSON.stringify(adminSettings));

    // 4. Reset password fields after successful save
    setSecurityData({
      ...securityData,
      currentPassword: updatedAdmin.password,
      newPassword: "",
      confirmPassword: ""
    });

    setTimeout(() => {
      setIsSaving(false);
      alert("✅ System Settings Updated Successfully!");
    }, 500);
  };

  // --- DATA MANAGEMENT: HARD RESET ---
  const handleHardReset = () => {
    if (window.confirm("⚠️ WARNING: This will delete ALL events, scores, and registrations. This cannot be undone. Proceed?")) {
      localStorage.removeItem('university_events');
      localStorage.removeItem('live_sports_data');
      localStorage.removeItem('all_registrations');
      alert("System Data Wiped. Refreshing...");
      window.location.reload();
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          
          {/* ADMIN ACCOUNT SECURITY SECTION */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl">
            <h3 className="text-xl font-black italic uppercase mb-6 flex items-center gap-3">
              <Lock className="text-blue-600" /> Admin Security
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Display Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <input 
                    type="text" 
                    className="w-full mt-1 pl-12 p-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm focus:bg-white border-2 border-transparent focus:border-blue-600 transition-all"
                    value={securityData.displayName}
                    onChange={(e) => setSecurityData({...securityData, displayName: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Admin Username</label>
                <div className="relative">
                  <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <input 
                    type="text" 
                    className="w-full mt-1 pl-12 p-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm focus:bg-white border-2 border-transparent focus:border-blue-600 transition-all"
                    value={securityData.currentUsername}
                    onChange={(e) => setSecurityData({...securityData, currentUsername: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">New Password</label>
                <input 
                  type="password" 
                  placeholder="Leave blank to keep current"
                  className="w-full mt-1 p-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm focus:bg-white border-2 border-transparent focus:border-blue-600 transition-all"
                  value={securityData.newPassword}
                  onChange={(e) => setSecurityData({...securityData, newPassword: e.target.value})}
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Confirm New Password</label>
                <input 
                  type="password" 
                  className="w-full mt-1 p-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm focus:bg-white border-2 border-transparent focus:border-blue-600 transition-all"
                  value={securityData.confirmPassword}
                  onChange={(e) => setSecurityData({...securityData, confirmPassword: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* GENERAL SYSTEM CONFIG */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl">
            <h3 className="text-xl font-black italic uppercase mb-6 flex items-center gap-3">
              <Info className="text-blue-600" /> General Configuration
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">University Name</label>
                <input 
                  type="text" 
                  className="w-full mt-1 p-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm focus:bg-white border-2 border-transparent focus:border-blue-600 transition-all"
                  value={adminSettings.universityName}
                  onChange={(e) => setAdminSettings({...adminSettings, universityName: e.target.value})}
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Support Email Address</label>
                <input 
                  type="email" 
                  className="w-full mt-1 p-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm focus:bg-white border-2 border-transparent focus:border-blue-600 transition-all"
                  value={adminSettings.contactEmail}
                  onChange={(e) => setAdminSettings({...adminSettings, contactEmail: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* SYSTEM CONTROLS */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl">
            <h3 className="text-xl font-black italic uppercase mb-6 flex items-center gap-3">
              <BellRing className="text-purple-600" /> System Controls
            </h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div>
                  <p className="text-sm font-black uppercase italic">Allow New Registrations</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Enable students to join the platform</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={adminSettings.allowRegistrations} onChange={(e) => setAdminSettings({...adminSettings, allowRegistrations: e.target.checked})} className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-red-50/50 rounded-2xl">
                <div>
                  <p className="text-sm font-black uppercase italic text-red-600">Maintenance Mode</p>
                  <p className="text-[10px] text-red-400 font-bold uppercase tracking-tight">Temporarily disable access for non-admins</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={adminSettings.maintenanceMode} onChange={(e) => setAdminSettings({...adminSettings, maintenanceMode: e.target.checked})} className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-xl">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-blue-400 mb-6">Actions</h4>
            <button 
              onClick={handleSaveAll}
              disabled={isSaving}
              className={`w-full p-4 rounded-2xl font-black italic uppercase flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 ${isSaving ? 'bg-slate-700' : 'bg-blue-600 hover:bg-blue-500'}`}
            >
              <Save size={20} /> {isSaving ? "Saving..." : "Save Changes"}
            </button>
            <p className="text-[9px] text-slate-500 mt-4 text-center font-bold uppercase tracking-widest leading-relaxed">
              Changes will apply instantly.
            </p>
          </div>

          {/* DANGER ZONE: DATA CLEANUP */}
          <div className="bg-red-50 p-8 rounded-[2.5rem] border border-red-100 shadow-md">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-red-600 mb-4 flex items-center gap-2">
              <AlertTriangle size={14}/> Danger Zone
            </h4>
            <button 
              onClick={handleHardReset}
              className="w-full p-3 bg-white border-2 border-red-100 text-red-600 rounded-xl text-[10px] font-black uppercase hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-2"
            >
              <Database size={14}/> Wipe All Records
            </button>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-md">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Storage Info</h4>
            <div className="space-y-3">
               <div className="flex justify-between text-xs font-bold uppercase">
                  <span className="text-slate-400 italic">Database Size:</span>
                  <span className="text-slate-900">~{JSON.stringify(allUsers || []).length / 1000} KB</span>
               </div>
               <div className="flex justify-between text-xs font-bold uppercase">
                  <span className="text-slate-400 italic">Status:</span>
                  <span className="text-green-600">Optimized</span>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}