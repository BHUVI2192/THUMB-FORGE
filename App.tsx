import React, { useState } from 'react';
import { Hero } from './components/Hero';
import { InputForm } from './components/InputForm';
import { ResultsGallery } from './components/ResultsGallery';
import { GenerationMode, ThumbnailFormData, GeneratedThumbnail, GenerationState } from './types';
import { generateThumbnails, upscaleThumbnail } from './services/geminiService';
import { VIBE_PRESETS, EMOTION_PRESETS } from './constants';

enum AppView {
  LANDING,
  GENERATOR,
  RESULTS
}

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.LANDING);
  const [genState, setGenState] = useState<GenerationState>({
    isGenerating: false,
    error: null,
    results: []
  });

  // Track which IDs are currently being upscaled
  const [upscalingIds, setUpscalingIds] = useState<Set<string>>(new Set());

  // Lifted state to persist inputs when going back from results
  const [mode, setMode] = useState<GenerationMode>(GenerationMode.IMAGE_CONCEPT);
  const [formData, setFormData] = useState<ThumbnailFormData>({
    title: '',
    description: '',
    vibe: VIBE_PRESETS[0],
    targetAudience: '',
    emotion: EMOTION_PRESETS[0],
    colors: '',
    uploadedImage: null
  });

  const handleStart = () => {
    setView(AppView.GENERATOR);
  };

  const handleGenerate = async () => {
    setGenState(prev => ({ ...prev, isGenerating: true, error: null }));
    
    try {
      const results = await generateThumbnails(formData, mode);
      
      if (results.length === 0) {
        throw new Error("Failed to generate any valid thumbnails. Please try again.");
      }

      setGenState({
        isGenerating: false,
        error: null,
        results
      });
      setView(AppView.RESULTS);
    } catch (error: any) {
      console.error("Generation error", error);
      setGenState(prev => ({ 
        ...prev, 
        isGenerating: false, 
        error: error.message || "Something went wrong. Please check your API key or try again." 
      }));
    }
  };

  const handleUpscale = async (id: string, currentUrl: string) => {
    // Add ID to upscaling set
    setUpscalingIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });

    try {
      const newUrl = await upscaleThumbnail(currentUrl);
      
      // Update result with new high-res URL
      setGenState(prev => ({
        ...prev,
        results: prev.results.map(r => r.id === id ? { ...r, imageUrl: newUrl } : r)
      }));
    } catch (error: any) {
      console.error("Upscale error", error);
      alert("Failed to upscale image. Please try again.");
    } finally {
      // Remove ID from upscaling set
      setUpscalingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleReset = () => {
    // We do NOT clear formData here, so the user can tweak their prompt.
    setGenState(prev => ({ ...prev, results: [], error: null }));
    setView(AppView.GENERATOR);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* Navbar */}
      <nav className="border-b border-zinc-800 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
             <div className="flex items-center cursor-pointer" onClick={() => setView(AppView.LANDING)}>
                <div className="h-8 w-8 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-lg mr-3"></div>
                <span className="font-bold text-xl tracking-tight">ThumbForge</span>
             </div>
             <div>
                {view !== AppView.LANDING && (
                  <button onClick={() => setView(AppView.LANDING)} className="text-sm text-zinc-400 hover:text-white transition-colors">
                    Home
                  </button>
                )}
             </div>
          </div>
        </div>
      </nav>

      <main className="min-h-[calc(100vh-64px)] flex flex-col">
        {view === AppView.LANDING && <Hero onStart={handleStart} />}
        
        {view === AppView.GENERATOR && (
          <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
             <div className="absolute inset-0 overflow-hidden pointer-events-none">
                 <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-900/20 rounded-full blur-[100px]"></div>
                 <div className="absolute top-1/2 right-0 w-80 h-80 bg-indigo-900/20 rounded-full blur-[100px]"></div>
             </div>
             
             <div className="w-full relative z-10">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold tracking-tight mb-2">Forge Your Thumbnail</h2>
                  <p className="text-zinc-400">Describe your video, pick a style, and get 3 instant concepts.</p>
                </div>
                
                {genState.error && (
                  <div className="max-w-3xl mx-auto mb-6 p-4 bg-red-900/30 border border-red-800 rounded-lg text-red-200 text-sm text-center">
                    {genState.error}
                  </div>
                )}
                
                <InputForm 
                  mode={mode}
                  setMode={setMode}
                  formData={formData}
                  setFormData={setFormData}
                  onSubmit={handleGenerate} 
                  isGenerating={genState.isGenerating} 
                />
                
                <div className="mt-8 text-center text-xs text-zinc-500">
                  <p>Powered by Gemini 3 Pro Image (Nano Banana Pro)</p>
                  <p>Generations may take 10-20 seconds.</p>
                </div>
             </div>
          </div>
        )}

        {view === AppView.RESULTS && (
           <ResultsGallery 
             results={genState.results} 
             onReset={handleReset} 
             onUpscale={handleUpscale}
             upscalingIds={upscalingIds}
           />
        )}
      </main>
      
      <footer className="bg-black border-t border-zinc-900 py-8 text-center text-zinc-600 text-sm">
        <p>&copy; {new Date().getFullYear()} ThumbForge. Built with Gemini 3 Pro.</p>
      </footer>
    </div>
  );
};

export default App;
