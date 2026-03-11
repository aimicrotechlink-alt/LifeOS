import React, { useState, useEffect } from 'react';
import { Target, Activity, CheckCircle2, ListTodo, Plus, Brain, Sparkles, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getProfileData, setProfileData } from '../services/auth';

const DEFAULT_ITEMS = [
  { id: 1, text: 'Set up your API key in Settings', due: 'Now', done: false },
  { id: 2, text: 'Chat with an agent in Agents Hub', due: 'Today', done: false },
  { id: 3, text: 'Generate a business plan in Idea to Execution', due: 'Today', done: false }
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState(() => getProfileData('action_items', DEFAULT_ITEMS));
  const [captures, setCaptures] = useState(() => getProfileData('quick_captures', []));
  const [captureText, setCaptureText] = useState('');
  const [newItemText, setNewItemText] = useState('');
  const [showAddItem, setShowAddItem] = useState(false);

  useEffect(() => {
    setProfileData('action_items', items);
  }, [items]);

  useEffect(() => {
    setProfileData('quick_captures', captures);
  }, [captures]);

  const toggleItem = (id) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, done: !item.done } : item));
  };

  const deleteItem = (id) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const addItem = () => {
    if (!newItemText.trim()) return;
    setItems(prev => [...prev, { id: Date.now(), text: newItemText.trim(), due: 'No due date', done: false }]);
    setNewItemText('');
    setShowAddItem(false);
  };

  const saveCapture = () => {
    if (!captureText.trim()) return;
    const newCapture = { id: Date.now(), text: captureText.trim(), time: new Date().toLocaleString() };
    setCaptures(prev => [newCapture, ...prev]);
    setCaptureText('');
  };

  const completedCount = items.filter(i => i.done).length;
  const activeCount = items.filter(i => !i.done).length;

  return (
    <div className="animate-fade-in max-w-6xl mx-auto space-y-8">
      
      {/* Header Section */}
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Good morning.
          </h1>
          <p className="text-lg text-[var(--text-muted)] mt-2">
            System is active. Memory is synced. Agents are standing by.
          </p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/execute')}>
          <Sparkles className="w-5 h-5 text-yellow-300" />
          <span>New Goal</span>
        </button>
      </header>

      {/* High-level metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 flex flex-col gap-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Target className="w-16 h-16" />
          </div>
          <p className="text-sm text-[var(--text-muted)] font-medium">Active Tasks</p>
          <div className="text-3xl font-bold text-white">{activeCount}</div>
        </div>
        
        <div className="glass-panel p-5 flex flex-col gap-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity text-emerald-400">
            <CheckCircle2 className="w-16 h-16" />
          </div>
          <p className="text-sm text-[var(--text-muted)] font-medium">Completed</p>
          <div className="text-3xl font-bold text-white">{completedCount}</div>
        </div>

        <div className="glass-panel p-5 flex flex-col gap-2 relative overflow-hidden group cursor-pointer" onClick={() => navigate('/agents')}>
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity text-purple-400">
            <Brain className="w-16 h-16" />
          </div>
          <p className="text-sm text-[var(--text-muted)] font-medium">Agents</p>
          <div className="text-3xl font-bold text-white">5</div>
        </div>

        <div className="glass-panel p-5 flex flex-col gap-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity text-blue-400">
            <Activity className="w-16 h-16" />
          </div>
          <p className="text-sm text-[var(--text-muted)] font-medium">Quick Captures</p>
          <div className="text-3xl font-bold text-emerald-400">{captures.length}</div>
        </div>
      </div>

      {/* Main Grid content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Col (Action Items) */}
        <div className="col-span-2 space-y-6">
          <div className="glass-panel p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <ListTodo className="w-5 h-5 text-blue-400" /> Action Items
              </h2>
              <button 
                onClick={() => setShowAddItem(!showAddItem)} 
                className="text-[var(--text-muted)] hover:text-white transition-colors"
              >
                {showAddItem ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              </button>
            </div>

            {showAddItem && (
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addItem()}
                  placeholder="Add a new task..."
                  className="input-field flex-1"
                  autoFocus
                />
                <button onClick={addItem} disabled={!newItemText.trim()} className="btn-primary text-sm disabled:opacity-50">Add</button>
              </div>
            )}

            <ul className="space-y-3">
              {items.length === 0 && (
                <li className="text-center text-[var(--text-muted)] py-8">
                  <p>No tasks yet. Click + to add one.</p>
                </li>
              )}
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 p-3 rounded-lg hover:bg-[rgba(255,255,255,0.02)] transition-colors border border-transparent hover:border-[var(--border-color)] group">
                  <button 
                    onClick={() => toggleItem(item.id)}
                    className={`w-5 h-5 rounded border flex-shrink-0 mt-0.5 transition-colors flex items-center justify-center ${
                      item.done 
                        ? 'border-emerald-400 bg-emerald-400/20 text-emerald-400' 
                        : 'border-[var(--text-muted)] hover:border-emerald-400 hover:bg-emerald-400/10'
                    }`}
                  >
                    {item.done && <CheckCircle2 className="w-3 h-3" />}
                  </button>
                  <div className="flex-1">
                    <p className={`text-sm ${item.done ? 'line-through text-[var(--text-muted)]' : 'text-gray-200'}`}>{item.text}</p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">{item.due}</p>
                  </div>
                  <button 
                    onClick={() => deleteItem(item.id)}
                    className="text-transparent group-hover:text-[var(--text-muted)] hover:!text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Col (Quick Capture & Recent Captures) */}
        <div className="col-span-1 space-y-6">
          <div className="glass-panel p-6">
            <h2 className="text-xl font-semibold mb-4">Quick Capture</h2>
            <textarea 
              className="input-field min-h-[120px] resize-none" 
              placeholder="Dump a thought, idea, or link here..."
              value={captureText}
              onChange={(e) => setCaptureText(e.target.value)}
            />
            <button 
              className="btn-primary w-full mt-3" 
              onClick={saveCapture}
              disabled={!captureText.trim()}
              style={{ opacity: captureText.trim() ? 1 : 0.5 }}
            >
              Save to Memory
            </button>
          </div>

          {captures.length > 0 && (
            <div className="glass-panel p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Brain className="w-5 h-5 text-indigo-400" /> Recent Captures
              </h2>
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {captures.slice(0, 5).map((c) => (
                  <div key={c.id} className="p-3 bg-[rgba(255,255,255,0.03)] rounded-lg border border-[var(--border-color)]">
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{c.text}</p>
                    <p className="text-xs text-[var(--text-muted)] mt-2">{c.time}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
