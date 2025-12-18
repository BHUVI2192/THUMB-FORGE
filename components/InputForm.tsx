import React, { useState } from 'react';
import { GenerationMode, ThumbnailFormData } from '../types';
import { VIBE_PRESETS, EMOTION_PRESETS } from '../constants';
import { Button } from './Button';

interface InputFormProps {
  mode: GenerationMode;
  setMode: (mode: GenerationMode) => void;
  formData: ThumbnailFormData;
  setFormData: React.Dispatch<React.SetStateAction<ThumbnailFormData>>;
  onSubmit: () => void;
  isGenerating: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({ 
  mode, 
  setMode, 
  formData, 
  setFormData, 
  onSubmit, 
  isGenerating 
}) => {
  const [dragActive, setDragActive] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, uploadedImage: e.target.files![0] }));
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
       const file = e.dataTransfer.files[0];
       // Basic validation for image type
       if (file.type.startsWith('image/')) {
         setFormData(prev => ({ ...prev, uploadedImage: file }));
       }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
      {/* Tabs */}
      <div className="flex p-1 space-x-1 bg-zinc-800/50 rounded-xl mb-8">
        <button
          type="button"
          onClick={() => setMode(GenerationMode.IMAGE_CONCEPT)}
          className={`w-full py-2.5 text-sm font-bold leading-5 rounded-lg transition-all ${
            mode === GenerationMode.IMAGE_CONCEPT
              ? 'bg-zinc-700 text-white shadow'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
          }`}
        >
          Image + Concept
        </button>
        <button
          type="button"
          onClick={() => setMode(GenerationMode.TEXT_ONLY)}
          className={`w-full py-2.5 text-sm font-bold leading-5 rounded-lg transition-all ${
            mode === GenerationMode.TEXT_ONLY
              ? 'bg-zinc-700 text-white shadow'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
          }`}
        >
          Text Only
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Common Fields */}
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">Video Title</label>
            <input
              type="text"
              name="title"
              required
              placeholder="e.g., I Built a Secret Gaming Room!"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full bg-black/50 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              {mode === GenerationMode.IMAGE_CONCEPT ? "Short Description / Concept" : "Description of Scene"}
            </label>
            <textarea
              name="description"
              required
              rows={3}
              placeholder="e.g., Me looking shocked holding a controller, neon lights in background..."
              value={formData.description}
              onChange={handleInputChange}
              className="w-full bg-black/50 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Vibe / Style</label>
              <select
                name="vibe"
                value={formData.vibe}
                onChange={handleInputChange}
                className="w-full bg-black/50 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
              >
                {VIBE_PRESETS.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Color Palette (Optional)</label>
              <input
                type="text"
                name="colors"
                placeholder="e.g., Neon Purple & Blue"
                value={formData.colors}
                onChange={handleInputChange}
                className="w-full bg-black/50 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Image Mode Specifics with Drag & Drop */}
        {mode === GenerationMode.IMAGE_CONCEPT && (
          <div className="animate-fade-in">
             <label className="block text-sm font-medium text-zinc-300 mb-2">Upload Reference Image (Face/Product)</label>
             <div 
               onDragEnter={handleDrag} 
               onDragLeave={handleDrag} 
               onDragOver={handleDrag} 
               onDrop={handleDrop}
               className={`mt-2 flex justify-center rounded-lg border border-dashed px-6 py-10 transition-colors duration-200 ${
                 dragActive 
                   ? 'border-purple-400 bg-purple-900/20' 
                   : 'border-zinc-700 bg-zinc-900/30'
                 } ${formData.uploadedImage ? 'border-purple-500 bg-purple-900/10' : ''}`}
             >
                <div className="text-center pointer-events-none">
                  {formData.uploadedImage ? (
                    <div className="text-sm text-zinc-200 pointer-events-auto">
                      <p className="font-semibold text-purple-400">{formData.uploadedImage.name}</p>
                      <p className="text-xs text-zinc-500 mt-1">{(formData.uploadedImage.size / 1024 / 1024).toFixed(2)} MB</p>
                      <button 
                        type="button" 
                        onClick={() => setFormData(prev => ({...prev, uploadedImage: null}))}
                        className="mt-2 text-xs text-red-400 hover:text-red-300 underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="pointer-events-auto">
                      <div className="mx-auto h-12 w-12 text-zinc-500">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                        </svg>
                      </div>
                      <div className="mt-4 flex text-sm leading-6 text-zinc-400 justify-center">
                        <label htmlFor="file-upload" className="relative cursor-pointer rounded-md bg-zinc-800 px-3 font-semibold text-white focus-within:outline-none focus-within:ring-2 focus-within:ring-purple-600 hover:text-purple-400">
                          <span>Upload a file</span>
                          <input id="file-upload" name="file-upload" type="file" accept="image/png, image/jpeg" className="sr-only" onChange={handleFileChange} />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs leading-5 text-zinc-500">PNG, JPG up to 5MB</p>
                    </div>
                  )}
                </div>
              </div>
          </div>
        )}

        {/* Text Mode Specifics */}
        {mode === GenerationMode.TEXT_ONLY && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-fade-in">
             <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Target Audience</label>
              <input
                type="text"
                name="targetAudience"
                placeholder="e.g., Gen Z Gamers"
                value={formData.targetAudience}
                onChange={handleInputChange}
                className="w-full bg-black/50 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Key Emotion</label>
              <select
                name="emotion"
                value={formData.emotion}
                onChange={handleInputChange}
                className="w-full bg-black/50 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
              >
                {EMOTION_PRESETS.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
          </div>
        )}

        <div className="pt-4">
          <Button type="submit" isLoading={isGenerating} className="w-full text-lg py-4">
             {isGenerating ? 'Forging Thumbnails...' : 'Generate 3 Concepts'}
          </Button>
        </div>
      </form>
    </div>
  );
};