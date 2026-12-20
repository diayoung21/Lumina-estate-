import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProperties } from '../context/PropertyContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Users, Shield, Search, Trash2, TrendingUp, UserCheck, 
  AlertCircle, Eye, X, Calendar, Mail, User as UserIcon, 
  Plus, Building2, MapPin, DollarSign, Layout, Home, 
  Image as ImageIcon, Tag, Check, Edit3, Save, AlertTriangle,
  Loader2, Upload, CloudUpload, FileImage, Megaphone, Wallet,
  CheckCircle2, RefreshCw, Globe, ArrowUpRight, Copy, ExternalLink,
  XCircle, Clock, CheckCheck, ThumbsUp, ThumbsDown, Lock, Unlock
} from 'lucide-react';
import { Property, PropertyType, ListingType, AdCampaign } from '../types';
import { COUNTRIES_DATA } from '../constants';
import { isPremiumListing } from '../utils/propertyTier';
import { usePayments, AdminUserSummary } from '../context/PaymentContext';
import { AdminTreasuryPanel } from '../components/AdminTreasuryPanel';

const OFFICIAL_TRANSFER_WALLET = '0x3f405B2f238ecaF2a954e3F41DD43510a2FcfA71';

const AdminPanel: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { 
    properties, addProperty, updateProperty, removeProperty, 
    adCampaigns, updateAdCampaign, deleteAdCampaign, resetToDefaultProperties,
    approvePaymentRequest, declinePaymentRequest
  } = useProperties();
  const {
    adminSummary,
    adminUsers,
    isLoadingTreasury,
    refreshAdminTreasury,
    setUserPaymentAccess,
    deleteAdminUser,
  } = usePayments();
  const [togglingUserId, setTogglingUserId] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  
  const [activeTab, setActiveTab] = useState<'treasury' | 'properties' | 'advertising' | 'users'>('treasury');
  const [adFilter, setAdFilter] = useState<'all' | 'pending' | 'confirmed' | 'declined'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [inspectingUser, setInspectingUser] = useState<AdminUserSummary | null>(null);
  const [isPropertyModalOpen, setIsPropertyModalOpen] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  
  // Payment Request inspection & decline modals
  const [inspectingAd, setInspectingAd] = useState<AdCampaign | null>(null);
  const [declineTargetAd, setDeclineTargetAd] = useState<AdCampaign | null>(null);
  const [declineReason, setDeclineReason] = useState('Payment transfer verification could not be confirmed');
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [copiedTxId, setCopiedTxId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  // Drag and drop states for device uploads
  const [isCoverDragging, setIsCoverDragging] = useState(false);
  const [isGalleryDragging, setIsGalleryDragging] = useState(false);
  const coverFileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);

  // Deletion Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<{ id: string, type: 'property' | 'user' | 'ad', title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Property Form State
  const initialFormState: Partial<Property> = {
    title: '',
    description: '',
    price: 500000,
    location: 'United States',
    address: '',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1200,
    type: 'apartment',
    listingType: 'buy',
    imageUrl: '',
    images: [],
    amenities: ['Concierge', 'Private Parking', 'Balcony', 'Smart Home', 'Security'],
    rating: 4.8,
    coordinates: { lat: 40.7128, lng: -74.0060 },
    agent: {
      name: 'System Admin',
      phone: '+1(548)3938726',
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
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/');
    } else {
      refreshAdminTreasury();
    }
  }, [isAuthenticated, user, navigate, refreshAdminTreasury]);

  const showToast = (text: string, type: 'success' | 'error' | 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4500);
  };

  const handleToggleUserPaymentAccess = async (targetUser: AdminUserSummary) => {
    if (targetUser.role === 'admin') return;
    const nextEnabled = !targetUser.paymentsEnabled;
    setTogglingUserId(targetUser.id);
    try {
      const updated = await setUserPaymentAccess(targetUser.id, nextEnabled);
      if (inspectingUser?.id === targetUser.id) {
        setInspectingUser(updated);
      }
      showToast(
        nextEnabled
          ? `Payment & deposit options are now visible for ${targetUser.name}.`
          : `Payment & deposit options have been hidden for ${targetUser.name}.`,
        nextEnabled ? 'success' : 'info'
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to update user access.', 'error');
    } finally {
      setTogglingUserId(null);
    }
  };

  const confirmDeleteUser = (userId: string, emailToDelete: string) => {
    setDeleteTarget({ id: userId, type: 'user', title: emailToDelete });
  };

  const confirmDeleteProperty = (id: string, title: string) => {
    setDeleteTarget({ id, type: 'property', title });
  };

  const confirmDeleteAd = (id: string, title: string) => {
    setDeleteTarget({ id, type: 'ad', title });
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    
    setIsDeleting(true);
    try {
      if (deleteTarget.type === 'user') {
        await deleteAdminUser(deleteTarget.id);
        if (inspectingUser?.id === deleteTarget.id) setInspectingUser(null);
      } else if (deleteTarget.type === 'property') {
        removeProperty(deleteTarget.id);
      } else if (deleteTarget.type === 'ad') {
        await deleteAdCampaign(deleteTarget.id);
        await refreshAdminTreasury();
      }
      setDeleteTarget(null);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to delete item.', 'error');
    } finally {
      setIsDeleting(false);
    }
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
    
    // Ensure an image exists (fallback to default luxury placeholder if none uploaded from device)
    const finalImageUrl = propertyForm.imageUrl || 
      (propertyForm.images && propertyForm.images.length > 0 ? propertyForm.images[0] : 'https://i.pinimg.com/736x/62/0d/73/620d7350ce8d563905a2f57945c06c35.jpg');

    if (editingPropertyId) {
      updateProperty(editingPropertyId, {
        ...propertyForm as Property,
        id: editingPropertyId,
        imageUrl: finalImageUrl
      });
    } else {
      const propertyToSave: Property = {
        ...propertyForm as Property,
        id: `lumina-${Date.now().toString(36)}`,
        imageUrl: finalImageUrl,
        postedAt: new Date().toISOString()
      };
      addProperty(propertyToSave);
    }
    
    setIsPropertyModalOpen(false);
    setPropertyForm(initialFormState);
  };

  // Device Main Cover Image Upload handler (FileReader -> Base64 Data URL)
  const handleCoverDeviceUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setPropertyForm(prev => ({
        ...prev,
        imageUrl: base64
      }));
    };
    reader.readAsDataURL(file);
  };

  // Device Gallery Multiple Image Upload handler (FileReader -> Base64 Data URL)
  const handleGalleryDeviceUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    fileArray.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPropertyForm(prev => {
          const currentImages = prev.images || [];
          const updated = [...currentImages, base64];
          return {
            ...prev,
            images: updated,
            // If no cover image exists yet, also make this the cover image
            imageUrl: prev.imageUrl || base64
          };
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const removeGalleryImage = (index: number) => {
    setPropertyForm(prev => {
      const updated = (prev.images || []).filter((_, i) => i !== index);
      return {
        ...prev,
        images: updated
      };
    });
  };

  const setAsCoverImage = (imageSrc: string) => {
    setPropertyForm(prev => ({
      ...prev,
      imageUrl: imageSrc
    }));
  };

  const filteredUsers = adminUsers.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProperties = properties.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter ads by search and status sub-tabs
  const filteredAds = adCampaigns.filter(ad => {
    const matchesSearch = 
      ad.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (ad.advertiserName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      ad.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (ad.txHash && ad.txHash.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (adFilter === 'pending') {
      return ad.paymentStatus === 'pending' || ad.status === 'pending';
    }
    if (adFilter === 'confirmed') {
      return ad.paymentStatus === 'confirmed' || ad.status === 'active';
    }
    if (adFilter === 'declined') {
      return ad.paymentStatus === 'declined' || ad.status === 'declined';
    }
    return true;
  });

  const pendingAdsCount = adCampaigns.filter(ad => ad.paymentStatus === 'pending' || ad.status === 'pending').length;
  const confirmedAdsCount = adCampaigns.filter(ad => ad.paymentStatus === 'confirmed' || ad.status === 'active').length;
  const declinedAdsCount = adCampaigns.filter(ad => ad.paymentStatus === 'declined' || ad.status === 'declined').length;

  const handleCopyWallet = () => {
    navigator.clipboard.writeText(OFFICIAL_TRANSFER_WALLET);
    setCopiedWallet(true);
    setTimeout(() => setCopiedWallet(false), 2000);
  };

  const handleCopyTxHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedTxId(hash);
    setTimeout(() => setCopiedTxId(null), 2000);
  };

  const handleApprove = async (campaignId: string, campaignTitle: string) => {
    try {
      await approvePaymentRequest(campaignId, user?.name || 'Administrator');
      await refreshAdminTreasury();
      showToast(`Payment received for "${campaignTitle}". Ad campaign is now live!`, 'success');
      if (inspectingAd?.id === campaignId) {
        setInspectingAd(null);
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to confirm payment.', 'error');
    }
  };

  const handleOpenDeclineModal = (ad: AdCampaign) => {
    setDeclineTargetAd(ad);
    setDeclineReason('Payment transfer verification could not be confirmed');
  };

  const handleConfirmDecline = async () => {
    if (!declineTargetAd) return;
    try {
      await declinePaymentRequest(declineTargetAd.id, declineReason, user?.name || 'Administrator');
      await refreshAdminTreasury();
      showToast(`Payment request for "${declineTargetAd.title}" was declined.`, 'error');
      setDeclineTargetAd(null);
      if (inspectingAd?.id === declineTargetAd.id) {
        setInspectingAd(null);
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to decline payment.', 'error');
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        
        {/* Toast Notification Banner */}
        {toastMessage && (
          <div className={`mb-6 p-4 rounded-2xl border shadow-lg flex items-center justify-between animate-in slide-in-from-top duration-300 ${
            toastMessage.type === 'success' 
              ? 'bg-emerald-900/90 border-emerald-700 text-emerald-100 shadow-emerald-900/20' 
              : toastMessage.type === 'error'
              ? 'bg-rose-900/90 border-rose-700 text-rose-100 shadow-rose-900/20'
              : 'bg-slate-900 border-slate-700 text-slate-100'
          }`}>
            <div className="flex items-center gap-3">
              {toastMessage.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              )}
              <span className="text-sm font-medium">{toastMessage.text}</span>
            </div>
            <button 
              onClick={() => setToastMessage(null)}
              className="p-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-slate-900 flex items-center gap-3">
              <Shield className="h-8 w-8 text-primary-600" />
              Lumina Admin Dashboard
            </h1>
            <p className="text-slate-500 mt-1">
              Admin-exclusive payment receipt, account withdrawals, estate inventory &amp; advertising desk.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap bg-white p-1 rounded-xl shadow-sm border border-slate-200">
              <button 
                onClick={() => { setActiveTab('treasury'); setSearchTerm(''); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'treasury' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <Wallet className="h-4 w-4" />
                <span>Treasury &amp; Payouts</span>
                {(adminSummary?.pendingCount ?? 0) > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-slate-950">
                    {adminSummary?.pendingCount}
                  </span>
                )}
              </button>
              <button 
                onClick={() => { setActiveTab('properties'); setSearchTerm(''); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'properties' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <Building2 className="h-4 w-4" /> Properties ({properties.length})
              </button>
              <button 
                onClick={() => { setActiveTab('advertising'); setSearchTerm(''); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all relative ${activeTab === 'advertising' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <Megaphone className="h-4 w-4" /> 
                <span>Advertising ({adCampaigns.length})</span>
                {pendingAdsCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-slate-950">
                    {pendingAdsCount}
                  </span>
                )}
              </button>
              <button 
                onClick={() => { setActiveTab('users'); setSearchTerm(''); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'users' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <Users className="h-4 w-4" /> Users ({adminUsers.length})
              </button>
            </div>

            <button
              onClick={() => {
                if (window.confirm('Reset database to the latest global non-African property catalog (20 listings per country)?')) {
                  resetToDefaultProperties();
                }
              }}
              title="Re-sync Global Estate Database"
              className="p-2.5 bg-white hover:bg-slate-100 text-slate-600 rounded-xl border border-slate-200 transition-colors shadow-sm"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <Wallet className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Admin Treasury Available</p>
              <h3 className="text-2xl font-bold text-emerald-600 font-mono tabular-nums">
                ${(adminSummary?.availableTreasuryUSD ?? 0).toLocaleString()}
              </h3>
              <p className="text-[11px] text-slate-400">Ready for Admin Withdrawal</p>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Pending Receipts</p>
              <h3 className="text-2xl font-bold text-amber-600 font-mono tabular-nums">
                {adminSummary?.pendingCount ?? 0}
              </h3>
              <p className="text-[11px] text-slate-400">Awaiting Admin Confirmation</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Listings</p>
              <h3 className="text-2xl font-bold text-slate-900 font-mono tabular-nums">{properties.length}</h3>
              <p className="text-[11px] text-slate-400">{confirmedAdsCount} Active Ad Campaigns</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Registered Accounts</p>
              <h3 className="text-2xl font-bold text-slate-900 font-mono tabular-nums">{adminUsers.length}</h3>
              <p className="text-[11px] text-slate-400">Verified Platform Members</p>
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                {activeTab === 'treasury' && <Wallet className="h-5 w-5 text-emerald-600" />}
                {activeTab === 'properties' && <Building2 className="h-5 w-5 text-primary-600" />}
                {activeTab === 'advertising' && <Megaphone className="h-5 w-5 text-emerald-600" />}
                {activeTab === 'users' && <Users className="h-5 w-5 text-blue-600" />}
                {activeTab === 'treasury'
                  ? 'Admin Treasury, Payment Receipts & Withdrawals'
                  : activeTab === 'properties'
                  ? 'Global Property Inventory'
                  : activeTab === 'advertising'
                  ? 'Card & Wallet Advertising Desk'
                  : 'Registered Users'}
              </h2>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder={`Search ${activeTab}...`} 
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
                  <Plus className="h-4 w-4" /> Post New Property
                </button>
              )}
            </div>
          </div>

          {/* Sub-Filters & Wallet Info Banner for Advertising Tab */}
          {activeTab === 'advertising' && (
            <div className="p-6 bg-slate-900 border-b border-slate-800 text-white space-y-6">
              
              {/* Official Transfer Wallet Card */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                    <Wallet className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Official Transfer Wallet</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Multi-Chain Receiver
                      </span>
                    </div>
                    <div className="font-mono text-sm sm:text-base font-bold text-white tracking-wide break-all mt-0.5">
                      {OFFICIAL_TRANSFER_WALLET}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Supported Networks: TRC20, ERC20, BEP20, POLYGON, SOLANA, ARBITRUM
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                  <button
                    onClick={handleCopyWallet}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-bold transition-all shadow-sm"
                  >
                    {copiedWallet ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    {copiedWallet ? 'Copied Wallet!' : 'Copy Wallet Address'}
                  </button>
                </div>
              </div>

              {/* Status Filter Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Filter Requests:</span>
                <button
                  onClick={() => setAdFilter('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    adFilter === 'all' 
                      ? 'bg-white text-slate-900 shadow-md' 
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
                  }`}
                >
                  All Requests ({adCampaigns.length})
                </button>
                <button
                  onClick={() => setAdFilter('pending')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    adFilter === 'pending' 
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' 
                      : 'bg-slate-800 text-amber-300 hover:bg-slate-700 border border-amber-500/30'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Pending Approval ({pendingAdsCount})
                </button>
                <button
                  onClick={() => setAdFilter('confirmed')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    adFilter === 'confirmed' 
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20' 
                      : 'bg-slate-800 text-emerald-300 hover:bg-slate-700 border border-emerald-500/30'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Confirmed & Live ({confirmedAdsCount})
                </button>
                <button
                  onClick={() => setAdFilter('declined')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    adFilter === 'declined' 
                      ? 'bg-rose-600 text-white shadow-md' 
                      : 'bg-slate-800 text-rose-300 hover:bg-slate-700 border border-rose-500/30'
                  }`}
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Declined ({declinedAdsCount})
                </button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            {/* TREASURY & PAYOUTS TAB */}
            {activeTab === 'treasury' && (
              <AdminTreasuryPanel searchTerm={searchTerm} onNotify={showToast} />
            )}

            {/* PROPERTIES TAB */}
            {activeTab === 'properties' && (
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">Property</th>
                    <th className="px-6 py-4">Location / Country</th>
                    <th className="px-6 py-4">Listing / Type</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Rooms</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProperties.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">No properties found</td></tr>
                  ) : (
                    filteredProperties.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 flex items-center gap-3">
                          <img src={p.imageUrl} alt="" referrerPolicy="no-referrer" className="h-12 w-16 object-cover rounded-lg shadow-sm border border-slate-200" />
                          <div className="max-w-xs">
                            <div className="font-medium text-slate-900 truncate">{p.title}</div>
                            <div className="text-xs text-slate-500 truncate">{p.address}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-medium text-slate-800">{p.location}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-tight ${p.listingType === 'buy' ? 'bg-orange-50 text-orange-700 border border-orange-200' : 'bg-purple-50 text-purple-700 border border-purple-200'}`}>
                            {p.listingType === 'buy' ? 'For Sale' : 'For Rent'} &bull; {p.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">
                          ${p.price.toLocaleString()} {p.listingType === 'rent' ? '/mo' : ''}
                        </td>
                        <td className="px-6 py-4 text-slate-500 font-medium">
                          {p.bedrooms} bed &bull; {p.bathrooms} bath
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button 
                              onClick={() => handleEditProperty(p)}
                              className="p-2 text-slate-400 hover:text-primary-600 transition-all active:scale-90"
                              title="Edit Property & Device Images"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => confirmDeleteProperty(p.id, p.title)}
                              className="p-2 text-slate-400 hover:text-red-600 transition-all active:scale-90"
                              title="Delete Property"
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

            {/* ADVERTISING & USDT PAYMENTS TAB */}
            {activeTab === 'advertising' && (
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">Campaign / Creative</th>
                    <th className="px-6 py-4">Advertiser & Contact</th>
                    <th className="px-6 py-4">Amount & Network</th>
                    <th className="px-6 py-4">Payment Proof / Hash</th>
                    <th className="px-6 py-4">Payment Status</th>
                    <th className="px-6 py-4 text-right">Review & Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAds.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-14 text-center text-slate-400">
                        <Megaphone className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                        <p className="font-medium text-slate-600">No payment requests matching the selected filter.</p>
                        <p className="text-xs text-slate-400 mt-1">Users requesting advertising sponsorship will appear here.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredAds.map((ad) => {
                      const isPending = ad.paymentStatus === 'pending' || ad.status === 'pending';
                      const isDeclined = ad.paymentStatus === 'declined' || ad.status === 'declined';
                      const isConfirmed = ad.paymentStatus === 'confirmed' || ad.status === 'active';

                      return (
                        <tr key={ad.id} className="hover:bg-slate-50/80 transition-colors">
                          
                          {/* Creative */}
                          <td className="px-6 py-4 flex items-center gap-3">
                            {ad.bannerImageUrl && (
                              <img 
                                src={ad.bannerImageUrl} 
                                alt="" 
                                className="h-12 w-16 object-cover rounded-lg shadow-sm border border-slate-200 cursor-pointer hover:opacity-90 transition-opacity" 
                                onClick={() => setInspectingAd(ad)}
                              />
                            )}
                            <div className="max-w-xs">
                              <div 
                                className="font-bold text-slate-900 truncate hover:text-primary-600 cursor-pointer"
                                onClick={() => setInspectingAd(ad)}
                              >
                                {ad.title}
                              </div>
                              <a 
                                href={ad.targetLink} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="text-xs text-primary-600 hover:underline flex items-center gap-1 mt-0.5 truncate"
                              >
                                <span className="truncate max-w-[180px]">{ad.targetLink}</span>
                                <ArrowUpRight className="w-3 h-3 shrink-0" />
                              </a>
                            </div>
                          </td>

                          {/* Advertiser */}
                          <td className="px-6 py-4">
                            <div className="font-medium text-slate-900">{ad.advertiserName}</div>
                            <div className="text-xs text-slate-500">{ad.email}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              {new Date(ad.createdAt).toLocaleDateString()}
                            </div>
                          </td>

                          {/* Amount & Method */}
                          <td className="px-6 py-4">
                            <div className="font-bold text-emerald-600 text-base font-mono tabular-nums">
                              ${ad.amountUSD || ad.priceUSDT}.00
                            </div>
                            <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
                              {ad.paymentMethod === 'card'
                                ? `${ad.cardBrand || 'Card'} •••• ${ad.cardLast4 || ''}`
                                : ad.paymentMethod === 'lumina_wallet'
                                ? 'Lumina Wallet'
                                : `Wallet (${ad.network})`}
                            </span>
                          </td>

                          {/* Hash & Receiving Wallet */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs text-slate-700 bg-slate-100 px-2 py-1 rounded border border-slate-200 truncate max-w-[130px]">
                                {ad.txHash}
                              </span>
                              <button
                                onClick={() => handleCopyTxHash(ad.txHash)}
                                className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
                                title="Copy Tx Hash"
                              >
                                {copiedTxId === ad.txHash ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                            <div className="text-[10px] text-slate-400 mt-1 font-mono truncate max-w-[160px]">
                              To: 0x3f405B...cFA71
                            </div>
                          </td>

                          {/* Payment Status Badge */}
                          <td className="px-6 py-4">
                            {isPending && (
                              <div>
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300 animate-pulse">
                                  <Clock className="w-3 h-3 text-amber-600" />
                                  Pending Admin Review
                                </span>
                                <div className="text-[11px] text-amber-700/80 mt-1">Awaiting decision</div>
                              </div>
                            )}

                            {isConfirmed && (
                              <div>
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  Payment Confirmed
                                </span>
                                <div className="text-[11px] text-slate-400 mt-1">
                                  Expires: {new Date(ad.expiresAt).toLocaleDateString()}
                                </div>
                              </div>
                            )}

                            {isDeclined && (
                              <div>
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-800 border border-rose-300">
                                  <XCircle className="w-3 h-3 text-rose-600" />
                                  Payment Declined
                                </span>
                                {ad.declineReason && (
                                  <div className="text-[11px] text-rose-600/90 mt-1 max-w-xs truncate" title={ad.declineReason}>
                                    Note: {ad.declineReason}
                                  </div>
                                )}
                              </div>
                            )}

                            {ad.status === 'paused' && (
                              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 uppercase">
                                Paused
                              </span>
                            )}
                          </td>

                          {/* Review & Actions Column */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              
                              {/* APPROVE / DECLINE BUTTONS FOR PENDING REQUESTS */}
                              {isPending && (
                                <>
                                  <button
                                    onClick={() => handleApprove(ad.id, ad.title)}
                                    className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all active:scale-95"
                                    title="Accept payment and broadcast live campaign"
                                  >
                                    <CheckCheck className="w-3.5 h-3.5" />
                                    Accept
                                  </button>

                                  <button
                                    onClick={() => handleOpenDeclineModal(ad)}
                                    className="px-3 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl border border-rose-200 flex items-center gap-1.5 transition-all active:scale-95"
                                    title="Decline payment request"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                    Decline
                                  </button>
                                </>
                              )}

                              {/* ACTIONS FOR CONFIRMED ADS */}
                              {isConfirmed && (
                                <>
                                  {ad.status === 'active' ? (
                                    <button
                                      onClick={() => updateAdCampaign(ad.id, { status: 'paused' })}
                                      className="px-2.5 py-1 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200 transition-colors"
                                    >
                                      Pause
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => updateAdCampaign(ad.id, { status: 'active' })}
                                      className="px-2.5 py-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors"
                                    >
                                      Resume
                                    </button>
                                  )}
                                </>
                              )}

                              {/* ACTIONS FOR DECLINED ADS */}
                              {isDeclined && (
                                <button
                                  onClick={() => handleApprove(ad.id, ad.title)}
                                  className="px-2.5 py-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors"
                                  title="Re-evaluate and accept payment"
                                >
                                  Re-Approve
                                </button>
                              )}

                              {/* INSPECT PROOF BUTTON */}
                              <button
                                onClick={() => setInspectingAd(ad)}
                                className="p-2 text-slate-400 hover:text-primary-600 transition-all active:scale-90"
                                title="Inspect Payment Proof & Creative"
                              >
                                <Eye className="h-4 w-4" />
                              </button>

                              {/* DELETE BUTTON */}
                              <button 
                                onClick={() => confirmDeleteAd(ad.id, ad.title)}
                                className="p-2 text-slate-400 hover:text-red-600 transition-all active:scale-90"
                                title="Delete Ad Entry"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>

                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}

            {/* USERS TAB */}
            {activeTab === 'users' && (
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Wallet Balance</th>
                    <th className="px-6 py-4">Payment &amp; Deposit Option</th>
                    <th className="px-6 py-4">Joined Date</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoadingTreasury ? (
                    <tr><td colSpan={6} className="px-6 py-8 text-center">Loading users...</td></tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-8 text-center">No users found</td></tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs uppercase">{u.name.charAt(0)}</div>
                          <div><div className="font-medium text-slate-900">{u.name}</div><div className="text-xs text-slate-500">{u.email}</div></div>
                        </td>
                        <td className="px-6 py-4"><span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium uppercase tracking-tight">{u.role || 'user'}</span></td>
                        <td className="px-6 py-4 font-mono font-bold text-slate-900 tabular-nums">${(u.walletBalanceUSD || 0).toLocaleString()}</td>
                        <td className="px-6 py-4">
                          {u.role === 'admin' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-900 text-white">
                              <Unlock className="w-3 h-3 text-emerald-400" /> Admin Full Access
                            </span>
                          ) : u.paymentsEnabled ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <Unlock className="w-3 h-3 text-emerald-600" /> Visible &amp; Allowed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                              <Lock className="w-3 h-3 text-amber-600" /> Hidden (Locked)
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-slate-500">{new Date(u.joinedAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {u.role !== 'admin' && (
                              <button
                                type="button"
                                disabled={togglingUserId === u.id}
                                onClick={() => handleToggleUserPaymentAccess(u)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-50 ${
                                  u.paymentsEnabled
                                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                                }`}
                              >
                                {u.paymentsEnabled ? (
                                  <>
                                    <Lock className="w-3.5 h-3.5" /> Hide / Lock
                                  </>
                                ) : (
                                  <>
                                    <Unlock className="w-3.5 h-3.5" /> Allow Payments
                                  </>
                                )}
                              </button>
                            )}
                            <button onClick={() => setInspectingUser(u)} className="p-2 text-slate-400 hover:text-primary-600 transition-all active:scale-90"><Eye className="h-4 w-4" /></button>
                            {u.role !== 'admin' && (
                              <button onClick={() => confirmDeleteUser(u.id, u.email)} className="p-2 text-slate-400 hover:text-red-600 transition-all active:scale-90"><Trash2 className="h-4 w-4" /></button>
                            )}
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
                <h3 className="text-xl font-bold text-slate-900 mb-2">Delete {deleteTarget.type === 'user' ? 'Account' : deleteTarget.type === 'ad' ? 'Ad Campaign' : 'Property'}?</h3>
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
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                              <div className="bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                                {inspectingUser.paymentsEnabled || inspectingUser.role === 'admin' ? (
                                  <Unlock className="h-5 w-5 text-emerald-600" />
                                ) : (
                                  <Lock className="h-5 w-5 text-amber-600" />
                                )}
                              </div>
                              <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5 block">Payment &amp; Deposit Visibility</label>
                                <div className="text-slate-900 font-medium">
                                  {inspectingUser.role === 'admin'
                                    ? 'Admin Full Access'
                                    : inspectingUser.paymentsEnabled
                                    ? 'Allowed — User can see and make deposits/payments'
                                    : 'Hidden — Locked until Admin enables'}
                                </div>
                              </div>
                            </div>
                            {inspectingUser.role !== 'admin' && (
                              <button
                                type="button"
                                disabled={togglingUserId === inspectingUser.id}
                                onClick={() => handleToggleUserPaymentAccess(inspectingUser)}
                                className={`px-3.5 py-2 rounded-lg text-xs font-bold shrink-0 ${
                                  inspectingUser.paymentsEnabled
                                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                }`}
                              >
                                {inspectingUser.paymentsEnabled ? 'Revoke' : 'Allow'}
                              </button>
                            )}
                        </div>
                    </div>
                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button onClick={() => setInspectingUser(null)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg font-medium">Close</button>
                    {inspectingUser.role !== 'admin' && (
                      <button onClick={() => confirmDeleteUser(inspectingUser.id, inspectingUser.email)} className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium flex items-center gap-2 shadow-sm shadow-red-200 transition-all active:scale-95"><Trash2 className="h-4 w-4" /> Delete Account</button>
                    )}
                </div>
            </div>
        </div>
      )}

      {/* Decline Payment Request Modal */}
      {declineTargetAd && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-100">
            <div className="p-6 bg-rose-50 border-b border-rose-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow-md shadow-rose-600/20">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Decline Payment Request</h3>
                  <p className="text-xs text-rose-700 font-medium">Campaign: "{declineTargetAd.title}"</p>
                </div>
              </div>
              <button 
                onClick={() => setDeclineTargetAd(null)}
                className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-rose-100/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Campaign summary */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Advertiser:</span>
                  <span className="font-bold text-slate-800">{declineTargetAd.advertiserName} ({declineTargetAd.email})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount & Network:</span>
                  <span className="font-bold text-emerald-600">{declineTargetAd.priceUSDT} USDT ({declineTargetAd.network})</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Provided Tx Hash:</span>
                  <span className="font-mono text-[11px] text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 truncate max-w-[200px]">
                    {declineTargetAd.txHash}
                  </span>
                </div>
              </div>

              {/* Quick Select Preset Reasons */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                  Quick Reason Presets
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Transaction hash could not be verified on blockchain explorer',
                    'USDT transferred does not match required tier amount',
                    'Incorrect destination wallet address was used',
                    'Banner creative violates advertising guidelines',
                    'Target URL is broken or insecure'
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setDeclineReason(preset)}
                      className={`text-xs px-3 py-1.5 rounded-xl border text-left transition-all ${
                        declineReason === preset 
                          ? 'bg-rose-50 border-rose-400 text-rose-800 font-bold' 
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Reason Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Decline Reason / Instructions for Advertiser
                </label>
                <textarea
                  rows={3}
                  value={declineReason}
                  onChange={(e) => setDeclineReason(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-sm resize-none"
                  placeholder="Provide explicit feedback on why this transaction or creative was declined..."
                />
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeclineTargetAd(null)}
                className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium text-sm hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDecline}
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-rose-600/20 flex items-center gap-2 transition-all active:scale-95"
              >
                <XCircle className="w-4 h-4" />
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inspect Ad Campaign & Payment Proof Modal */}
      {inspectingAd && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden relative animate-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-primary-100 text-primary-600 flex items-center justify-center">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-xl text-slate-900">Campaign & Payment Proof</h3>
                  <p className="text-xs text-slate-500">ID: {inspectingAd.id}</p>
                </div>
              </div>
              <button 
                onClick={() => setInspectingAd(null)} 
                className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto">
              
              {/* Status Header Banner */}
              <div className={`p-4 rounded-2xl border flex items-center justify-between ${
                inspectingAd.paymentStatus === 'pending' || inspectingAd.status === 'pending'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : inspectingAd.paymentStatus === 'declined' || inspectingAd.status === 'declined'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}>
                <div className="flex items-center gap-3">
                  {inspectingAd.paymentStatus === 'pending' || inspectingAd.status === 'pending' ? (
                    <Clock className="w-5 h-5 text-amber-600" />
                  ) : inspectingAd.paymentStatus === 'declined' || inspectingAd.status === 'declined' ? (
                    <XCircle className="w-5 h-5 text-rose-600" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  )}
                  <div>
                    <div className="font-bold text-sm">
                      {inspectingAd.paymentStatus === 'pending' || inspectingAd.status === 'pending'
                        ? 'Payment Awaiting Confirmation'
                        : inspectingAd.paymentStatus === 'declined' || inspectingAd.status === 'declined'
                        ? 'Payment Request Declined'
                        : 'Payment Verified & Campaign Live'}
                    </div>
                    <div className="text-xs opacity-80">
                      Tier: {inspectingAd.tier.toUpperCase()} &bull; {inspectingAd.durationDays} Days Duration
                    </div>
                  </div>
                </div>
                
                <span className="font-bold text-lg">
                  {inspectingAd.priceUSDT}.00 USDT
                </span>
              </div>

              {/* Banner Creative Preview */}
              {inspectingAd.bannerImageUrl && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                    Banner Creative Preview
                  </label>
                  <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm">
                    <img 
                      src={inspectingAd.bannerImageUrl} 
                      alt="Banner Preview" 
                      className="w-full h-48 object-cover"
                    />
                  </div>
                </div>
              )}

              {/* Campaign Title & Target Link */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Campaign Title</span>
                  <span className="font-bold text-slate-900">{inspectingAd.title}</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Target Landing Page</span>
                  <a 
                    href={inspectingAd.targetLink} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-xs text-primary-600 font-bold hover:underline flex items-center gap-1 truncate"
                  >
                    {inspectingAd.targetLink} <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              </div>

              {/* On-Chain Payment Proof Verification Details */}
              <div className="p-5 bg-slate-900 rounded-2xl text-white space-y-4 border border-slate-800">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                    <Wallet className="w-4 h-4" /> On-Chain Transfer Proof
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Network: {inspectingAd.network}
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">Sender's Transaction Hash (TxID):</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 text-slate-200 break-all select-all flex-1">
                        {inspectingAd.txHash}
                      </span>
                      <button
                        onClick={() => handleCopyTxHash(inspectingAd.txHash)}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 flex items-center gap-1 font-medium transition-colors"
                      >
                        {copiedTxId === inspectingAd.txHash ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 block mb-1">Designated Receiving Multi-Chain Wallet:</span>
                    <div className="font-mono bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 text-emerald-400 break-all select-all">
                      {OFFICIAL_TRANSFER_WALLET}
                    </div>
                  </div>
                </div>
              </div>

              {/* Decline Reason (if declined) */}
              {inspectingAd.declineReason && (
                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 text-xs">
                  <span className="font-bold text-rose-800 block mb-1">Recorded Decline Reason:</span>
                  <p className="text-rose-700">{inspectingAd.declineReason}</p>
                  {inspectingAd.reviewedBy && (
                    <span className="text-[10px] text-rose-500 mt-2 block">
                      Reviewed by {inspectingAd.reviewedBy} on {inspectingAd.reviewedAt ? new Date(inspectingAd.reviewedAt).toLocaleString() : 'N/A'}
                    </span>
                  )}
                </div>
              )}

              {/* Advertiser Information */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
                <span className="font-bold text-slate-800 uppercase tracking-wider block mb-1">Advertiser Profile</span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-400">Name:</span> <span className="font-medium text-slate-800">{inspectingAd.advertiserName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Email:</span> <span className="font-medium text-slate-800">{inspectingAd.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Submitted:</span> <span className="font-medium text-slate-800">{new Date(inspectingAd.createdAt).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Expires:</span> <span className="font-medium text-slate-800">{new Date(inspectingAd.expiresAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Bottom Actions */}
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button 
                onClick={() => setInspectingAd(null)} 
                className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium text-sm hover:bg-slate-100"
              >
                Close
              </button>

              <div className="flex items-center gap-2">
                {/* If pending: allow direct Approve or Decline */}
                {(inspectingAd.paymentStatus === 'pending' || inspectingAd.status === 'pending') && (
                  <>
                    <button
                      onClick={() => handleOpenDeclineModal(inspectingAd)}
                      className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold text-sm flex items-center gap-2 transition-all active:scale-95"
                    >
                      <X className="w-4 h-4" />
                      Decline Request
                    </button>
                    <button
                      onClick={() => handleApprove(inspectingAd.id, inspectingAd.title)}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-600/20 flex items-center gap-2 transition-all active:scale-95"
                    >
                      <CheckCheck className="w-4 h-4" />
                      Accept & Activate
                    </button>
                  </>
                )}

                {/* If declined: allow Re-approve */}
                {(inspectingAd.paymentStatus === 'declined' || inspectingAd.status === 'declined') && (
                  <button
                    onClick={() => handleApprove(inspectingAd.id, inspectingAd.title)}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-600/20 flex items-center gap-2 transition-all active:scale-95"
                  >
                    <CheckCheck className="w-4 h-4" />
                    Re-Approve Payment
                  </button>
                )}

                {/* If confirmed: allow toggle pause/resume */}
                {(inspectingAd.paymentStatus === 'confirmed' || inspectingAd.status === 'active') && inspectingAd.status === 'active' && (
                  <button
                    onClick={() => {
                      updateAdCampaign(inspectingAd.id, { status: 'paused' });
                      setInspectingAd({ ...inspectingAd, status: 'paused' });
                    }}
                    className="px-4 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl font-bold text-sm"
                  >
                    Pause Campaign
                  </button>
                )}
                {inspectingAd.status === 'paused' && (
                  <button
                    onClick={() => {
                      updateAdCampaign(inspectingAd.id, { status: 'active' });
                      setInspectingAd({ ...inspectingAd, status: 'active' });
                    }}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm shadow-lg"
                  >
                    Resume Campaign
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Property Modal (Add / Edit) with DEVICE ONLY IMAGE UPLOADS */}
      {isPropertyModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden relative animate-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
              <div>
                <h3 className="font-serif font-bold text-xl text-slate-900 flex items-center gap-2">
                  {editingPropertyId ? <Edit3 className="h-5 w-5 text-primary-600" /> : <Plus className="h-5 w-5 text-primary-600" />}
                  {editingPropertyId ? 'Edit Property Listing' : 'Post New Property (From Device Images)'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload all property photos directly from your local computer or phone.
                </p>
              </div>
              <button onClick={() => setIsPropertyModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors p-2 rounded-xl hover:bg-slate-200">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handlePropertySubmit} className="p-6 space-y-6 overflow-y-auto">
              
              {/* PRIMARY COVER IMAGE - DIRECT FROM DEVICE */}
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <label className="text-sm font-bold text-slate-800 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-primary-600" /> Primary Cover Image (Upload from Device) *
                  </span>
                  {propertyForm.imageUrl && (
                    <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Device Photo Selected
                    </span>
                  )}
                </label>

                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsCoverDragging(true); }}
                  onDragLeave={() => setIsCoverDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setIsCoverDragging(false); handleCoverDeviceUpload(e.dataTransfer.files); }}
                  onClick={() => coverFileInputRef.current?.click()}
                  className={`cursor-pointer border-2 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center text-center transition-all ${
                    isCoverDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-300 bg-white hover:border-primary-400 hover:bg-slate-50'
                  }`}
                >
                  <input 
                    type="file" 
                    ref={coverFileInputRef}
                    onChange={(e) => handleCoverDeviceUpload(e.target.files)}
                    className="hidden" 
                    accept="image/*"
                  />
                  {propertyForm.imageUrl ? (
                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
                      <img 
                        src={propertyForm.imageUrl} 
                        alt="Cover" 
                        referrerPolicy="no-referrer"
                        className="w-36 h-24 object-cover rounded-xl border border-slate-200 shadow-sm shrink-0" 
                      />
                      <div className="text-left flex-1">
                        <p className="text-sm font-bold text-slate-800">Main Cover Photo Loaded</p>
                        <p className="text-xs text-slate-500 mt-0.5">Click anywhere to change/replace image from your device</p>
                        <span className="inline-block mt-2 px-3 py-1 bg-primary-50 text-primary-700 rounded-lg text-xs font-bold">
                          Change Photo
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="py-2">
                      <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-2">
                        <CloudUpload className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-bold text-slate-800">Click to browse or drop cover image from device</p>
                      <p className="text-xs text-slate-400 mt-0.5">Supports PNG, JPG, JPEG, WEBP from your local machine</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5"><Layout className="h-3.5 w-3.5 text-primary-600" /> Title</label>
                  <input 
                    required 
                    type="text" 
                    value={propertyForm.title}
                    onChange={e => setPropertyForm({...propertyForm, title: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                    placeholder="e.g. Modern Sunset Apartment"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5"><DollarSign className="h-3.5 w-3.5 text-primary-600" /> Price ($ USD)</label>
                  <input 
                    required 
                    type="number" 
                    value={propertyForm.price}
                    onChange={e => setPropertyForm({...propertyForm, price: Number(e.target.value)})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-primary-600" /> Country (Non-African)</label>
                  <select 
                    value={propertyForm.location}
                    onChange={e => setPropertyForm({...propertyForm, location: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-sm font-medium"
                  >
                    {COUNTRIES_DATA.map(c => (
                      <option key={c.name} value={c.name}>{c.flag} {c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-primary-600" /> Full Street Address</label>
                  <input 
                    required 
                    type="text" 
                    value={propertyForm.address}
                    onChange={e => setPropertyForm({...propertyForm, address: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                    placeholder="e.g. 10 Hudson Yards, Apt 42B"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Listing Type</label>
                  <select 
                    value={propertyForm.listingType}
                    onChange={e => setPropertyForm({...propertyForm, listingType: e.target.value as ListingType})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                  >
                    <option value="buy">For Sale (Purchase)</option>
                    <option value="rent">For Rent (Monthly)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Property Type</label>
                  <select 
                    value={propertyForm.type}
                    onChange={e => setPropertyForm({...propertyForm, type: e.target.value as PropertyType})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                  >
                    <option value="apartment">Apartment</option>
                    <option value="house">House / Villa</option>
                    <option value="penthouse">Penthouse</option>
                    <option value="loft">Loft</option>
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Beds</label>
                    <input type="number" value={propertyForm.bedrooms} onChange={e => setPropertyForm({...propertyForm, bedrooms: Number(e.target.value)})} className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Baths</label>
                    <input type="number" value={propertyForm.bathrooms} onChange={e => setPropertyForm({...propertyForm, bathrooms: Number(e.target.value)})} className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Sq Ft</label>
                    <input type="number" value={propertyForm.sqft} onChange={e => setPropertyForm({...propertyForm, sqft: Number(e.target.value)})} className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Agent Contact / WhatsApp</label>
                  <input 
                    type="text" 
                    value={propertyForm.agent?.phone || ''}
                    onChange={e => setPropertyForm({...propertyForm, agent: { ...propertyForm.agent!, phone: e.target.value }})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none"
                    placeholder="+1(548)3938726"
                  />
                </div>
              </div>

              {/* GALLERY MULTI-IMAGE UPLOAD FROM DEVICE */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                    <FileImage className="h-3.5 w-3.5 text-primary-600" /> Additional Gallery Images (Upload from Device)
                  </label>
                  <span className="text-xs text-slate-400">
                    {propertyForm.images?.length || 0} photos attached
                  </span>
                </div>
                
                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsGalleryDragging(true); }}
                  onDragLeave={() => setIsGalleryDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setIsGalleryDragging(false); handleGalleryDeviceUpload(e.dataTransfer.files); }}
                  onClick={() => galleryFileInputRef.current?.click()}
                  className={`relative cursor-pointer group transition-all duration-300 border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center gap-2 ${
                    isGalleryDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-200 bg-slate-50 hover:border-primary-400 hover:bg-slate-100'
                  }`}
                >
                  <input 
                    type="file" 
                    multiple 
                    ref={galleryFileInputRef}
                    onChange={(e) => handleGalleryDeviceUpload(e.target.files)}
                    className="hidden" 
                    accept="image/*"
                  />
                  <div className="p-3 rounded-xl bg-white text-slate-400 group-hover:text-primary-500 shadow-sm">
                    <CloudUpload className="h-6 w-6" />
                  </div>
                  <p className="text-xs font-bold text-slate-700">Select multiple device photos to attach to gallery</p>
                  <p className="text-[11px] text-slate-400">Drag and drop any number of photos from your folders</p>
                </div>

                {/* Preview Gallery with Set as Cover / Delete */}
                {propertyForm.images && propertyForm.images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 mt-3">
                    {propertyForm.images.map((img, idx) => (
                      <div key={idx} className="relative aspect-square group rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
                        <img src={img} alt={`Gallery ${idx}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-1">
                           <button 
                             type="button"
                             onClick={(e) => { e.stopPropagation(); setAsCoverImage(img); }}
                             className="px-1.5 py-1 bg-primary-600 text-white text-[9px] font-bold rounded hover:bg-primary-700"
                           >
                             Make Cover
                           </button>
                           <button 
                             type="button"
                             onClick={(e) => { e.stopPropagation(); removeGalleryImage(idx); }}
                             className="p-1 bg-red-600 text-white rounded hover:bg-red-700"
                           >
                             <Trash2 className="h-3 w-3" />
                           </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Property Description</label>
                <textarea 
                  required 
                  rows={3} 
                  value={propertyForm.description}
                  onChange={e => setPropertyForm({...propertyForm, description: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-sm resize-none"
                  placeholder="Describe key architectural features, floor plans, panoramic views, security, and amenities..."
                ></textarea>
              </div>

              <label className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100/70 transition-colors">
                <div>
                  <span className="text-sm font-bold text-slate-900 block">Premium Listing · 360° Virtual Tour Overlay</span>
                  <span className="text-xs text-slate-500 block mt-0.5">
                    Displays the interactive 360-degree virtual tour overlay button on the property detail page.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isPremiumListing(propertyForm)}
                  onChange={(e) => setPropertyForm({ ...propertyForm, isPremium: e.target.checked })}
                  className="w-5 h-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500 shrink-0"
                />
              </label>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setIsPropertyModalOpen(false)} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium transition-all hover:bg-slate-50 text-sm">Cancel</button>
                <button type="submit" className="px-8 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg shadow-slate-900/20 flex items-center gap-2 transition-all active:scale-95 text-sm">
                  {editingPropertyId ? <Save className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                  {editingPropertyId ? 'Save Changes' : 'Publish Property Listing'}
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
