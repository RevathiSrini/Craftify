import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Store, User, Mail, Lock, Phone, UserPlus, Sparkles, RefreshCw } from 'lucide-react';

interface AuthViewProps {
  onNavigate: (view: string) => void;
  initialTab?: 'login' | 'signup';
}

export default function AuthView({ onNavigate, initialTab = 'login' }: AuthViewProps) {
  const { login, signup, addToast } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>(initialTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [bio, setBio] = useState('');
  const [profilePic, setProfilePic] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (activeTab === 'login') {
        await login(email, password);
        onNavigate('landing');
      } else {
        if (!fullName.trim()) {
          addToast("Validation Error", "Full name is required.", "error");
          setLoading(false);
          return;
        }
        await signup(
          email,
          password,
          fullName,
          phone,
          role,
          bio,
          profilePic || (role === 'seller' 
            ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80' 
            : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
          )
        );
        onNavigate('landing');
      }
    } catch (error) {
      // Errors handled inside context toasts
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto px-4 py-12" id="auth-view">
      <div className="border border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-900 p-8 rounded-[40px] shadow-lg space-y-8 relative overflow-hidden">
        {/* Subtle accent blur background */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full filter blur-xl -mr-16 -mt-16 pointer-events-none" />

        {/* Branding Title */}
        <div className="text-center space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans flex items-center justify-center gap-1.5">
            <Sparkles className="w-5 h-5 text-amber-500" />
            {activeTab === 'login' ? 'Welcome Back' : 'Join the Guild'}
          </h2>
          <p className="text-xs text-neutral-400 dark:text-neutral-500 font-sans">
            {activeTab === 'login' 
              ? 'Enter your credentials to explore artisan workshops.' 
              : 'Register your coordinates to purchase or sell handcrafted wares.'}
          </p>
        </div>

        {/* Tabs picker */}
        <div className="flex bg-neutral-50 dark:bg-neutral-950 p-1.5 rounded-2xl border border-neutral-150 dark:border-neutral-850">
          <button
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'login'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-neutral-500 dark:text-neutral-450 hover:text-neutral-750'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setActiveTab('signup')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'signup'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-neutral-500 dark:text-neutral-450 hover:text-neutral-750'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Auth form */}
        <form onSubmit={handleSubmit} className="space-y-4" id="credentials-auth-form">
          {/* SIGNUP ADDITIONAL FIELDS */}
          {activeTab === 'signup' && (
            <>
              {/* Role Selection */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">My Marketplace Role</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('buyer')}
                    className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                      role === 'buyer'
                        ? 'border-amber-600 bg-amber-50/40 text-amber-600 dark:bg-amber-950/20'
                        : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    Buyer Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('seller')}
                    className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                      role === 'seller'
                        ? 'border-amber-600 bg-amber-50/40 text-amber-600 dark:bg-amber-950/20'
                        : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                    }`}
                  >
                    <Store className="w-4 h-4" />
                    Artisan Seller
                  </button>
                </div>
              </div>

              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Full Legal Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Elena Rostova"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 pl-9 pr-3 text-xs focus:outline-none focus:border-amber-500 text-neutral-800 dark:text-white"
                  />
                  <User className="w-4 h-4 text-neutral-400 absolute left-3 top-3.5" />
                </div>
              </div>

              {/* Contact Phone */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Contact Phone Number</label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    placeholder="+1 (555) 123-4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 pl-9 pr-3 text-xs focus:outline-none focus:border-amber-500 text-neutral-800 dark:text-white"
                  />
                  <Phone className="w-4 h-4 text-neutral-400 absolute left-3 top-3.5" />
                </div>
              </div>

              {/* Seller bio */}
              {role === 'seller' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Artisan Brand Bio</label>
                  <textarea
                    rows={2}
                    placeholder="We specialize in organic linen dyed with heritage indigo indigo looms..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 text-xs focus:outline-none focus:border-amber-500 text-neutral-800 dark:text-white"
                  />
                </div>
              )}
            </>
          )}

          {/* Email coordinates */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Email Coordinates</label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="artisan@craftify.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 pl-9 pr-3 text-xs focus:outline-none focus:border-amber-500 text-neutral-800 dark:text-white"
                id="auth-email-input"
              />
              <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-3.5" />
            </div>
          </div>

          {/* Secure password */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Secure Access Password</label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 pl-9 pr-3 text-xs focus:outline-none focus:border-amber-500 text-neutral-800 dark:text-white"
                id="auth-password-input"
              />
              <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-3.5" />
            </div>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 py-3.5 bg-amber-600 hover:bg-amber-700 disabled:bg-neutral-200 text-white font-bold text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
            id="auth-submit-btn"
          >
            {loading ? (
              <RefreshCw className="w-4.5 h-4.5 animate-spin" />
            ) : activeTab === 'login' ? (
              'Enter Secure Dashboard'
            ) : (
              'Register Guild Coordinates'
            )}
          </button>
        </form>

        {/* Footnote tips */}
        {activeTab === 'login' && (
          <p className="text-[10px] text-center text-neutral-400 dark:text-neutral-550 leading-relaxed font-sans">
            Need sandbox test credentials? <br />
            Sign in as <span className="font-bold text-amber-600 font-mono">buyer@craftify.com</span> or <span className="font-bold text-amber-600 font-mono">seller@craftify.com</span> with password <span className="font-bold text-amber-600 font-mono">password</span>!
          </p>
        )}
      </div>
    </div>
  );
}
