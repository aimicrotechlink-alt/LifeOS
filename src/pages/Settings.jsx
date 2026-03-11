import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Key, CheckCircle2, XCircle, ExternalLink, Trash2, Loader2, LogOut, AlertTriangle } from 'lucide-react';
import { getApiKey, setApiKey, clearApiKey, testConnection } from '../services/ai';
import { resetCurrentProfile, getActiveSession } from '../services/auth';

const Settings = ({ onLogout }) => {
  const [key, setKey] = useState('');
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const session = getActiveSession();

  useEffect(() => {
    const existing = getApiKey();
    if (existing) {
      setKey(existing);
      setSaved(true);
    }
  }, []);

  const handleSave = () => {
    if (!key.trim()) return;
    setApiKey(key.trim());
    setSaved(true);
    setTestResult(null);
  };

  const handleClear = () => {
    clearApiKey();
    setKey('');
    setSaved(false);
    setTestResult(null);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      await testConnection();
      setTestResult('success');
    } catch {
      setTestResult('error');
    } finally {
      setTesting(false);
    }
  };

  const handleReset = () => {
    resetCurrentProfile();
    setShowResetConfirm(false);
    setKey('');
    setSaved(false);
    setTestResult(null);
    window.location.reload();
  };

  return (
    <div className="animate-fade-in max-w-2xl mx-auto space-y-8 pt-8">
      <header>
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-[var(--text-muted)]" />
          Settings
        </h1>
        <p className="text-lg text-[var(--text-muted)] mt-2">
          Logged in as <span className="text-white font-semibold">{session?.name || 'User'}</span>
        </p>
      </header>

      {/* API Key Section */}
      <div className="glass-panel p-8 space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <Key className="w-6 h-6 text-[var(--accent-primary)]" />
          <h2 className="text-xl font-semibold">Google Gemini API Key</h2>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          LifeOS uses Google Gemini to power all agents. Your key is stored locally in your browser and never sent to any server other than Google's API.
        </p>

        <div className="space-y-4">
          <div className="relative">
            <input
              type="password"
              value={key}
              onChange={(e) => { setKey(e.target.value); setSaved(false); setTestResult(null); }}
              placeholder="AIzaSy..."
              className="input-field pr-24"
            />
            {saved && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Saved
              </span>
            )}
          </div>

          <div className="flex gap-3">
            <button onClick={handleSave} disabled={!key.trim() || saved} className="btn-primary disabled:opacity-50">
              Save Key
            </button>
            <button onClick={handleTest} disabled={!saved || testing} className="btn-secondary disabled:opacity-50">
              {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Test Connection'}
            </button>
            {saved && (
              <button onClick={handleClear} className="btn-secondary text-red-400 hover:text-red-300">
                <Trash2 className="w-4 h-4" /> Remove
              </button>
            )}
          </div>

          {testResult === 'success' && (
            <div className="flex items-center gap-2 text-emerald-400 text-sm p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
              <CheckCircle2 className="w-5 h-5" />
              Connection successful! All agents are now powered by real AI.
            </div>
          )}
          {testResult === 'error' && (
            <div className="flex items-center gap-2 text-red-400 text-sm p-3 bg-red-500/10 rounded-lg border border-red-500/20">
              <XCircle className="w-5 h-5" />
              Connection failed. Please check your API key and try again.
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--border-color)]">
          <p className="text-sm text-[var(--text-muted)] mb-3">Don't have a key? Get one free:</p>
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary inline-flex items-center gap-2 text-sm"
          >
            <ExternalLink className="w-4 h-4" /> Get Free API Key from Google AI Studio
          </a>
        </div>
      </div>

      {/* Account Section */}
      <div className="glass-panel p-8 space-y-6">
        <h2 className="text-xl font-semibold">Account</h2>
        
        <div className="space-y-4">
          {/* Reset Profile */}
          {showResetConfirm ? (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl space-y-3">
              <div className="flex items-center gap-2 text-red-400">
                <AlertTriangle className="w-5 h-5" />
                <p className="text-sm font-semibold">Are you sure? This deletes ALL your data:</p>
              </div>
              <ul className="text-xs text-red-300 list-disc ml-8 space-y-1">
                <li>All chat histories</li>
                <li>Action items and quick captures</li>
                <li>API key</li>
              </ul>
              <div className="flex gap-3">
                <button onClick={handleReset} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors">
                  Yes, Reset Everything
                </button>
                <button onClick={() => setShowResetConfirm(false)} className="px-4 py-2 text-gray-400 text-sm hover:text-white transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="btn-secondary text-red-400 hover:text-red-300 flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Reset Profile Data
            </button>
          )}

          {/* Logout */}
          <button
            onClick={onLogout}
            className="btn-secondary flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
