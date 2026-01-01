import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock, GraduationCap, LogIn, UserPlus, Phone } from 'lucide-react';

export default function StudentLogin() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  
  // Track specific field errors
  const [errors, setErrors] = useState({});
  
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    department: '', 
    phone: '' 
  });

  const handleSubmit = (e) => {
    e.preventDefault(); // Prevents page refresh
    const newErrors = {};
    const users = JSON.parse(localStorage.getItem('users') || '[]');

    if (isLogin) {
      // --- LOGIN LOGIC: Checks Master Database ---
      const user = users.find(u => u.email === formData.email && u.password === formData.password);
      
      if (user) {
        localStorage.setItem('current_user', JSON.stringify(user));
        navigate('/profile'); // Redirect to Profile as requested
      } else {
        // Mark both red if login fails
        setErrors({ email: true, password: true });
      }
    } else {
      // --- SIGNUP / REGISTRATION LOGIC ---

      // 1. Name Check
      if (!formData.name || formData.name.length < 2) newErrors.name = true;

      // 2. Email Format Check
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) newErrors.email = true;

      // 3. Phone Validation
      const phoneRegex = /^\+?[1-9]\d{1,14}$/;
      if (!phoneRegex.test(formData.phone)) newErrors.phone = true;

      // 4. Strong Password (8+ chars, Cap, Small, Num, Special)
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!passwordRegex.test(formData.password)) newErrors.password = true;

      // 5. Department Check
      if (!formData.department) newErrors.department = true;

      // Check if email already exists in User Accounts
      if (users.find(u => u.email === formData.email)) {
        newErrors.email = true;
        alert("This email is already registered in our database.");
      }

      setErrors(newErrors);

      // Stop if validation fails
      if (Object.keys(newErrors).length > 0) return;

      // --- SUCCESS LOGIC: Generate ID & Save to Admin Database ---
      const randomId = Math.floor(1000 + Math.random() * 9000);
      const generatedStudentId = `${formData.department || 'STU'}-${randomId}`;

      const newUser = {
        ...formData,
        id: `user-${Date.now()}`,
        studentId: generatedStudentId, 
        createdAt: new Date().toISOString(),
        // Adding default stats for the profile view
        stats: [
          { label: "Events Joined", value: "0", icon: "Calendar" },
          { label: "Wins", value: "0", icon: "Award" },
          { label: "Rank", value: "New", icon: "User" },
        ]
      };

      // Push to the same 'users' key the Admin Dashboard uses
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      
      // Set session and redirect
      localStorage.setItem('current_user', JSON.stringify(newUser));
      navigate('/profile');
    }
  };

  // Helper function for dynamic styling
  const inputClass = (fieldName) => `
    w-full pl-12 pr-4 py-4 bg-slate-50 border-2 rounded-2xl font-bold outline-none transition-all
    ${errors[fieldName] 
      ? 'border-red-500 bg-red-50 focus:border-red-600 animate-pulse' 
      : 'border-transparent focus:border-blue-600'}
  `;

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: false });
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-md p-10 rounded-[2.5rem] shadow-2xl border border-slate-100">
        <div className="flex bg-slate-100 p-1 rounded-2xl mb-8">
          <button 
            type="button"
            onClick={() => { setIsLogin(true); setErrors({}); }} 
            className={`flex-1 py-3 rounded-xl font-black uppercase text-xs transition-all ${isLogin ? 'bg-white shadow text-blue-600' : 'text-slate-400'}`}
          >
            Login
          </button>
          <button 
            type="button"
            onClick={() => { setIsLogin(false); setErrors({}); }} 
            className={`flex-1 py-3 rounded-xl font-black uppercase text-xs transition-all ${!isLogin ? 'bg-white shadow text-blue-600' : 'text-slate-400'}`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {!isLogin && (
            <>
              <div className="relative">
                <User className={`absolute left-4 top-4 ${errors.name ? 'text-red-500' : 'text-slate-400'}`} size={18} />
                <input type="text" placeholder="Full Name" className={inputClass('name')} onChange={(e) => handleInputChange('name', e.target.value)} />
              </div>

              <div className="relative">
                <Phone className={`absolute left-4 top-4 ${errors.phone ? 'text-red-500' : 'text-slate-400'}`} size={18} />
                <input type="tel" placeholder="Phone (e.g. +92...)" className={inputClass('phone')} onChange={(e) => handleInputChange('phone', e.target.value)} />
              </div>
            </>
          )}

          <div className="relative">
            <Mail className={`absolute left-4 top-4 ${errors.email ? 'text-red-500' : 'text-slate-400'}`} size={18} />
            <input type="email" placeholder="Email Address" className={inputClass('email')} onChange={(e) => handleInputChange('email', e.target.value)} />
          </div>

          {!isLogin && (
            <div className="relative">
              <GraduationCap className={`absolute left-4 top-4 ${errors.department ? 'text-red-500' : 'text-slate-400'}`} size={18} />
              <select className={inputClass('department')} onChange={(e) => handleInputChange('department', e.target.value)}>
                <option value="">Select Dept</option>
                <option value="CS">Computer Science</option>
                <option value="IT">Information Technology</option>
                <option value="BBA">Business Admin</option>
                <option value="ENG">Engineering</option>
              </select>
            </div>
          )}

          <div className="relative">
            <Lock className={`absolute left-4 top-4 ${errors.password ? 'text-red-500' : 'text-slate-400'}`} size={18} />
            <input type="password" placeholder="Password" className={inputClass('password')} onChange={(e) => handleInputChange('password', e.target.value)} />
            {errors.password && !isLogin && (
              <p className="text-[9px] text-red-500 font-black mt-1 px-2 uppercase italic tracking-tighter">
                Requirement: 8+ chars, Case Sensitive, Number & Symbol
              </p>
            )}
          </div>

          <button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase italic flex items-center justify-center gap-2 hover:bg-blue-700 shadow-xl transition-all">
            {isLogin ? <LogIn size={20}/> : <UserPlus size={20}/>} {isLogin ? 'Login' : 'Join Now'}
          </button>
        </form>
      </div>
    </div>
  );
}