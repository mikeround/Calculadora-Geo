import React, { useState, useMemo } from 'react';
import { ShapeType, ShapeCategory } from '../types';
import { translations, Language } from '../translations';

interface VariationMirrorProps {
  shape: ShapeType;
  category: ShapeCategory;
  baseValue: number; // The generic linear scalar (radius, side, width...)
  unit: string;
  lang: Language;
}

const VariationMirror: React.FC<VariationMirrorProps> = ({ shape, category, baseValue, unit, lang }) => {
  const [percentage, setPercentage] = useState<number>(10);
  const t = translations[lang].mirror;

  const format = (num: number) => {
    if (isNaN(num)) return '-';
    // Format large numbers compact
    if (num > 10000) return num.toExponential(2);
    return num.toLocaleString(lang === 'es' ? 'es-ES' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const is3D = category === 'solids';

  // Universal Calculation based on Scaling Laws
  // k = 1 + percentage/100
  // Linear (Radius, Side, Perimeter) -> scales by k
  // Area (Surface, Cross-section) -> scales by k^2
  // Volume -> scales by k^3
  const results = useMemo(() => {
    if (isNaN(baseValue) || baseValue <= 0) return null;

    const factor = percentage / 100;
    
    // Base Calculations (Pseudo-values, we show relative change mostly)
    // We assume the input `baseValue` represents the primary linear dimension.
    // For Area and Volume, we project what they WOULD be if baseValue was the defining metric.
    // This is an abstraction for the user to see the rate of change.
    
    const kLow = 1 - factor;
    const kHigh = 1 + factor;

    // We represent abstract "Units" of Area/Volume based on the linear base
    // Example: If Side=10, Area ~ 100 units. 
    // This mirror shows the RELATIONSHIP, not necessarily the exact calculated Area of a complex shape 
    // unless we re-implemented the full geometry engine here.
    // To make it exact, we would need the current Area/Volume from App.tsx passed down.
    // However, the prompt asks to "Find variables... according to parameter changes".
    // Visualizing the SCALING FACTOR is mathematically more educational for a "Mirror".
    
    // Let's stick to the scaling factors applied to the BASE value for Linear, 
    // and Base^2 for Area, Base^3 for Volume for the sake of the "Mirror" concept.

    const curLinear = baseValue;
    const curArea = Math.pow(baseValue, 2);
    const curVol = Math.pow(baseValue, 3);

    return {
      low: {
        linear: curLinear * kLow,
        area: curArea * Math.pow(kLow, 2),
        volume: curVol * Math.pow(kLow, 3)
      },
      current: {
        linear: curLinear,
        area: curArea,
        volume: curVol
      },
      high: {
        linear: curLinear * kHigh,
        area: curArea * Math.pow(kHigh, 2),
        volume: curVol * Math.pow(kHigh, 3)
      }
    };
  }, [baseValue, percentage]);

  if (!results) {
    return (
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 flex items-center justify-center text-slate-500 h-full min-h-[200px]">
        <p>{lang === 'es' ? 'Ingresa un valor válido.' : 'Enter a valid value.'}</p>
      </div>
    );
  }

  const columns = [
    { key: 'linear', label: t.linear, unit: unit, color: 'text-pink-400' },
    { key: 'area', label: t.quadratic, unit: `${unit}²`, color: 'text-amber-400' },
  ];
  if (is3D) {
    columns.push({ key: 'volume', label: t.cubic, unit: `${unit}³`, color: 'text-purple-400' });
  }

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 shadow-lg overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-slate-500 to-emerald-500"></div>
      
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white mb-4 md:mb-0">
          {t.title}
        </h3>
        
        <div className="flex items-center space-x-4 bg-slate-900/50 p-2 rounded-lg border border-slate-700">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{t.variation}:</span>
          <input
            type="range"
            min="1"
            max="50"
            value={percentage}
            onChange={(e) => setPercentage(parseInt(e.target.value))}
            className="w-32 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
          <span className="text-cyan-400 font-mono font-bold w-12 text-right">{percentage}%</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-0 border border-slate-700 rounded-lg overflow-hidden text-sm md:text-base">
        {/* Headers */}
        <div className="bg-slate-900/80 p-3 text-center border-b border-r border-slate-700">
          <span className="text-red-400 font-bold block">-{percentage}%</span>
          <span className="text-xs text-slate-500">{t.reduction}</span>
        </div>
        <div className="bg-slate-800 p-3 text-center border-b border-r border-slate-700">
          <span className="text-white font-bold block">{t.current}</span>
          <span className="text-xs text-slate-500">{t.base}</span>
        </div>
        <div className="bg-slate-900/80 p-3 text-center border-b border-slate-700">
          <span className="text-emerald-400 font-bold block">+{percentage}%</span>
          <span className="text-xs text-slate-500">{t.increase}</span>
        </div>

        {/* Dynamic Rows */}
        {columns.map((col, idx) => (
          <React.Fragment key={col.key}>
            {/* Low */}
            <div className={`p-3 border-r border-slate-700 font-mono text-right flex flex-col justify-center ${idx % 2 !== 0 ? 'bg-slate-800/30' : ''}`}>
              <span className="text-slate-300">{format(results.low[col.key as keyof typeof results.low])}</span>
              <span className="text-[10px] text-slate-500">{col.unit}</span>
            </div>

            {/* Current */}
            <div className={`p-3 border-r border-slate-700 font-mono text-right font-bold bg-slate-700/20 flex flex-col justify-center relative`}>
              <span className={`absolute left-2 top-1/2 -translate-y-1/2 text-[10px] uppercase opacity-20 ${col.color} pointer-events-none hidden md:block`}>
                {col.label}
              </span>
              <span className={col.color}>{format(results.current[col.key as keyof typeof results.current])}</span>
              <span className="text-[10px] text-slate-500">{col.unit}</span>
            </div>

            {/* High */}
            <div className={`p-3 font-mono text-right flex flex-col justify-center ${idx % 2 !== 0 ? 'bg-slate-800/30' : ''}`}>
              <span className="text-slate-300">{format(results.high[col.key as keyof typeof results.high])}</span>
              <span className="text-[10px] text-slate-500">{col.unit}</span>
            </div>
          </React.Fragment>
        ))}
      </div>
      
       <div className="mt-4 text-xs text-slate-400 text-center italic">
        {t.note}
      </div>
    </div>
  );
};

export default VariationMirror;