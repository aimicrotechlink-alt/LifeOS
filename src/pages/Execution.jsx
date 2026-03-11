import React, { useState, useEffect } from 'react';
import { Rocket, Sparkles, CheckCircle2, Cog, AlertTriangle, Loader2 } from 'lucide-react';
import { generateExecutionPlan, getApiKey } from '../services/ai';
import { useNavigate } from 'react-router-dom';

const Execution = () => {
  const navigate = useNavigate();
  const [idea, setIdea] = useState('');
  const [stage, setStage] = useState('input'); // input -> generating -> complete -> error
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [hasApiKey, setHasApiKey] = useState(!!getApiKey());

  useEffect(() => {
    const checkKey = () => setHasApiKey(!!getApiKey());
    checkKey();
    window.addEventListener('focus', checkKey);
    window.addEventListener('storage', checkKey);
    return () => {
      window.removeEventListener('focus', checkKey);
      window.removeEventListener('storage', checkKey);
    };
  }, []);

  const handleExecute = async (e) => {
    e.preventDefault();
    if (!idea.trim()) return;

    if (!hasApiKey) {
      setError('NO_API_KEY');
      setStage('error');
      return;
    }
    
    setStage('generating');
    setResult('');
    setError('');

    try {
      const plan = await generateExecutionPlan(idea);
      setResult(plan);
      setStage('complete');
    } catch (err) {
      setError(err.message);
      setStage('error');
    }
  };

  // Simple markdown-ish renderer for the AI output
  const renderResult = (text) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      if (line.startsWith('## ')) {
        return <h3 key={idx} className="text-xl font-semibold text-white mt-6 mb-3 flex items-center gap-2">{line.replace('## ', '')}</h3>;
      }
      if (line.startsWith('- ')) {
        return <li key={idx} className="flex gap-3 text-sm text-gray-300 mb-2"><span className="text-blue-400 mt-0.5">•</span><span>{line.replace('- ', '')}</span></li>;
      }
      if (/^\d+\.\s/.test(line)) {
        return <li key={idx} className="flex gap-3 text-sm text-gray-300 mb-2"><span className="text-purple-400 font-bold min-w-[1.5rem]">{line.match(/^\d+/)[0]}.</span><span>{line.replace(/^\d+\.\s/, '')}</span></li>;
      }
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={idx} className="text-white font-semibold mt-2">{line.replace(/\*\*/g, '')}</p>;
      }
      if (line.trim() === '') {
        return <div key={idx} className="h-2" />;
      }
      return <p key={idx} className="text-sm text-gray-300 mb-1">{line}</p>;
    });
  };

  return (
    <div className="animate-fade-in max-w-4xl mx-auto h-full flex flex-col justify-center pb-20">
      
      {stage === 'input' && (
        <div className="text-center space-y-8 animate-fade-in">
          <div className="w-20 h-20 bg-[var(--gradient-glow)] rounded-3xl mx-auto flex items-center justify-center border border-[var(--accent-primary)] shadow-[0_0_40px_rgba(139,92,246,0.2)]">
            <Rocket className="w-10 h-10 text-white" />
          </div>
          
          <div>
            <h1 className="text-5xl font-bold mb-4 tracking-tight">Idea to Execution</h1>
            <p className="text-xl text-[var(--text-muted)] max-w-2xl mx-auto">
              Give your idea to LifeOS. Our AI agents will build a complete execution plan with pricing, marketing, and operational checklists.
            </p>
          </div>

          {!hasApiKey && (
            <div 
              onClick={() => navigate('/settings')} 
              className="max-w-md mx-auto p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center gap-2 text-amber-400 text-sm cursor-pointer hover:bg-amber-500/20 transition-colors"
            >
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>Add a Gemini API key in Settings to enable real AI generation.</span>
            </div>
          )}

          <form onSubmit={handleExecute} className="max-w-2xl mx-auto relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center bg-[var(--bg-dark)] rounded-xl border border-[var(--border-color)] overflow-hidden">
              <input
                type="text"
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="e.g., Start a local junk removal business..."
                className="w-full bg-transparent px-6 py-5 text-lg text-white placeholder-[var(--text-muted)] focus:outline-none"
              />
              <button 
                type="submit"
                disabled={!idea.trim()}
                className="mx-2 px-6 py-3 bg-[var(--accent-primary)] hover:bg-purple-500 rounded-lg text-white font-medium flex items-center gap-2 transition-all disabled:opacity-50"
              >
                Execute <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </form>

          <div className="pt-8">
            <p className="text-sm text-[var(--text-muted)] mb-4">Or try one of these:</p>
            <div className="flex justify-center gap-3 flex-wrap">
              {['Launch a YouTube channel about cooking', 'Start a freelance writing agency', 'Plan a 3-month fitness transformation'].map((suggestion, idx) => (
                <button 
                  key={idx}
                  type="button"
                  onClick={() => setIdea(suggestion)}
                  className="px-4 py-2 rounded-full border border-[var(--border-color)] text-sm text-[var(--text-muted)] hover:text-white hover:bg-[rgba(255,255,255,0.05)] transition-all"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {stage === 'generating' && (
        <div className="glass-panel p-10 max-w-2xl mx-auto w-full space-y-8 animate-fade-in">
          <div className="text-center flex flex-col items-center">
            <Loader2 className="w-12 h-12 text-[var(--accent-primary)] animate-spin mb-4" />
            <h2 className="text-2xl font-bold">Orchestrating Agents</h2>
            <p className="text-[var(--text-muted)] mt-2">Building a complete execution plan for: "{idea}"</p>
            <p className="text-xs text-[var(--text-muted)] mt-4">This may take 10–20 seconds depending on complexity...</p>
          </div>
        </div>
      )}

      {stage === 'error' && (
        <div className="glass-panel p-10 max-w-2xl mx-auto w-full space-y-6 animate-fade-in text-center">
          <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
          <h2 className="text-2xl font-bold">Something went wrong</h2>
          <p className="text-[var(--text-muted)]">
            {error === 'NO_API_KEY' 
              ? 'You need to add a Gemini API key in Settings before using this feature.'
              : error === 'INVALID_API_KEY'
              ? 'Your API key appears to be invalid. Please check it in Settings.'
              : error
            }
          </p>
          <div className="flex justify-center gap-3">
            {(error === 'NO_API_KEY' || error === 'INVALID_API_KEY') && (
              <button onClick={() => navigate('/settings')} className="btn-primary">Go to Settings</button>
            )}
            <button onClick={() => setStage('input')} className="btn-secondary">Try Again</button>
          </div>
        </div>
      )}

      {stage === 'complete' && (
        <div className="space-y-6 animate-fade-in overflow-y-auto max-h-[calc(100vh-180px)] pr-2">
          <header className="flex items-center justify-between mb-4 sticky top-0 bg-[var(--bg-dark)] py-4 z-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-2">
                <CheckCircle2 className="w-4 h-4" /> AI Generation Complete
              </div>
              <h1 className="text-2xl font-bold">"{idea}"</h1>
            </div>
            <button className="btn-secondary" onClick={() => { setStage('input'); setResult(''); }}>
              New Idea
            </button>
          </header>

          <div className="glass-panel p-8">
            <div className="prose-invert max-w-none">
              {renderResult(result)}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Execution;
