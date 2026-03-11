import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Agents from './pages/Agents';
import Execution from './pages/Execution';
import Memory from './pages/Memory';
import Settings from './pages/Settings';
import Login from './pages/Login';
import { getActiveSession, logout } from './services/auth';
import { onAuthChange, firebaseSignOut } from './services/firebase';

function App() {
  const [session, setSession] = useState(getActiveSession());
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Listen for Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthChange((user) => {
      setFirebaseUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Check for local PIN session on mount
  useEffect(() => {
    if (!firebaseUser) {
      setSession(getActiveSession());
    }
    setLoading(false);
  }, [firebaseUser]);

  const handlePinLogin = (profile) => {
    setSession(getActiveSession());
  };

  const handleGoogleLogin = (user) => {
    setFirebaseUser(user);
  };

  const handleLogout = async () => {
    // Log out from both systems
    logout(); // PIN logout
    setSession(null);
    try {
      await firebaseSignOut(); // Firebase logout
    } catch {}
    setFirebaseUser(null);
  };

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-dark)] flex items-center justify-center">
        <p className="text-[var(--text-muted)]">Loading...</p>
      </div>
    );
  }

  // Determine if user is authenticated (either PIN or Google)
  const isAuthenticated = firebaseUser || session;
  const currentSession = firebaseUser 
    ? { id: `google_${firebaseUser.uid}`, name: firebaseUser.displayName || firebaseUser.email, photo: firebaseUser.photoURL }
    : session;

  if (!isAuthenticated) {
    return <Login onLogin={handlePinLogin} onGoogleLogin={handleGoogleLogin} />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout session={currentSession} onLogout={handleLogout} />}>
          <Route index element={<Dashboard />} />
          <Route path="agents" element={<Agents />} />
          <Route path="execute" element={<Execution />} />
          <Route path="memory" element={<Memory />} />
          <Route path="settings" element={<Settings onLogout={handleLogout} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
