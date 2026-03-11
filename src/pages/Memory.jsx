import React from 'react';
import { Database, Search, Folder, Clock, Hash, MapPin, Building, Heart, Shield } from 'lucide-react';

const Memory = () => {
  return (
    <div className="animate-fade-in max-w-6xl mx-auto h-full flex flex-col pb-8">
      
      <header className="mb-8">
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <Database className="w-8 h-8 text-[var(--accent-secondary)]" />
          Life Memory
        </h1>
        <p className="text-lg text-[var(--text-muted)] mt-2">
          The centralized repository of your life, businesses, and preferences. LifeOS uses this to understand you better.
        </p>
      </header>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
        <input 
          type="text" 
          placeholder="Search memory (e.g., 'What is my preferred diet?', 'Show junk removal financials')"
          className="w-full bg-[rgba(255,255,255,0.02)] border border-[var(--border-color)] rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-[var(--accent-secondary)] transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 flex-1">
        
        {/* Memory Categories */}
        <div className="col-span-1 space-y-2">
          <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-4 px-2">Knowledge Graph</div>
          
          {[
            { name: 'Personal Preferences', icon: Heart, count: 24, active: true },
            { name: 'Business Ventures', icon: Building, count: 3, active: false },
            { name: 'Health & Vitals', icon: Shield, count: 12, active: false },
            { name: 'Locations & Logistics', icon: MapPin, count: 8, active: false },
            { name: 'Raw Brain Dumps', icon: Clock, count: 156, active: false },
          ].map((cat, idx) => (
            <button key={idx} className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
              cat.active 
                ? 'bg-[rgba(59,130,246,0.1)] text-blue-400 border border-blue-500/30' 
                : 'text-[var(--text-muted)] hover:bg-[rgba(255,255,255,0.05)] hover:text-white border border-transparent'
            }`}>
              <div className="flex items-center gap-3">
                <cat.icon className="w-4 h-4" />
                <span className="text-sm font-medium">{cat.name}</span>
              </div>
              <span className="text-xs bg-[rgba(255,255,255,0.05)] px-2 py-0.5 rounded-full">{cat.count}</span>
            </button>
          ))}
        </div>

        {/* Memory Content */}
        <div className="col-span-3 glass-panel p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
            <h2 className="text-xl font-semibold text-white">Personal Preferences</h2>
            <button className="btn-secondary text-sm py-1.5">+ Add Detail</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="p-4 bg-[rgba(255,255,255,0.02)] border border-[var(--border-color)] rounded-xl hover:border-[rgba(255,255,255,0.1)] transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <Hash className="w-4 h-4 text-purple-400" />
                <h3 className="font-medium text-white text-sm">Communication Style</h3>
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                Prefers direct, bulleted summaries. Dislikes long paragraphs. Wants financial updates every Friday morning.
              </p>
              <div className="mt-3 text-xs text-[var(--text-muted)] flex items-center gap-1">
                <Clock className="w-3 h-3" /> Updated 2 weeks ago
              </div>
            </div>

            <div className="p-4 bg-[rgba(255,255,255,0.02)] border border-[var(--border-color)] rounded-xl hover:border-[rgba(255,255,255,0.1)] transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <Hash className="w-4 h-4 text-emerald-400" />
                <h3 className="font-medium text-white text-sm">Dietary Restrictions</h3>
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                Currently tracking macros. High protein, moderate fat, low carb. Avoiding dairy due to recent inflammation markers.
              </p>
              <div className="mt-3 text-xs text-[var(--text-muted)] flex items-center gap-1">
                <Clock className="w-3 h-3" /> Updated 1 month ago
              </div>
            </div>

            <div className="p-4 bg-[rgba(255,255,255,0.02)] border border-[var(--border-color)] rounded-xl hover:border-[rgba(255,255,255,0.1)] transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <Hash className="w-4 h-4 text-blue-400" />
                <h3 className="font-medium text-white text-sm">Core Values</h3>
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                Autonomy, High Leverage, Systematization. Goal is to have a 1-person company that operates like a 50-person agency.
              </p>
              <div className="mt-3 text-xs text-[var(--text-muted)] flex items-center gap-1">
                <Clock className="w-3 h-3" /> Updated 3 months ago
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default Memory;
