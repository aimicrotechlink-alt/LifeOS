import React, { useState } from 'react';
import { Shield, UserPlus, LogIn, Eye, EyeOff, Trash2, Users } from 'lucide-react';
import { getProfiles, createProfile, login, deleteProfile } from '../services/auth';
import { signInWithGoogle } from '../services/firebase';

const Login = ({ onLogin, onGoogleLogin }) => {
  const [mode, setMode] = useState('select'); // select | login | register
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const [profiles, setProfiles] = useState(getProfiles());
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deletePin, setDeletePin] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    try {
      const profile = login(selectedProfile.name, pin);
      onLogin(profile);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (pin.length < 4) {
      setError('PIN must be at least 4 digits.');
      return;
    }
    try {
      const profile = createProfile(name.trim(), pin);
      login(profile.name, pin);
      onLogin(profile);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError('');
    try {
      const user = await signInWithGoogle();
      onGoogleLogin(user);
    } catch (err) {
      if (err.code === 'auth/popup-closed-by-user') {
        // User closed the popup, not an error
      } else {
        setError(err.message || 'Google sign-in failed');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleDelete = (profileId) => {
    try {
      deleteProfile(profileId, deletePin);
      setProfiles(getProfiles());
      setDeleteConfirm(null);
      setDeletePin('');
    } catch (err) {
      setError(err.message);
    }
  };

  const resetToSelect = () => {
    setMode('select');
    setName('');
    setPin('');
    setError('');
    setSelectedProfile(null);
    setDeleteConfirm(null);
    setDeletePin('');
    setProfiles(getProfiles());
  };

  return (
    <div className="min-h-screen bg-[var(--bg-dark)] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <Shield className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
              LifeOS
            </h1>
          </div>
          <p className="text-[var(--text-muted)]">Your Personal Operating System for Life</p>
        </div>

        <div className="glass-panel p-8">
          
          {/* Profile Selection */}
          {mode === 'select' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white text-center flex items-center justify-center gap-2">
                <Users className="w-5 h-5 text-purple-400" />
                Who's using LifeOS?
              </h2>

              {/* Google Sign-In Button */}
              <button
                onClick={handleGoogleSignIn}
                disabled={googleLoading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border border-[var(--border-color)] bg-white text-gray-800 font-medium hover:bg-gray-100 transition-all disabled:opacity-50"
              >
                {googleLoading ? (
                  <span className="text-sm">Signing in...</span>
                ) : (
                  <>
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    <span className="text-sm">Sign in with Google</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-[var(--border-color)]"></div>
                <span className="text-xs text-[var(--text-muted)]">or use a PIN profile</span>
                <div className="flex-1 h-px bg-[var(--border-color)]"></div>
              </div>
              
              {profiles.length > 0 ? (
                <div className="space-y-3">
                  {profiles.map((profile) => (
                    <div key={profile.id} className="group relative">
                      <button
                        onClick={() => {
                          setSelectedProfile(profile);
                          setMode('login');
                          setError('');
                          setPin('');
                        }}
                        className="w-full text-left p-4 rounded-xl border border-[var(--border-color)] bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.06)] hover:border-purple-500/30 transition-all flex items-center gap-4"
                      >
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                          {profile.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{profile.name}</p>
                          <p className="text-xs text-[var(--text-muted)]">PIN protected</p>
                        </div>
                      </button>
                      
                      {/* Delete button */}
                      {deleteConfirm === profile.id ? (
                        <div className="mt-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-2">
                          <input
                            type="password"
                            value={deletePin}
                            onChange={(e) => { setDeletePin(e.target.value); setError(''); }}
                            placeholder="Enter PIN to delete"
                            className="input-field flex-1 text-sm py-2"
                          />
                          <button onClick={() => handleDelete(profile.id)} className="px-3 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors">Delete</button>
                          <button onClick={() => { setDeleteConfirm(null); setDeletePin(''); setError(''); }} className="px-3 py-2 text-gray-400 text-sm">Cancel</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setDeleteConfirm(profile.id); setError(''); }}
                          className="absolute top-4 right-4 text-transparent group-hover:text-gray-500 hover:!text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : null}

              {error && <p className="text-red-400 text-sm text-center">{error}</p>}

              <button
                onClick={() => { setMode('register'); setError(''); setName(''); setPin(''); }}
                className="btn-secondary w-full flex items-center justify-center gap-2"
              >
                <UserPlus className="w-5 h-5" />
                Create PIN Profile
              </button>
            </div>
          )}

          {/* Login (PIN entry) */}
          {mode === 'login' && selectedProfile && (
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-2xl mx-auto mb-3">
                  {selectedProfile.name.charAt(0).toUpperCase()}
                </div>
                <h2 className="text-xl font-semibold text-white">{selectedProfile.name}</h2>
                <p className="text-sm text-[var(--text-muted)] mt-1">Enter your PIN to continue</p>
              </div>

              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  value={pin}
                  onChange={(e) => { setPin(e.target.value); setError(''); }}
                  placeholder="Enter PIN"
                  className="input-field w-full text-center text-2xl tracking-[0.5em] pr-12"
                  autoFocus
                  maxLength={8}
                />
                <button type="button" onClick={() => setShowPin(!showPin)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                  {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {error && <p className="text-red-400 text-sm text-center">{error}</p>}

              <button type="submit" disabled={!pin} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
                <LogIn className="w-5 h-5" />
                Unlock
              </button>

              <button type="button" onClick={resetToSelect} className="w-full text-center text-sm text-[var(--text-muted)] hover:text-white transition-colors">
                ← Switch Profile
              </button>
            </form>
          )}

          {/* Register */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-6">
              <h2 className="text-xl font-semibold text-white text-center flex items-center justify-center gap-2">
                <UserPlus className="w-5 h-5 text-purple-400" />
                Create Profile
              </h2>

              <div>
                <label className="text-sm text-[var(--text-muted)] mb-2 block">Your Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setError(''); }}
                  placeholder="e.g. Alex"
                  className="input-field w-full"
                  autoFocus
                  maxLength={30}
                />
              </div>

              <div>
                <label className="text-sm text-[var(--text-muted)] mb-2 block">Create a PIN (4+ digits)</label>
                <div className="relative">
                  <input
                    type={showPin ? 'text' : 'password'}
                    value={pin}
                    onChange={(e) => { setPin(e.target.value); setError(''); }}
                    placeholder="••••"
                    className="input-field w-full text-center text-2xl tracking-[0.5em] pr-12"
                    maxLength={8}
                  />
                  <button type="button" onClick={() => setShowPin(!showPin)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                    {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-2">This PIN protects your LifeOS data. Don't forget it!</p>
              </div>

              {error && <p className="text-red-400 text-sm text-center">{error}</p>}

              <button type="submit" disabled={!name.trim() || pin.length < 4} className="btn-primary w-full disabled:opacity-50">
                Create & Enter LifeOS
              </button>

              <button type="button" onClick={resetToSelect} className="w-full text-center text-sm text-[var(--text-muted)] hover:text-white transition-colors">
                ← Back
              </button>
            </form>
          )}

        </div>

        <p className="text-center text-xs text-[var(--text-muted)] mt-6">
          Your data stays in this browser. Sign in with Google or create a PIN profile.
        </p>
      </div>
    </div>
  );
};

export default Login;
