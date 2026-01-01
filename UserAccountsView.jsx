import React, { useState } from 'react';
import { 
  Search, Users, Trash2, Mail, Phone, GraduationCap, 
  Hash, Download, ArrowUpDown, Filter 
} from 'lucide-react';

export default function UserAccountsView({ allUsers, setAllUsers, setStats }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });

  const handleDeleteUser = (email) => {
    if (window.confirm(`Permanently delete account: ${email}? User will lose access.`)) {
      const updatedUsers = allUsers.filter(u => u.email !== email);
      localStorage.setItem('users', JSON.stringify(updatedUsers));
      setAllUsers(updatedUsers);
      setStats(prev => ({ ...prev, totalUsers: updatedUsers.length }));
    }
  };

  const exportToCSV = () => {
    const headers = ["User ID, Name, Email, Department, Phone, Joined Date"];
    const rows = filteredUsers.map(u => 
      `${u.studentId},${u.name},${u.email},${u.department},${u.phone},${u.createdAt}`
    );
    const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "user_database.csv");
    document.body.appendChild(link);
    link.click();
  };

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filteredUsers = allUsers
    .filter(user => 
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.studentId?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

  return (
    <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by ID, Name, or Email..." 
            className="w-full pl-12 p-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm focus:bg-white border-2 border-transparent focus:border-blue-600 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-black uppercase tracking-widest">
            <Filter size={14} /> {filteredUsers.length} Users Found
          </div>
          <button onClick={exportToCSV} className="bg-white border border-slate-200 p-3 rounded-2xl flex items-center gap-2 text-slate-600 hover:bg-slate-50 font-bold text-xs uppercase transition-all shadow-sm">
            <Download size={18} /> Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-50/50">
              <th className="p-6 cursor-pointer hover:text-blue-600 transition-colors" onClick={() => requestSort('studentId')}>
                <div className="flex items-center gap-2">User ID <ArrowUpDown size={12}/></div>
              </th>
              <th className="p-6 cursor-pointer hover:text-blue-600 transition-colors" onClick={() => requestSort('name')}>
                <div className="flex items-center gap-2">User Profile <ArrowUpDown size={12}/></div>
              </th>
              <th className="p-6">Department</th>
              <th className="p-6">Contact Info</th>
              <th className="p-6">Joined</th>
              <th className="p-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user, idx) => (
                <tr key={idx} className="hover:bg-blue-50/20 transition-all group">
                  <td className="p-6">
                    <div className="flex items-center gap-2">
                      <Hash size={12} className="text-blue-400" />
                      <span className="font-black text-blue-600 text-xs tracking-tighter bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                        {user.studentId || 'N/A'}
                      </span>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black italic text-sm">
                        {user.name?.charAt(0) || 'U'}
                      </div>
                      <div className="font-black text-slate-900 uppercase italic text-sm leading-none">{user.name}</div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-2">
                       <GraduationCap size={14} className="text-slate-300" />
                       <span className="text-xs font-black text-slate-600 uppercase italic">{user.department || 'General'}</span>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                        <Mail size={12} className="text-blue-400" /> {user.email}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                        <Phone size={12} className="text-green-400" /> {user.phone || 'No Phone'}
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Legacy'}
                    </span>
                  </td>
                  <td className="p-6 text-right">
                    <button onClick={() => handleDeleteUser(user.email)} className="p-3 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="py-20 text-center text-slate-400 font-black uppercase italic text-xs">
                    <Users size={40} className="mx-auto text-slate-100 mb-4" />
                    No matching users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}