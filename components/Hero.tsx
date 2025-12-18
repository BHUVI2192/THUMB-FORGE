import React from 'react';

interface HeroProps {
  onStart: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStart }) => {
  return (
    <div className="relative overflow-hidden bg-black text-white py-24 sm:py-32">
      {/* Background gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl opacity-20 pointer-events-none">
         <div className="absolute top-10 left-10 w-96 h-96 bg-purple-600 rounded-full blur-[128px]"></div>
         <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-600 rounded-full blur-[128px]"></div>
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8 text-center z-10">
        <div className="inline-flex items-center rounded-full bg-zinc-900/80 border border-zinc-800 px-3 py-1 text-sm leading-6 text-zinc-400 ring-1 ring-inset ring-white/10 mb-8 backdrop-blur-sm">
          <span className="font-semibold text-purple-400 mr-2">New</span> Powered by Gemini 3 Pro
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400 mb-6">
          Thumbnails that <span className="text-purple-500">Click</span>.
        </h1>
        <p className="mt-6 text-lg leading-8 text-zinc-400 max-w-2xl mx-auto">
          Generate viral-worthy YouTube thumbnails in seconds. Upload your own image or describe your vision, and let our AI engine powered by Google Nano Banana Pro do the heavy lifting.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <button 
            onClick={onStart}
            className="rounded-xl bg-white px-8 py-4 text-lg font-bold text-black shadow-sm hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-all transform hover:scale-105"
          >
            Start Creating
          </button>
          <a href="#how-it-works" className="text-sm font-semibold leading-6 text-white hover:text-purple-400 transition-colors">
            Learn more <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  );
};