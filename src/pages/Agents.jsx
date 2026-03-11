import React, { useState, useRef, useEffect } from 'react';
import { 
  Brain, FileSearch, DollarSign, Megaphone, Stethoscope, Briefcase, 
  Send, Bot, User, Clock, AlertTriangle, Loader2, Paperclip, X, FileText, Image, Trash2
} from 'lucide-react';
import { sendMessage, getApiKey } from '../services/ai';
import { useNavigate } from 'react-router-dom';
import { getProfileData, setProfileData } from '../services/auth';

const agentsData = [
  { id: 'research', name: 'Research Agent', icon: FileSearch, color: 'text-blue-400', desc: 'Deep dives, web scraping, and summaries.' },
  { id: 'finance', name: 'Finance Agent', icon: DollarSign, color: 'text-emerald-400', desc: 'Bookkeeping, forecasting, invoices.' },
  { id: 'marketing', name: 'Marketing Agent', icon: Megaphone, color: 'text-purple-400', desc: 'Ad copy, SEO, content calendar.' },
  { id: 'health', name: 'Health Agent', icon: Stethoscope, color: 'text-rose-400', desc: 'Diet trends, lab tracking, routines.' },
  { id: 'business', name: 'Business Builder', icon: Briefcase, color: 'text-amber-400', desc: 'Operations, checklists, strategy.' }
];

const Agents = () => {
  const navigate = useNavigate();
  const [activeAgent, setActiveAgent] = useState(agentsData[2]);
  const [chatHistories, setChatHistories] = useState(() => getProfileData('chat_histories', {}));
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);
  const [fileContent, setFileContent] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(!!getApiKey());
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const messages = chatHistories[activeAgent.id] || [];

  // Persist chat histories to profile storage
  useEffect(() => {
    setProfileData('chat_histories', chatHistories);
  }, [chatHistories]);

  // Re-check API key on mount and window focus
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

  const clearChat = () => {
    setChatHistories(prev => {
      const updated = { ...prev };
      delete updated[activeAgent.id];
      return updated;
    });
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = () => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // File handling — read ALL files as base64 for Gemini multimodal
  const readFileAsBase64 = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        // dataURL format: "data:mimeType;base64,XXXXXX"
        const dataUrl = e.target.result;
        const base64 = dataUrl.split(',')[1];
        resolve(base64);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileSelect = async (file) => {
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      alert('File too large. Max 20MB.');
      return;
    }
    setAttachedFile(file);
    const base64 = await readFileAsBase64(file);
    setFileContent(base64);
  };

  const handleFileDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) await handleFileSelect(file);
  };

  const handleFileInputChange = async (e) => {
    const file = e.target.files[0];
    if (file) await handleFileSelect(file);
    e.target.value = '';
  };

  const removeFile = () => {
    setAttachedFile(null);
    setFileContent('');
  };

  const getFileIcon = (fileName) => {
    const ext = fileName?.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return Image;
    return FileText;
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if ((!input.trim() && !attachedFile) || isLoading) return;

    const userText = input.trim();
    const file = attachedFile;
    const base64Data = fileContent;
    
    setInput('');
    setAttachedFile(null);
    setFileContent('');

    // Build display message
    let displayText = userText;
    if (file) {
      displayText = userText 
        ? `📎 ${file.name}\n\n${userText}` 
        : `📎 Uploaded: ${file.name}`;
    }

    const newUserMessage = { sender: 'user', text: displayText, time: formatTime() };
    
    setChatHistories(prev => ({
      ...prev,
      [activeAgent.id]: [...(prev[activeAgent.id] || []), newUserMessage]
    }));

    setIsLoading(true);

    try {
      // Build prompt and file data for Gemini
      let aiPrompt = userText || 'Please analyze this uploaded file in detail. Extract all key data, numbers, and insights.';
      
      // Prepare file data for multimodal Gemini call
      let fileData = null;
      if (file && base64Data) {
        const mimeType = file.type || 'application/octet-stream';
        fileData = { base64: base64Data, mimeType };
        
        if (!userText) {
          aiPrompt = `I've uploaded a file called "${file.name}". Please analyze it thoroughly. Extract all specific data, numbers, values, and give me actionable insights. Be specific — cite exact numbers from the document.`;
        } else {
          aiPrompt = `I've uploaded a file called "${file.name}". ${userText}`;
        }
      }

      const currentHistory = chatHistories[activeAgent.id] || [];
      const response = await sendMessage(activeAgent.id, currentHistory, aiPrompt, fileData);
      
      setChatHistories(prev => ({
        ...prev,
        [activeAgent.id]: [...(prev[activeAgent.id] || []), { sender: 'agent', text: response, time: formatTime() }]
      }));
    } catch (err) {
      const errorText = err.message === 'NO_API_KEY' 
        ? '⚠️ No API key configured. Go to Settings to add your Gemini API key.'
        : err.message === 'INVALID_API_KEY'
        ? '⚠️ Invalid API key. Please check your key in Settings.'
        : `⚠️ Error: ${err.message}`;
      
      setChatHistories(prev => ({
        ...prev,
        [activeAgent.id]: [...(prev[activeAgent.id] || []), { sender: 'agent', text: errorText, time: formatTime() }]
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="animate-fade-in max-w-7xl mx-auto h-[var(--main-height,calc(100vh-64px))] flex gap-6 pb-8"
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleFileDrop}
    >
      
      {/* Drag overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-50 bg-[rgba(0,0,0,0.7)] flex items-center justify-center pointer-events-none">
          <div className="glass-panel p-12 text-center border-2 border-dashed border-[var(--accent-primary)]">
            <Paperclip className="w-16 h-16 text-[var(--accent-primary)] mx-auto mb-4" />
            <p className="text-xl font-semibold text-white">Drop file to upload</p>
            <p className="text-sm text-[var(--text-muted)] mt-2">Supports text, CSV, JSON, and more (max 5MB)</p>
          </div>
        </div>
      )}

      {/* Agents List Sidebar */}
      <div className="w-80 flex flex-col gap-4">
        <h1 className="text-3xl font-bold mb-2">Agents Hub</h1>

        {!hasApiKey && (
          <div 
            onClick={() => navigate('/settings')} 
            className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center gap-2 text-amber-400 text-xs cursor-pointer hover:bg-amber-500/20 transition-colors"
          >
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>No API key. Click here to add one in Settings.</span>
          </div>
        )}

        <div className="glass-panel flex-1 overflow-y-auto p-4 space-y-3">
          {agentsData.map((agent) => {
            const Icon = agent.icon;
            const isActive = activeAgent.id === agent.id;
            return (
              <button
                key={agent.id}
                onClick={() => setActiveAgent(agent)}
                className={`w-full text-left p-4 rounded-xl transition-all border ${
                  isActive 
                    ? 'bg-[var(--gradient-glow)] border-[var(--accent-primary)] border-opacity-30' 
                    : 'bg-[rgba(255,255,255,0.02)] border-[var(--border-color)] hover:bg-[rgba(255,255,255,0.05)]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-[rgba(255,255,255,0.05)] ${agent.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{agent.name}</h3>
                    <p className="text-xs text-[var(--text-muted)] mt-1">{agent.desc}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 glass-panel flex flex-col overflow-hidden">
        {/* Chat Header */}
        <div className="p-6 border-b border-[var(--border-color)] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl bg-[rgba(255,255,255,0.05)] ${activeAgent.color}`}>
              <activeAgent.icon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{activeAgent.name}</h2>
              <div className="flex items-center gap-2 text-xs mt-1">
                {hasApiKey ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 pulse-active"></span>
                    <span className="text-emerald-400">Online — Powered by Gemini</span>
                  </>
                ) : (
                  <>
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <span className="text-amber-400">No API key configured</span>
                  </>
                )}
              </div>
            </div>
          </div>
          {messages.length > 0 && (
            <button 
              onClick={clearChat}
              className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-muted)] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
              title="Clear this chat"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Chat</span>
            </button>
          )}
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 && (
            <div className="text-center text-[var(--text-muted)] pt-20 space-y-4">
              <activeAgent.icon className={`w-16 h-16 mx-auto opacity-20 ${activeAgent.color}`} />
              <p className="text-lg">Start a conversation with {activeAgent.name}</p>
              <p className="text-sm">Powered by real AI. You can also drag & drop files to analyze.</p>
            </div>
          )}
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 max-w-[80%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
              <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border border-[var(--border-color)] ${
                msg.sender === 'user' ? 'bg-[var(--accent-primary)]' : 'bg-[rgba(255,255,255,0.05)]'
              }`}>
                {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              
              <div className={`space-y-1 ${msg.sender === 'user' ? 'text-right' : ''}`}>
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] px-1 justify-end">
                  {msg.sender === 'user' ? 'You' : activeAgent.name} • {msg.time}
                </div>
                <div className={`p-4 rounded-2xl whitespace-pre-wrap ${
                  msg.sender === 'user' 
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-tr-sm' 
                    : 'bg-[rgba(255,255,255,0.05)] text-gray-200 border border-[var(--border-color)] rounded-tl-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-4 max-w-[80%]">
              <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border border-[var(--border-color)] bg-[rgba(255,255,255,0.05)]">
                <Bot className="w-5 h-5" />
              </div>
              <div className="p-4 rounded-2xl bg-[rgba(255,255,255,0.05)] border border-[var(--border-color)] rounded-tl-sm flex items-center gap-2 text-[var(--text-muted)]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">{activeAgent.name} is thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* File Preview Bar */}
        {attachedFile && (
          <div className="px-6 pt-3">
            <div className="inline-flex items-center gap-2 px-3 py-2 bg-[rgba(255,255,255,0.05)] border border-[var(--border-color)] rounded-lg text-sm">
              {React.createElement(getFileIcon(attachedFile.name), { className: 'w-4 h-4 text-blue-400' })}
              <span className="text-gray-300 max-w-[200px] truncate">{attachedFile.name}</span>
              <span className="text-xs text-[var(--text-muted)]">({(attachedFile.size / 1024).toFixed(1)} KB)</span>
              <button onClick={removeFile} className="text-gray-500 hover:text-red-400 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Chat Input */}
        <div className="p-6 border-t border-[var(--border-color)] bg-[rgba(0,0,0,0.2)]">
          <form onSubmit={handleSend} className="relative flex items-center gap-2">
            <input type="file" ref={fileInputRef} onChange={handleFileInputChange} style={{ display: 'none' }} />
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-[var(--text-muted)] hover:text-white hover:bg-[rgba(255,255,255,0.05)] rounded-lg transition-colors flex-shrink-0"
              title="Attach file"
            >
              <Paperclip className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Message ${activeAgent.name}...`}
              disabled={isLoading}
              className="flex-1 bg-[rgba(255,255,255,0.03)] border border-[var(--border-color)] rounded-xl py-4 pl-4 pr-14 text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors disabled:opacity-50"
            />
            <button 
              type="submit"
              disabled={(!input.trim() && !attachedFile) || isLoading}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[var(--accent-primary)] hover:bg-purple-500 disabled:opacity-50 disabled:hover:bg-[var(--accent-primary)] rounded-lg transition-colors text-white"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <p className="text-xs text-center text-[var(--text-muted)] mt-3">
            {hasApiKey ? 'Powered by Gemini AI • Drag & drop files to analyze' : 'Add your API key in Settings to enable real AI responses'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Agents;
