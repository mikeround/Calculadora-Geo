import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { getMathExplanation } from '../services/geminiService';
import { GeometryValues } from '../types';
import { Language, translations } from '../translations';

interface AIHelpProps {
  shapeLabel: string;
  values: GeometryValues;
  lang: Language;
}

const AIHelp: React.FC<AIHelpProps> = ({ shapeLabel, values, lang }) => {
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const t = translations[lang].ai;
  
  // Reset explanation when shape changes
  useEffect(() => {
    setExplanation(null);
  }, [shapeLabel]);

  const handleAsk = async () => {
    setLoading(true);
    // We pass language instruction to the service in a real app, 
    // but for now we rely on the system prompt in geminiService or implicit language
    const result = await getMathExplanation(
        lang === 'es' ? "general" : "general information", 
        shapeLabel, 
        values
    );
    setExplanation(result);
    setLoading(false);
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
          {t.title}
        </h3>
        <button
          onClick={handleAsk}
          disabled={loading}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            loading
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
              : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg hover:shadow-purple-500/25'
          }`}
        >
          {loading ? t.thinking : t.ask}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto bg-slate-900/50 rounded-lg p-4 border border-slate-700/50 min-h-[150px]">
        {explanation ? (
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown>{explanation}</ReactMarkdown>
          </div>
        ) : (
          <div className="text-slate-500 text-sm flex flex-col items-center justify-center h-full space-y-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <p className="text-center">
              {t.placeholder}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIHelp;