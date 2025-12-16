import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Users, Shield, Search, Trash2, TrendingUp, UserCheck, AlertCircle, Eye, X, Calendar, Mail, User as UserIcon } from 'lucide-react';

interface StoredUser {
  name: string;
  email: string;
  joinedAt?: string;
  role?: string;
}

const AdminPanel: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<StoredUser[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [inspectingUser, setInspectingUser] = useState<StoredUser | null>(null);

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/');
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    // Load users from local storage
    const loadUsers = () => {
      try {
        const stored = localStorage.getItem('lumina_users_db');
        if (stored) {
          let parsedUsers = JSON.parse(stored);
          // Add mock dates if missing for demo purposes
          parsedUsers = parsedUsers.map((u: any) => ({
            ...u,
            joinedAt: u.joinedAt || new Date().toISOString()
          }));
          setUsers(parsedUsers);
        }
      } catch (e) {
        console.error("Failed to load users", e);
      } finally {
        setIsLoading(false);
      }
    };

    loadUsers();
  }, []);

  const handleDeleteUser = (emailToDelete: string) => {
    if (window.confirm(`Are you sure you want to delete user ${emailToDelete}? This action cannot be undone.`)) {
      const updatedUsers = users.filter(u => u.email !== emailToDelete);
      setUsers(updatedUsers);
      localStorage.setItem('lumina_users_db', JSON.stringify(updatedUsers));
      
      // If we were inspecting this user, close the modal
      if (inspectingUser?.email === emailToDelete) {
        setInspectingUser(null);
      }
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isAuthenticated || user?.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-slate-900 flex items-center gap-3">
              <Shield className="h-8 w-8 text-primary-600" />
              Admin Dashboard
            </h1>
            <p className="text-slate-500 mt-1">Monitor user activity and manage access.</p>
          </div>
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200">
             <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
             <span className="text-sm font-medium text-slate-700">System Online</span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Total Users</p>
              <h3 className="text-2xl font-bold text-slate-900">{users.length}</h3>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
              <UserCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Active Now</p>
              <h3 className="text-2xl font-bold text-slate-900">1</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">New Today</p>
              <h3 className="text-2xl font-bold text-slate-900">
                {users.filter(u => new Date(u.joinedAt!).toDateString() === new Date().toDateString()).length}
              </h3>
            </div>
          </div>
        </div>

        {/* Users Table Section */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900">Registered Users</h2>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search users..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none w-full sm:w-64"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Joined Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">Loading users...</td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                      <div className="flex flex-col items-center gap-2">
                        <AlertCircle className="h-8 w-8 text-slate-300" />
                        <p>No users found matching "{searchTerm}"</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-slate-900">{u.name}</div>
                            <div className="text-xs text-slate-500">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {u.role || 'User'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {new Date(u.joinedAt!).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-600"></span> Active
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                            <button 
                                onClick={() => setInspectingUser(u)}
                                className="text-slate-400 hover:text-primary-600 transition-colors p-2 hover:bg-primary-50 rounded-lg"
                                title="Inspect User"
                            >
                                <Eye className="h-4 w-4" />
                            </button>
                            <button 
                                onClick={() => handleDeleteUser(u.email)}
                                className="text-slate-400 hover:text-red-600 transition-colors p-2 hover:bg-red-50 rounded-lg"
                                title="Delete User"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 text-center">
            End of list
          </div>
        </div>
      </div>

      {/* Inspect User Modal */}
      {inspectingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden relative animate-in zoom-in-95 duration-200">
                
                {/* Modal Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
                    <h3 className="font-serif font-bold text-xl text-slate-900 flex items-center gap-2">
                        <UserIcon className="h-5 w-5 text-slate-500" /> User Details
                    </h3>
                    <button onClick={() => setInspectingUser(null)} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="p-6 space-y-6">
                    <div className="flex items-center gap-5">
                         <div className="h-20 w-20 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-3xl font-bold shadow-inner">
                            {inspectingUser.name.charAt(0).toUpperCase()}
                         </div>
                         <div>
                             <h2 className="text-2xl font-bold text-slate-900">{inspectingUser.name}</h2>
                             <div className="flex items-center gap-2 mt-2">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    {inspectingUser.role || 'User'}
                                </span>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    Active Account
                                </span>
                             </div>
                         </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-4">
                            <div className="bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                                <Mail className="h-5 w-5 text-primary-500" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5 block">Email Address</label>
                                <div className="text-slate-900 font-medium">
                                    {inspectingUser.email}
                                </div>
                            </div>
                        </div>
                        
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-4">
                             <div className="bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                                <Calendar className="h-5 w-5 text-primary-500" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5 block">Registration Date</label>
                                <div className="text-slate-900 font-medium">
                                    {new Date(inspectingUser.joinedAt || Date.now()).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </div>
                                <div className="text-xs text-slate-400 mt-1">
                                    {new Date(inspectingUser.joinedAt || Date.now()).toLocaleTimeString()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Modal Footer */}
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button 
                        onClick={() => setInspectingUser(null)}
                        className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors"
                    >
                        Close
                    </button>
                    <button 
                        onClick={() => handleDeleteUser(inspectingUser.email)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium flex items-center gap-2 shadow-sm shadow-red-200 transition-colors"
                    >
                        <Trash2 className="h-4 w-4" /> Delete Account
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;