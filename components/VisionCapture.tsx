import React, { useRef, useState } from 'react';
import { analyzeShapeFromImage } from '../services/geminiService';
import { ShapeType } from '../types';

interface VisionCaptureProps {
  onShapeDetected: (shape: ShapeType, values: Record<string, string>) => void;
  lang: 'es' | 'en';
}

const VisionCapture: React.FC<VisionCaptureProps> = ({ onShapeDetected, lang }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAnalyzing(true);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = (reader.result as string).split(',')[1];
        
        const result = await analyzeShapeFromImage(base64String);
        
        if (result && result.shapeId) {
          // Convert number values to strings for the app state
          const formattedValues: Record<string, string> = {};
          if (result.values) {
            Object.entries(result.values).forEach(([k, v]) => {
              formattedValues[k] = String(v);
            });
          }
          onShapeDetected(result.shapeId as ShapeType, formattedValues);
        } else {
            alert(lang === 'es' ? 'No se pudo identificar la forma.' : 'Could not identify shape.');
        }
        setAnalyzing(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      setAnalyzing(false);
    }
  };

  return (
    <div className="relative">
      <input
        type="file"
        accept="image/*"
        capture="environment" // Prefer rear camera on mobile
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={analyzing}
        className={`flex items-center space-x-2 px-4 py-2 rounded-full font-bold transition-all border ${
            analyzing 
            ? 'bg-amber-500/20 text-amber-400 border-amber-500/50 cursor-wait' 
            : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-400'
        }`}
      >
        {analyzing ? (
             <svg className="animate-spin h-5 w-5 text-amber-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
             </svg>
        ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        )}
        <span>
            {analyzing 
                ? (lang === 'es' ? 'Analizando...' : 'Analyzing...') 
                : (lang === 'es' ? 'Escanear' : 'Scan')}
        </span>
      </button>
    </div>
  );
};

export default VisionCapture;