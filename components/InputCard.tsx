import React from 'react';

interface InputCardProps {
  id: string;
  label: string;
  value: string;
  unit?: string;
  onChange: (value: string) => void;
  icon: React.ReactNode;
  colorClass: string;
  placeholder?: string;
}

const InputCard: React.FC<InputCardProps> = ({
  id,
  label,
  value,
  unit,
  onChange,
  icon,
  colorClass,
  placeholder = "0.00"
}) => {
  return (
    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-lg hover:border-slate-600 transition-all duration-300">
      <div className="flex items-center justify-between mb-2">
        <label htmlFor={id} className={`text-sm font-semibold uppercase tracking-wider ${colorClass}`}>
          {label}
        </label>
        <div className={`p-2 rounded-lg bg-slate-700/50 ${colorClass}`}>
          {icon}
        </div>
      </div>
      <div className="relative">
        <input
          type="number"
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-slate-900 text-white text-2xl font-mono p-3 rounded-lg border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-colors"
        />
        {unit && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
};

export default InputCard;