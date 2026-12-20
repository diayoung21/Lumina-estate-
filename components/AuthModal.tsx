import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, User, ArrowRight, Loader2, Building2, AlertCircle, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthModal: React.FC = () => {
  const { isModalOpen, closeModal, login, register, setupAdmin, isAdminConfigured } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  const isFirstRunAdminSetup = isAdminMode && !isAdminConfigured;

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!isModalOpen) {
      setError(null);
      setFormData({ name: '', email: '', password: '' });
      setShowPassword(false);
      setIsLogin(true);
      setIsAdminMode(false);
    }
  }, [isModalOpen]);

  if (!isModalOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isFirstRunAdminSetup) {
        if (formData.password.length < 8) {
          throw new Error('Admin password must be at least 8 characters long.');
        }
        await setupAdmin(formData.email, formData.name || 'Isak Hamilton', formData.password);
      } else if (isLogin || isAdminMode) {
        await login(formData.email, formData.password);
      } else {
        if (formData.name.trim().split(/\s+/).length < 2) {
          throw new Error('Please enter your full name (first and last name).');
        }
        if (formData.password.length < 8) {
          throw new Error('Password must be at least 8 characters long.');
        }
        await register(formData.email, formData.name, formData.password);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const toggleAdminMode = () => {
    setIsAdminMode(!isAdminMode);
    setIsLogin(true);
    setError(null);
    setFormData({ name: '', email: '', password: '' });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative animate-in zoom-in-95 duration-200 border ${isAdminMode ? 'border-primary-500 ring-4 ring-primary-50' : 'border-slate-100'}`}>

        {/* Close Button */}
        <button
          onClick={() => { closeModal(); }}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors z-10 p-1.5"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col h-full">
          {/* Header */}
          <div className={`p-8 text-center border-b transition-colors ${isAdminMode ? 'bg-primary-50 border-primary-100' : 'bg-slate-50 border-slate-100'}`}>
            <div className="inline-flex items-center gap-2 justify-center mb-3">
              {isAdminMode ? <ShieldCheck className="h-6 w-6 text-primary-600" /> : <Building2 className="h-6 w-6 text-primary-600" />}
              <span className="font-serif text-xl font-bold text-slate-900">Lumina</span>
            </div>

            <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">
              {isFirstRunAdminSetup
                ? 'Initialize Admin Account'
                : isAdminMode
                ? 'Admin Access'
                : isLogin
                ? 'Welcome Back'
                : 'Create an Account'}
            </h2>
            <p className="text-slate-500 text-sm">
              {isFirstRunAdminSetup
                ? 'Create the sole administrator account for treasury & settlement'
                : isAdminMode
                ? 'Secure login for administrators'
                : isLogin
                ? 'Sign in to message agents on WhatsApp, save homes, and manage payments'
                : 'Create an account to message agents on WhatsApp and save homes'}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mx-8 mt-6 mb-0 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2 text-red-600 text-sm animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Body */}
          <div className={`px-8 pb-8 ${error ? 'pt-4' : 'pt-8'}`}>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {((!isLogin && !isAdminMode) || isFirstRunAdminSetup) && (
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">
                    {isFirstRunAdminSetup ? 'Administrator Name' : 'Full Name'}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none"
                      placeholder={isFirstRunAdminSetup ? 'Isak Hamilton' : 'John Doe'}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none"
                    placeholder={isAdminMode ? 'admin@luminaestates.com' : 'you@example.com'}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-10 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none"
                    placeholder={(!isLogin || isFirstRunAdminSetup) ? 'Min 8 chars' : '••••••••'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {(!isLogin || isFirstRunAdminSetup) && (
                  <p className="text-xs text-slate-400 pl-1">Must be at least 8 characters long</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full text-white font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2 mt-6 shadow-lg disabled:opacity-70 disabled:cursor-not-allowed ${isAdminMode ? 'bg-slate-900 hover:bg-slate-800 shadow-slate-900/25' : 'bg-primary-600 hover:bg-primary-700 shadow-primary-600/25'}`}
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    {isFirstRunAdminSetup
                      ? 'Create Admin Account'
                      : isAdminMode
                      ? 'Access Dashboard'
                      : isLogin
                      ? 'Sign In'
                      : 'Create Account'}{' '}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              {!isAdminMode && (
                <div className="mt-6 text-center">
                  <p className="text-sm text-slate-500">
                    {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
                    <button
                      type="button"
                      onClick={() => { setIsLogin(!isLogin); setError(null); }}
                      className="text-primary-600 font-bold hover:underline"
                    >
                      {isLogin ? 'Sign up' : 'Log in'}
                    </button>
                  </p>
                </div>
              )}

              {/* Admin Toggle */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex justify-center">
                <button
                  type="button"
                  onClick={toggleAdminMode}
                  className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1.5 transition-colors"
                >
                  {isAdminMode ? (
                    <>Back to User Login</>
                  ) : (
                    <><ShieldCheck className="h-3 w-3" /> {isAdminConfigured ? 'Admin Login' : 'Admin Setup'}</>
                  )}
                </button>
              </div>

            </form>

          </div>
        </div>
      </div>
    </div>
  );
};