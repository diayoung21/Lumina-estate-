import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProperties } from '../context/PropertyContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Users, Shield, Search, Trash2, TrendingUp, UserCheck, 
  AlertCircle, Eye, X, Calendar, Mail, User as UserIcon, 
  Plus, Building2, MapPin, DollarSign, Layout, Home, 
  Image as ImageIcon, Tag, Check, Edit3, Save, AlertTriangle,
  Loader2, Upload, CloudUpload, FileImage
} from 'lucide-react';
import { Property, PropertyType, ListingType } from '../types';

interface StoredUser {
  name: string;
  email: string;
  joinedAt?: string;
  role?: string;
}

const AdminPanel: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { properties, addProperty, updateProperty, removeProperty } = useProperties();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [activeTab, setActiveTab] = useState<'users' | 'properties'>('users');
  const [users, setUsers] = useState<StoredUser[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [inspectingUser, setInspectingUser] = useState<StoredUser | null>(null);
  const [isPropertyModalOpen, setIsPropertyModalOpen] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Deletion Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<{ id: string, type: 'property' | 'user', title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Property Form State
  const initialFormState: Partial<Property> = {
    title: '',
    description: '',
    price: 0,
    location: '',
    address: '',
    bedrooms: 1,
    bathrooms: 1,
    sqft: 500,
    type: 'apartment',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
    images: [],
    amenities: ['Gym', 'Concierge'],
    rating: 4.5,
    coordinates: { lat: 40.7128, lng: -74.0060 },
    agent: {
      name: 'System Admin',
      phone: '(555) 000-0000',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'
    }
  };

  const [propertyForm, setPropertyForm] = useState<Partial<Property>>(initialFormState);

  // Handle incoming edit request from Property Details page
  useEffect(() => {
    if (location.state?.editProperty) {
      const propToEdit = location.state.editProperty as Property;
      setActiveTab('properties');
      handleEditProperty(propToEdit);
      // Clear state so it doesn't reopen on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/');
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    const loadUsers = () => {
      try {
        const stored = localStorage.getItem('lumina_users_db');
        if (stored) {
          let parsedUsers = JSON.parse(stored);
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

  const confirmDeleteUser = (emailToDelete: string) => {
    setDeleteTarget({ id: emailToDelete, type: 'user', title: emailToDelete });
  };

  const confirmDeleteProperty = (id: string, title: string) => {
    setDeleteTarget({ id, type: 'property', title });
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    
    setIsDeleting(true);
    // Add artificial delay for "World Class" feedback feel
    await new Promise(resolve => setTimeout(resolve, 800));

    if (deleteTarget.type === 'user') {
      const updatedUsers = users.filter(u => u.email !== deleteTarget.id);
      setUsers(updatedUsers);
      localStorage.setItem('lumina_users_db', JSON.stringify(updatedUsers));
      if (inspectingUser?.email === deleteTarget.id) setInspectingUser(null);
    } else {
      removeProperty(deleteTarget.id);
    }

    setIsDeleting(false);
    setDeleteTarget(null);
  };

  const handleEditProperty = (property: Property) => {
    setPropertyForm({ ...property });
    setEditingPropertyId(property.id);
    setIsPropertyModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setPropertyForm(initialFormState);
    setEditingPropertyId(null);
    setIsPropertyModalOpen(true);
  };

  const handlePropertySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingPropertyId) {
      updateProperty(editingPropertyId, {
        ...propertyForm as Property,
        id: editingPropertyId
      });
    } else {
      const propertyToSave: Property = {
        ...propertyForm as Property,
        id: Math.random().toString(36).substr(2, 9),
        postedAt: new Date().toISOString()
      };
      addProperty(propertyToSave);
    }
    
    setIsPropertyModalOpen(false);
    setPropertyForm(initialFormState);
  };

  const handleImageUpload = (files: FileList | null) => {
    if (!files) return;

    const fileArray = Array.from(files);
    fileArray.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPropertyForm(prev => ({
          ...prev,
          images: [...(prev.images || []), base64String]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeGalleryImage = (index: number) => {
    setPropertyForm(prev => ({
      ...prev,
      images: (prev.images || []).filter((_, i) => i !== index)
    }));
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleImageUpload(e.dataTransfer.files);
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProperties = properties.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.location.toLowerCase().includes(searchTerm.toLowerCase())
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
            <p className="text-slate-500 mt-1">Manage users and property inventory.</p>
          </div>
          <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
            <button 
              onClick={() => { setActiveTab('users'); setSearchTerm(''); }}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'users' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <Users className="h-4 w-4" /> Users
            </button>
            <button 
              onClick={() => { setActiveTab('properties'); setSearchTerm(''); }}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'properties' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <Building2 className="h-4 w-4" /> Properties
            </button>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              {activeTab === 'users' ? <Users className="h-6 w-6" /> : <Building2 className="h-6 w-6" />}
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Total {activeTab === 'users' ? 'Users' : 'Properties'}</p>
              <h3 className="text-2xl font-bold text-slate-900">
                {activeTab === 'users' ? users.length : properties.length}
              </h3>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">{activeTab === 'users' ? 'Active Users' : 'For Sale'}</p>
              <h3 className="text-2xl font-bold text-slate-900">
                {activeTab === 'users' ? '1' : properties.filter(p => p.listingType === 'buy').length}
              </h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
              <Tag className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">{activeTab === 'users' ? 'Admin Accounts' : 'For Rent'}</p>
              <h3 className="text-2xl font-bold text-slate-900">
                {activeTab === 'users' ? '1' : properties.filter(p => p.listingType === 'rent').length}
              </h3>
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900">
              {activeTab === 'users' ? 'Registered Users' : 'Property Inventory'}
            </h2>
            
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder={`Search ${activeTab === 'users' ? 'users' : 'properties'}...`} 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none w-full sm:w-64"
                />
              </div>
              {activeTab === 'properties' && (
                <button 
                  onClick={handleOpenAddModal}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition-all shadow-md shadow-primary-600/20"
                >
                  <Plus className="h-4 w-4" /> Add Property
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            {activeTab === 'users' ? (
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
                    <tr><td colSpan={5} className="px-6 py-8 text-center">Loading users...</td></tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr><td colSpan={5} className="px-6 py-8 text-center">No users found</td></tr>
                  ) : (
                    filteredUsers.map((u, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs uppercase">{u.name.charAt(0)}</div>
                          <div><div className="font-medium text-slate-900">{u.name}</div><div className="text-xs text-slate-500">{u.email}</div></div>
                        </td>
                        <td className="px-6 py-4"><span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium uppercase tracking-tight">{u.role || 'user'}</span></td>
                        <td className="px-6 py-4 text-slate-500">{new Date(u.joinedAt!).toLocaleDateString()}</td>
                        <td className="px-6 py-4"><span className="flex items-center gap-1 text-green-600 font-medium text-xs"><span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span> Active</span></td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => setInspectingUser(u)} className="p-2 text-slate-400 hover:text-primary-600 transition-all active:scale-90"><Eye className="h-4 w-4" /></button>
                            <button onClick={() => confirmDeleteUser(u.email)} className="p-2 text-slate-400 hover:text-red-600 transition-all active:scale-90"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">Property</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Bed/Bath</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProperties.length === 0 ? (
                    <tr><td colSpan={5} className="px-6 py-8 text-center">No properties found</td></tr>
                  ) : (
                    filteredProperties.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 flex items-center gap-3">
                          <img src={p.imageUrl} alt="" className="h-10 w-12 object-cover rounded shadow-sm" />
                          <div><div className="font-medium text-slate-900">{p.title}</div><div className="text-xs text-slate-500">{p.location}</div></div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium uppercase ${p.listingType === 'buy' ? 'bg-orange-50 text-orange-700' : 'bg-purple-50 text-purple-700'}`}>
                            {p.listingType} {p.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">${p.price.toLocaleString()}</td>
                        <td className="px-6 py-4 text-slate-500">{p.bedrooms} bd / {p.bathrooms} ba</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button 
                              onClick={() => handleEditProperty(p)}
                              className="p-2 text-slate-400 hover:text-primary-600 transition-all active:scale-90"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => confirmDeleteProperty(p.id, p.title)}
                              className="p-2 text-slate-400 hover:text-red-600 transition-all active:scale-90"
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
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
             <div className="p-8 text-center">
                <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                   <AlertTriangle className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Delete {deleteTarget.type === 'user' ? 'Account' : 'Property'}?</h3>
                <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                   Are you sure you want to permanently delete <strong>"{deleteTarget.title}"</strong>? This action cannot be undone.
                </p>
                <div className="grid grid-cols-2 gap-3">
                   <button 
                     disabled={isDeleting}
                     onClick={() => setDeleteTarget(null)}
                     className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-all disabled:opacity-50"
                   >
                     Cancel
                   </button>
                   <button 
                     disabled={isDeleting}
                     onClick={executeDelete}
                     className="px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-200 disabled:opacity-70"
                   >
                     {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                     Delete
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Inspect User Modal */}
      {inspectingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden relative animate-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
                    <h3 className="font-serif font-bold text-xl text-slate-900 flex items-center gap-2"><UserIcon className="h-5 w-5 text-slate-500" /> User Details</h3>
                    <button onClick={() => setInspectingUser(null)} className="text-slate-400 hover:text-slate-600 transition-colors"><X className="h-5 w-5" /></button>
                </div>
                <div className="p-6 space-y-6">
                    <div className="flex items-center gap-5">
                         <div className="h-20 w-20 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-3xl font-bold shadow-inner">{inspectingUser.name.charAt(0).toUpperCase()}</div>
                         <div>
                             <h2 className="text-2xl font-bold text-slate-900">{inspectingUser.name}</h2>
                             <div className="flex items-center gap-2 mt-2">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">{inspectingUser.role || 'User'}</span>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active Account</span>
                             </div>
                         </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-4">
                            <div className="bg-white p-2 rounded-lg border border-slate-100 shadow-sm"><Mail className="h-5 w-5 text-primary-500" /></div>
                            <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5 block">Email Address</label><div className="text-slate-900 font-medium">{inspectingUser.email}</div></div>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-4">
                             <div className="bg-white p-2 rounded-lg border border-slate-100 shadow-sm"><Calendar className="h-5 w-5 text-primary-500" /></div>
                            <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5 block">Registration Date</label><div className="text-slate-900 font-medium">{new Date(inspectingUser.joinedAt || Date.now()).toLocaleDateString()}</div></div>
                        </div>
                    </div>
                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button onClick={() => setInspectingUser(null)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg font-medium">Close</button>
                    <button onClick={() => confirmDeleteUser(inspectingUser.email)} className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium flex items-center gap-2 shadow-sm shadow-red-200 transition-all active:scale-95"><Trash2 className="h-4 w-4" /> Delete Account</button>
                </div>
            </div>
        </div>
      )}

      {/* Property Modal (Add / Edit) */}
      {isPropertyModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden relative animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
              <h3 className="font-serif font-bold text-xl text-slate-900 flex items-center gap-2">
                {editingPropertyId ? <Edit3 className="h-5 w-5 text-primary-600" /> : <Plus className="h-5 w-5 text-primary-600" />}
                {editingPropertyId ? 'Edit Property' : 'Add New Property'}
              </h3>
              <button onClick={() => setIsPropertyModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handlePropertySubmit} className="p-6 space-y-6 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2"><Layout className="h-3.5 w-3.5" /> Title</label>
                  <input 
                    required 
                    type="text" 
                    value={propertyForm.title}
                    onChange={e => setPropertyForm({...propertyForm, title: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                    placeholder="e.g. Modern Sunset Apartment"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2"><DollarSign className="h-3.5 w-3.5" /> Price</label>
                  <input 
                    required 
                    type="number" 
                    value={propertyForm.price}
                    onChange={e => setPropertyForm({...propertyForm, price: Number(e.target.value)})}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> Location (City, State)</label>
                  <input 
                    required 
                    type="text" 
                    value={propertyForm.location}
                    onChange={e => setPropertyForm({...propertyForm, location: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                    placeholder="e.g. Miami, FL"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2"><Home className="h-3.5 w-3.5" /> Full Address</label>
                  <input 
                    required 
                    type="text" 
                    value={propertyForm.address}
                    onChange={e => setPropertyForm({...propertyForm, address: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                    placeholder="123 Luxury Way, Apt 4B"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">Listing Type</label>
                  <select 
                    value={propertyForm.listingType}
                    onChange={e => setPropertyForm({...propertyForm, listingType: e.target.value as ListingType})}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                  >
                    <option value="rent">For Rent</option>
                    <option value="buy">For Sale</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">Property Type</label>
                  <select 
                    value={propertyForm.type}
                    onChange={e => setPropertyForm({...propertyForm, type: e.target.value as PropertyType})}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                  >
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="loft">Loft</option>
                    <option value="penthouse">Penthouse</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Beds</label>
                    <input type="number" value={propertyForm.bedrooms} onChange={e => setPropertyForm({...propertyForm, bedrooms: Number(e.target.value)})} className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Baths</label>
                    <input type="number" value={propertyForm.bathrooms} onChange={e => setPropertyForm({...propertyForm, bathrooms: Number(e.target.value)})} className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Sqft</label>
                    <input type="number" value={propertyForm.sqft} onChange={e => setPropertyForm({...propertyForm, sqft: Number(e.target.value)})} className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2"><ImageIcon className="h-3.5 w-3.5" /> Main Image URL</label>
                  <input 
                    required 
                    type="url" 
                    value={propertyForm.imageUrl}
                    onChange={e => setPropertyForm({...propertyForm, imageUrl: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2"><FileImage className="h-3.5 w-3.5" /> Property Gallery</label>
                
                {/* Drag and Drop Zone */}
                <div 
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative cursor-pointer group transition-all duration-300 border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-3 ${isDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-200 bg-slate-50 hover:border-primary-400 hover:bg-slate-100'}`}
                >
                  <input 
                    type="file" 
                    multiple 
                    ref={fileInputRef}
                    onChange={(e) => handleImageUpload(e.target.files)}
                    className="hidden" 
                    accept="image/*"
                  />
                  <div className={`p-4 rounded-full transition-colors ${isDragging ? 'bg-primary-100 text-primary-600' : 'bg-white text-slate-400 group-hover:text-primary-500 shadow-sm'}`}>
                    <CloudUpload className="h-8 w-8" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-700">Drop images here or click to browse</p>
                    <p className="text-xs text-slate-400 mt-1">PNG, JPG, WEBP up to 10MB each</p>
                  </div>
                </div>

                {/* Preview Gallery */}
                {propertyForm.images && propertyForm.images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 mt-4">
                    {propertyForm.images.map((img, idx) => (
                      <div key={idx} className="relative aspect-square group rounded-lg overflow-hidden border border-slate-200 shadow-sm">
                        <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                           <button 
                             type="button"
                             onClick={(e) => { e.stopPropagation(); removeGalleryImage(idx); }}
                             className="p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-lg active:scale-90"
                           >
                             <X className="h-4 w-4" />
                           </button>
                        </div>
                        {idx === 0 && (
                          <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-primary-600 text-white text-[8px] font-bold rounded uppercase">
                            Preview
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">Description</label>
                <textarea 
                  required 
                  rows={3} 
                  value={propertyForm.description}
                  onChange={e => setPropertyForm({...propertyForm, description: e.target.value})}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                  placeholder="Tell potential buyers/renters about this property..."
                ></textarea>
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setIsPropertyModalOpen(false)} className="px-6 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium transition-all hover:bg-slate-50">Cancel</button>
                <button type="submit" className="px-8 py-2 bg-slate-900 text-white rounded-xl font-bold shadow-lg shadow-slate-900/20 flex items-center gap-2 transition-all active:scale-95">
                  {editingPropertyId ? <Save className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                  {editingPropertyId ? 'Save Changes' : 'Add Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;