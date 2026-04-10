import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings as SettingsIcon, BookOpen, Sparkles, Feather, Download, Copy, Trash2, ChevronLeft, Volume2, VolumeX, Menu } from 'lucide-react';
import { Background } from './components/Background';
import { Button, Input, Select, Modal } from './components/UIComponents';
import { generateStoryContent } from './services/geminiService';
import { Settings, Story, StoryParams, DEFAULT_SETTINGS, ACCENT_COLORS } from './types';

export default function App() {
  // State
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [view, setView] = useState<'home' | 'writing' | 'reading' | 'library'>('home');
  const [inputPrompt, setInputPrompt] = useState('');
  const [storyParams, setStoryParams] = useState<Omit<StoryParams, 'prompt'>>({
    genre: 'Fantasy',
    tone: 'Dark',
    length: 'Medium'
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStory, setCurrentStory] = useState<Story | null>(null);
  const [library, setLibrary] = useState<Story[]>([]);
  
  // UI State
  const [showSettings, setShowSettings] = useState(false);
  const [displayedContent, setDisplayedContent] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  // Refs for typing interval
  const typingRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load from LocalStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('aetheria_settings');
    if (savedSettings) setSettings(JSON.parse(savedSettings));
    
    const savedLibrary = localStorage.getItem('aetheria_library');
    if (savedLibrary) setLibrary(JSON.parse(savedLibrary));
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('aetheria_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('aetheria_library', JSON.stringify(library));
  }, [library]);

  // Typing Effect Logic
  useEffect(() => {
    if (view === 'reading' && currentStory && !isTyping && displayedContent.length < currentStory.content.length && displayedContent === '') {
      startTyping(currentStory.content);
    }
  }, [view, currentStory]);

  const startTyping = (fullText: string) => {
    setIsTyping(true);
    setDisplayedContent('');
    let index = 0;
    
    if (typingRef.current) clearInterval(typingRef.current);

    typingRef.current = window.setInterval(() => {
      setDisplayedContent(prev => {
        const nextChar = fullText.charAt(index);
        index++;
        if (index >= fullText.length) {
          if (typingRef.current) clearInterval(typingRef.current);
          setIsTyping(false);
          return fullText;
        }
        return prev + nextChar;
      });
    }, settings.typingSpeed);
  };

  const skipTyping = () => {
    if (typingRef.current) clearInterval(typingRef.current);
    if (currentStory) setDisplayedContent(currentStory.content);
    setIsTyping(false);
  };

  // Handlers
  const handleGenerate = async () => {
    if (!inputPrompt.trim()) return;
    
    setIsGenerating(true);
    
    try {
      const generated = await generateStoryContent({
        prompt: inputPrompt,
        ...storyParams
      }, settings.model);

      const newStory: Story = {
        id: Date.now().toString(),
        title: generated.title,
        content: generated.content,
        createdAt: Date.now(),
        params: { prompt: inputPrompt, ...storyParams }
      };

      setCurrentStory(newStory);
      setLibrary(prev => [newStory, ...prev]);
      setDisplayedContent('');
      setView('reading');
    } catch (error) {
      alert("Failed to generate story. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = (format: 'txt' | 'md') => {
    if (!currentStory) return;
    const element = document.createElement("a");
    const file = new Blob([format === 'md' ? `# ${currentStory.title}\n\n${currentStory.content}` : `${currentStory.title}\n\n${currentStory.content}`], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${currentStory.title.replace(/\s+/g, '_')}.${format}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Render Helpers
  const renderHome = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
      className="flex flex-col items-center justify-center min-h-[80vh] text-center max-w-4xl mx-auto px-6"
    >
      <div className="mb-8 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent blur-xl opacity-30" />
        <h1 className="text-6xl md:text-8xl font-serif font-medium tracking-tight mb-2 text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
          Aetheria
        </h1>
        <p className="text-gray-400 text-lg md:text-xl font-light tracking-wide uppercase">
          Stories born from the void
        </p>
      </div>
      
      <div className="w-full max-w-2xl bg-black/40 backdrop-blur-md border border-white/10 p-1 rounded-2xl shadow-2xl mb-12">
        <textarea
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          placeholder="Describe a world, a character, or a moment..."
          className="w-full bg-transparent text-lg md:text-xl text-white p-6 min-h-[160px] focus:outline-none resize-none placeholder-gray-600 font-serif leading-relaxed"
        />
        <div className="flex flex-wrap gap-4 p-4 border-t border-white/5 bg-black/20 rounded-b-xl">
          <div className="flex-1 min-w-[140px]">
            <Select 
              options={['Fantasy', 'Sci-Fi', 'Horror', 'Romance', 'Mystery', 'Cyberpunk', 'Eldritch'].map(g => ({ label: g, value: g }))}
              value={storyParams.genre}
              onChange={(e) => setStoryParams({...storyParams, genre: e.target.value as any})}
              className="text-sm py-2"
            />
          </div>
          <div className="flex-1 min-w-[140px]">
             <Select 
              options={['Dark', 'Poetic', 'Epic', 'Emotional', 'Suspenseful'].map(t => ({ label: t, value: t }))}
              value={storyParams.tone}
              onChange={(e) => setStoryParams({...storyParams, tone: e.target.value as any})}
              className="text-sm py-2"
            />
          </div>
           <div className="flex-1 min-w-[140px]">
             <Select 
              options={['Short', 'Medium', 'Long'].map(l => ({ label: l, value: l }))}
              value={storyParams.length}
              onChange={(e) => setStoryParams({...storyParams, length: e.target.value as any})}
              className="text-sm py-2"
            />
          </div>
        </div>
      </div>

      <Button 
        onClick={handleGenerate} 
        accentColor={settings.accentColor}
        isLoading={isGenerating}
        className="text-lg px-12 py-4"
        disabled={!inputPrompt.trim()}
      >
        <Sparkles size={20} className={isGenerating ? 'hidden' : ''} />
        {isGenerating ? 'Dreaming...' : 'Conceive Story'}
      </Button>
    </motion.div>
  );

  const renderReading = () => (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="max-w-3xl mx-auto px-6 py-12 pb-32"
    >
      <div className="flex items-center justify-between mb-12 text-gray-500">
         <button onClick={() => setView('home')} className="flex items-center gap-2 hover:text-white transition-colors">
          <ChevronLeft size={20} /> Back
        </button>
        <div className="flex gap-4">
          <button onClick={() => handleExport('txt')} className="hover:text-white transition-colors" title="Export TXT"><Download size={20} /></button>
          <button onClick={() => { navigator.clipboard.writeText(currentStory?.content || ''); }} className="hover:text-white transition-colors" title="Copy"><Copy size={20} /></button>
        </div>
      </div>

      <div className="prose-content">
        <h1 className="text-4xl md:text-5xl font-serif text-white mb-8 text-center leading-tight">
           {currentStory?.title}
        </h1>
        <div className="font-body text-lg md:text-xl text-gray-300 leading-loose whitespace-pre-wrap">
          {displayedContent}
          {isTyping && <span className="inline-block w-2 h-6 ml-1 align-middle bg-current animate-pulse" style={{ color: settings.accentColor }} />}
        </div>
      </div>

      {isTyping && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2">
          <Button variant="ghost" onClick={skipTyping} className="text-sm">Skip Animation</Button>
        </div>
      )}
    </motion.div>
  );

  const renderLibrary = () => (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto px-6 py-12"
    >
      <div className="flex items-center justify-between mb-12">
        <h2 className="text-3xl font-serif text-white">Archives</h2>
        <button onClick={() => setView('home')} className="p-2 hover:bg-white/10 rounded-full transition-colors"><XIcon /></button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {library.length === 0 ? (
          <p className="text-gray-500 col-span-full text-center py-20">No stories archived yet.</p>
        ) : (
          library.map(story => (
            <div key={story.id} onClick={() => { setCurrentStory(story); setDisplayedContent(story.content); setView('reading'); setIsTyping(false); }}
              className="group cursor-pointer bg-white/5 border border-white/5 hover:border-white/20 p-6 rounded-2xl transition-all hover:bg-white/10 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-1 h-full opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: settings.accentColor }} />
              <h3 className="text-xl font-serif text-white mb-2 line-clamp-2">{story.title}</h3>
              <p className="text-sm text-gray-500 mb-4">{new Date(story.createdAt).toLocaleDateString()}</p>
              <div className="flex gap-2 text-xs text-gray-400 uppercase tracking-wider">
                <span className="bg-black/40 px-2 py-1 rounded">{story.params.genre}</span>
                <span className="bg-black/40 px-2 py-1 rounded">{story.params.length}</span>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); setLibrary(l => l.filter(s => s.id !== story.id)); }}
                className="absolute top-4 right-4 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen text-gray-200 selection:bg-white/20 font-sans" style={{ '--accent-color': settings.accentColor } as React.CSSProperties}>
      <Background accentColor={settings.accentColor} />

      {/* Navigation */}
      <nav className="fixed top-0 w-full p-6 flex justify-between items-center z-40 pointer-events-none">
        <div className="pointer-events-auto flex gap-4">
           {view !== 'home' && (
             <button onClick={() => setView('home')} className="text-gray-400 hover:text-white transition-colors font-serif font-bold tracking-widest">
               AETHERIA
             </button>
           )}
        </div>
        <div className="pointer-events-auto flex gap-4">
          <button 
            onClick={() => setView('library')}
            className="p-3 bg-black/40 backdrop-blur-md border border-white/10 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
          >
            <BookOpen size={20} />
          </button>
          <button 
            onClick={() => setShowSettings(true)}
            className="p-3 bg-black/40 backdrop-blur-md border border-white/10 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-24 min-h-screen">
        <AnimatePresence mode="wait">
          {view === 'home' && renderHome()}
          {view === 'reading' && renderReading()}
          {view === 'library' && renderLibrary()}
        </AnimatePresence>
      </main>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center"
          >
            <div className="relative w-24 h-24 mb-8">
              <div className="absolute inset-0 border-t-2 border-l-2 border-transparent rounded-full animate-spin" style={{ borderColor: `${settings.accentColor} transparent transparent transparent` }} />
              <div className="absolute inset-2 border-r-2 border-b-2 border-transparent rounded-full animate-spin reverse" style={{ animationDirection: 'reverse', borderColor: `${settings.accentColor} transparent transparent transparent`, opacity: 0.5 }} />
              <Sparkles className="absolute inset-0 m-auto animate-pulse text-white opacity-50" size={32} />
            </div>
            <p className="text-xl font-serif text-white tracking-widest animate-pulse">
              Weaving Reality...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <Modal isOpen={showSettings} onClose={() => setShowSettings(false)} title="System Configuration">
        <div className="space-y-8">
          
          <div className="space-y-4">
            <h4 className="text-sm uppercase tracking-widest text-gray-500 font-semibold border-b border-white/5 pb-2">AI Provider</h4>
            <Select 
              label="Provider"
              options={[{ value: 'gemini', label: 'Google Gemini' }]}
              value={settings.provider}
              onChange={(e) => setSettings({...settings, provider: e.target.value as any})}
              disabled
            />
            <Select 
              label="Model"
              options={[
                { value: 'gemini-3-flash-preview', label: 'Gemini 3.0 Flash (Fast)' },
                { value: 'gemini-3-pro-preview', label: 'Gemini 3.0 Pro (High Quality)' },
                { value: 'gemini-2.5-flash-latest', label: 'Gemini 2.5 Flash' },
              ]}
              value={settings.model}
              onChange={(e) => setSettings({...settings, model: e.target.value})}
            />
          </div>

          <div className="space-y-4">
            <h4 className="text-sm uppercase tracking-widest text-gray-500 font-semibold border-b border-white/5 pb-2">Interface</h4>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-gray-500 font-semibold">Accent Color</label>
              <div className="flex flex-wrap gap-3">
                {ACCENT_COLORS.map(color => (
                  <button
                    key={color.value}
                    onClick={() => setSettings({...settings, accentColor: color.value})}
                    className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${settings.accentColor === color.value ? 'ring-2 ring-white ring-offset-2 ring-offset-black' : ''}`}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
             <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-gray-500 font-semibold">Typing Speed</label>
              <input 
                type="range" min="5" max="100" step="5"
                value={settings.typingSpeed}
                onChange={(e) => setSettings({...settings, typingSpeed: parseInt(e.target.value)})}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>Fast</span>
                <span>Slow</span>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// Icon helper
const XIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);