import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Brain, Rocket, Database, Settings, LogOut } from 'lucide-react';

const Layout = ({ session, onLogout }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-dark)]">
      
      {/* Sidebar */}
      <aside className="w-64 glass-sidebar flex flex-col justify-between">
        <div>
          <div className="p-6">
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400 flex items-center gap-2">
              <Brain className="w-8 h-8 text-purple-400" />
              LifeOS
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1 ml-1 pl-9">Command Center</p>
          </div>

          <nav className="mt-6 px-4 space-y-2">
            <NavLink to="/" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-[var(--gradient-glow)] text-[var(--text-main)] border border-[var(--accent-primary)] border-opacity-30' : 'text-[var(--text-muted)] hover:bg-[rgba(255,255,255,0.05)] hover:text-white'}`}>
              <LayoutDashboard className="w-5 h-5" />
              <span className="font-medium">Dashboard</span>
            </NavLink>
            
            <NavLink to="/agents" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-[var(--gradient-glow)] text-[var(--text-main)] border border-[var(--accent-primary)] border-opacity-30' : 'text-[var(--text-muted)] hover:bg-[rgba(255,255,255,0.05)] hover:text-white'}`}>
              <Brain className="w-5 h-5" />
              <span className="font-medium">Agents Hub</span>
            </NavLink>

            <NavLink to="/execute" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-[var(--gradient-glow)] text-[var(--text-main)] border border-[var(--accent-primary)] border-opacity-30' : 'text-[var(--text-muted)] hover:bg-[rgba(255,255,255,0.05)] hover:text-white'}`}>
              <Rocket className="w-5 h-5" />
              <span className="font-medium">Idea to Execution</span>
            </NavLink>

            <NavLink to="/memory" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-[var(--gradient-glow)] text-[var(--text-main)] border border-[var(--accent-primary)] border-opacity-30' : 'text-[var(--text-muted)] hover:bg-[rgba(255,255,255,0.05)] hover:text-white'}`}>
              <Database className="w-5 h-5" />
              <span className="font-medium">Life Memory</span>
            </NavLink>
          </nav>
        </div>

        <div className="p-4 space-y-2">
          <NavLink to="/settings" className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-[var(--gradient-glow)] text-[var(--text-main)] border border-[var(--accent-primary)] border-opacity-30' : 'text-[var(--text-muted)] hover:bg-[rgba(255,255,255,0.05)] hover:text-white'}`}>
            <Settings className="w-5 h-5" />
            <span className="font-medium">Settings</span>
          </NavLink>

          {/* User profile & logout */}
          <div className="flex items-center gap-3 px-4 py-3 border-t border-[var(--border-color)] mt-2 pt-4">
            {session?.photo ? (
              <img src={session.photo} alt="" className="w-8 h-8 rounded-full flex-shrink-0" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {session?.name?.charAt(0)?.toUpperCase() || '?'}
              </div>
            )}
            <span className="text-sm text-white font-medium flex-1 truncate">{session?.name || 'User'}</span>
            <button 
              onClick={onLogout}
              className="text-[var(--text-muted)] hover:text-red-400 transition-colors" 
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative p-8">
        <Outlet />
      </main>

    </div>
  );
};

export default Layout;
