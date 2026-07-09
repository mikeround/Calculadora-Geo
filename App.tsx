import React, { useState, useCallback, useMemo } from 'react';
import InputCard from './components/InputCard';
import Visualizer from './components/Visualizer';
import AIHelp from './components/AIHelp';
import VariationMirror from './components/VariationMirror';
import LiveAssistant from './components/LiveAssistant';
import VisionCapture from './components/VisionCapture';
import { GeometryValues, ShapeType, ShapeConfig, ShapeCategory } from './types';
import { translations, Language } from './translations';

// Simple Icons
const Icon2D = () => <span className="text-lg font-bold">2D</span>;
const IconPoly = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2l8.66 5v10L12 22 3.34 17V7L12 2z" /></svg>;
const Icon3D = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>;
const Icon4D = () => <span className="text-lg font-bold font-mono text-pink-500">4D</span>;
const IconConvert = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>;
const IconStar = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>;
const GenericIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('es');
  const [activeCategory, setActiveCategory] = useState<ShapeCategory>('basic_2d');
  const [currentShape, setCurrentShape] = useState<ShapeType>('circle');
  const [values, setValues] = useState<GeometryValues>({});
  const [unit, setUnit] = useState<string>('cm');

  const t = translations[lang];

  const CATEGORIES: { id: ShapeCategory; label: string; icon: React.ReactNode }[] = [
    { id: 'basic_2d', label: t.categories.basic_2d, icon: <Icon2D /> },
    { id: 'polygons', label: t.categories.polygons, icon: <IconPoly /> },
    { id: 'solids', label: t.categories.solids, icon: <Icon3D /> },
    { id: 'hypersolids', label: t.categories.hypersolids, icon: <Icon4D /> },
    { id: 'converters', label: t.categories.converters, icon: <IconConvert /> },
    { id: 'others', label: t.categories.others, icon: <IconStar /> },
  ];

  // Helper to resolve translation label
  const labelFor = (key: string): string => {
     return (t.labels as any)[key] || key;
  };

  const shapeLabel = (key: string): string => {
      return (t.shapes as any)[key] || key;
  };

  // --- CONFIGURATION ---
  const commonInputs = (type: 'linear' | 'area' | 'volume' | 'hypervolume') => {
    switch (type) {
      case 'linear': return { colorClass: 'text-pink-400', icon: <GenericIcon /> };
      case 'area': return { unitSuffix: '²', colorClass: 'text-amber-400', icon: <GenericIcon /> };
      case 'volume': return { unitSuffix: '³', colorClass: 'text-purple-400', icon: <GenericIcon /> };
      case 'hypervolume': return { unitSuffix: '⁴', colorClass: 'text-emerald-400', icon: <GenericIcon /> };
      default: return { colorClass: 'text-slate-400', icon: <GenericIcon /> };
    }
  };

  const polygonInputs = [
    { id: 'side', label: 'side', ...commonInputs('linear') },
    { id: 'perimeter', label: 'perimeter', ...commonInputs('linear') },
    { id: 'apothem', label: 'apothem', ...commonInputs('linear') },
    { id: 'area', label: 'area', ...commonInputs('area') },
  ];
  
  // Converter Colors
  const convColor = { colorClass: 'text-cyan-400', icon: <IconConvert /> };

  const SHAPES: Record<ShapeType, ShapeConfig> = {
    // 2D
    circle: { id: 'circle', label: 'circle', category: 'basic_2d', inputs: [
        { id: 'radius', label: 'radius', ...commonInputs('linear') },
        { id: 'diameter', label: 'diameter', ...commonInputs('linear') },
        { id: 'circumference', label: 'circumference', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
    square: { id: 'square', label: 'square', category: 'basic_2d', inputs: [
        { id: 'side', label: 'side', ...commonInputs('linear') },
        { id: 'diagonal', label: 'diagonal', ...commonInputs('linear') },
        { id: 'perimeter', label: 'perimeter', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
    rectangle: { id: 'rectangle', label: 'rectangle', category: 'basic_2d', inputs: [
        { id: 'width', label: 'width', ...commonInputs('linear') },
        { id: 'height', label: 'height', ...commonInputs('linear') },
        { id: 'diagonal', label: 'diagonal', ...commonInputs('linear') },
        { id: 'perimeter', label: 'perimeter', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
    triangle: { id: 'triangle', label: 'triangle', category: 'basic_2d', inputs: [
        { id: 'side', label: 'side', ...commonInputs('linear') },
        { id: 'height', label: 'height', ...commonInputs('linear') },
        { id: 'perimeter', label: 'perimeter', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
    oval: { id: 'oval', label: 'oval', category: 'basic_2d', inputs: [
        { id: 'axis_a', label: 'axis_a', ...commonInputs('linear') },
        { id: 'axis_b', label: 'axis_b', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
    rhombus: { id: 'rhombus', label: 'rhombus', category: 'basic_2d', inputs: [
        { id: 'side', label: 'side', ...commonInputs('linear') },
        { id: 'diag_p', label: 'diag_p', ...commonInputs('linear') },
        { id: 'diag_q', label: 'diag_q', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
    parallelogram: { id: 'parallelogram', label: 'parallelogram', category: 'basic_2d', inputs: [
        { id: 'base', label: 'base', ...commonInputs('linear') },
        { id: 'side', label: 'side', ...commonInputs('linear') },
        { id: 'height', label: 'height', ...commonInputs('linear') },
        { id: 'perimeter', label: 'perimeter', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
    trapezoid: { id: 'trapezoid', label: 'trapezoid', category: 'basic_2d', inputs: [
        { id: 'base1', label: 'base1', ...commonInputs('linear') },
        { id: 'base2', label: 'base2', ...commonInputs('linear') },
        { id: 'height', label: 'height', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
    semicircle: { id: 'semicircle', label: 'semicircle', category: 'basic_2d', inputs: [
        { id: 'radius', label: 'radius', ...commonInputs('linear') },
        { id: 'arc', label: 'arc', ...commonInputs('linear') },
        { id: 'perimeter', label: 'perimeter', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
    
    // Polygons
    pentagon: { id: 'pentagon', label: 'pentagon', category: 'polygons', inputs: polygonInputs },
    hexagon: { id: 'hexagon', label: 'hexagon', category: 'polygons', inputs: polygonInputs },
    heptagon: { id: 'heptagon', label: 'heptagon', category: 'polygons', inputs: polygonInputs },
    octagon: { id: 'octagon', label: 'octagon', category: 'polygons', inputs: polygonInputs },
    nonagon: { id: 'nonagon', label: 'nonagon', category: 'polygons', inputs: polygonInputs },
    decagon: { id: 'decagon', label: 'decagon', category: 'polygons', inputs: polygonInputs },
    
    // Solids
    sphere: { id: 'sphere', label: 'sphere', category: 'solids', inputs: [
        { id: 'radius', label: 'radius', ...commonInputs('linear') },
        { id: 'diameter', label: 'diameter', ...commonInputs('linear') },
        { id: 'surface', label: 'surface', ...commonInputs('area') },
        { id: 'volume', label: 'volume', ...commonInputs('volume') },
    ]},
    cube: { id: 'cube', label: 'cube', category: 'solids', inputs: [
        { id: 'side', label: 'side', ...commonInputs('linear') },
        { id: 'diagonal', label: 'diagonal', ...commonInputs('linear') },
        { id: 'surface', label: 'surface', ...commonInputs('area') },
        { id: 'volume', label: 'volume', ...commonInputs('volume') },
    ]},
    cylinder: { id: 'cylinder', label: 'cylinder', category: 'solids', inputs: [
        { id: 'radius', label: 'radius', ...commonInputs('linear') },
        { id: 'height', label: 'height', ...commonInputs('linear') },
        { id: 'surface', label: 'surface', ...commonInputs('area') },
        { id: 'volume', label: 'volume', ...commonInputs('volume') },
    ]},
    cone: { id: 'cone', label: 'cone', category: 'solids', inputs: [
        { id: 'radius', label: 'radius', ...commonInputs('linear') },
        { id: 'height', label: 'height', ...commonInputs('linear') },
        { id: 'slant', label: 'slant', ...commonInputs('linear') },
        { id: 'volume', label: 'volume', ...commonInputs('volume') },
    ]},
    pyramid: { id: 'pyramid', label: 'pyramid', category: 'solids', inputs: [
        { id: 'base_side', label: 'base_side', ...commonInputs('linear') },
        { id: 'height', label: 'height', ...commonInputs('linear') },
        { id: 'volume', label: 'volume', ...commonInputs('volume') },
    ]},
    prism: { id: 'prism', label: 'prism', category: 'solids', inputs: [
        { id: 'length', label: 'length', ...commonInputs('linear') },
        { id: 'width', label: 'width', ...commonInputs('linear') },
        { id: 'height', label: 'height', ...commonInputs('linear') },
        { id: 'volume', label: 'volume', ...commonInputs('volume') },
    ]},

    // Hypersolids (4D)
    tesseract: { id: 'tesseract', label: 'tesseract', category: 'hypersolids', inputs: [
        { id: 'side', label: 'side', ...commonInputs('linear') },
        { id: 'long_diagonal', label: 'long_diagonal', ...commonInputs('linear') },
        { id: 'boundary_volume', label: 'boundary_volume', ...commonInputs('volume') },
        { id: 'hypervolume', label: 'hypervolume', ...commonInputs('hypervolume') },
    ]},
    hypersphere: { id: 'hypersphere', label: 'hypersphere', category: 'hypersolids', inputs: [
        { id: 'radius', label: 'radius', ...commonInputs('linear') },
        { id: 'diameter', label: 'diameter', ...commonInputs('linear') },
        { id: 'boundary_volume', label: 'boundary_volume', ...commonInputs('volume') },
        { id: 'hypervolume', label: 'hypervolume', ...commonInputs('hypervolume') },
    ]},
    pentachoron: { id: 'pentachoron', label: 'pentachoron', category: 'hypersolids', inputs: [
        { id: 'side', label: 'side', ...commonInputs('linear') },
        { id: 'boundary_volume', label: 'boundary_volume', ...commonInputs('volume') },
        { id: 'hypervolume', label: 'hypervolume', ...commonInputs('hypervolume') },
    ]},

    // Converters
    length_converter: { id: 'length_converter', label: 'length_converter', category: 'converters', inputs: [
        { id: 'nm', label: 'nm', ...convColor },
        { id: 'mm', label: 'mm', ...convColor },
        { id: 'cm', label: 'cm', ...convColor },
        { id: 'm', label: 'm', ...convColor },
        { id: 'km', label: 'km', ...convColor },
        { id: 'au', label: 'au', ...convColor },
        { id: 'ly', label: 'ly', ...convColor },
        { id: 'pc', label: 'pc', ...convColor },
    ]},
    area_converter: { id: 'area_converter', label: 'area_converter', category: 'converters', inputs: [
        { id: 'nm2', label: 'nm2', ...convColor },
        { id: 'm2', label: 'm2', ...convColor },
        { id: 'km2', label: 'km2', ...convColor },
        { id: 'au2', label: 'au2', ...convColor },
        { id: 'ly2', label: 'ly2', ...convColor },
    ]},
    volume_converter: { id: 'volume_converter', label: 'volume_converter', category: 'converters', inputs: [
        { id: 'nm3', label: 'nm3', ...convColor },
        { id: 'm3', label: 'm3', ...convColor },
        { id: 'km3', label: 'km3', ...convColor },
        { id: 'au3', label: 'au3', ...convColor },
        { id: 'ly3', label: 'ly3', ...convColor },
    ]},

    // Others
    star: { id: 'star', label: 'star', category: 'others', inputs: [
        { id: 'radius_outer', label: 'radius_outer', ...commonInputs('linear') },
        { id: 'radius_inner', label: 'radius_inner', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
    heart: { id: 'heart', label: 'heart', category: 'others', inputs: [
        { id: 'width', label: 'width', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
    arrow: { id: 'arrow', label: 'arrow', category: 'others', inputs: [
        { id: 'length', label: 'length', ...commonInputs('linear') },
        { id: 'width', label: 'width', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
    cross: { id: 'cross', label: 'cross', category: 'others', inputs: [
        { id: 'arm_width', label: 'arm_width', ...commonInputs('linear') },
        { id: 'arm_length', label: 'arm_length', ...commonInputs('linear') },
        { id: 'area', label: 'area', ...commonInputs('area') },
    ]},
  };

  const format = (num: number): string => {
    if (isNaN(num)) return '';
    if (num === 0) return '0';
    // Use scientific notation for very small or very large numbers
    if (Math.abs(num) < 0.0001 || Math.abs(num) > 10000) {
       return num.toExponential(4);
    }
    return parseFloat(num.toFixed(4)).toString();
  };

  const getNSides = (shape: ShapeType): number => {
    switch(shape) {
      case 'pentagon': return 5;
      case 'hexagon': return 6;
      case 'heptagon': return 7;
      case 'octagon': return 8;
      case 'nonagon': return 9;
      case 'decagon': return 10;
      default: return 0;
    }
  };

  const calculateGeometry = (shape: ShapeType, changedField: string, val: number, currentVals: GeometryValues): GeometryValues => {
    const newVals: GeometryValues = { ...currentVals, [changedField]: format(val) };
    const get = (id: string): number => parseFloat(newVals[id] || '0');

    // --- CONVERTERS LOGIC ---
    if (shape === 'length_converter') {
      // Base unit: Meters
      const factors: Record<string, number> = {
        nm: 1e-9,
        mm: 0.001,
        cm: 0.01,
        m: 1,
        km: 1000,
        au: 1.495978707e11,
        ly: 9.4607e15,
        pc: 3.0857e16
      };
      
      const meters = val * (factors[changedField] || 1);
      
      const result: GeometryValues = {};
      Object.keys(factors).forEach(unit => {
        result[unit] = format(meters / factors[unit]);
      });
      return result;
    }

    if (shape === 'area_converter') {
       // Base unit: Square Meters
       // Factors are length factors squared
       const factors: Record<string, number> = {
        nm2: Math.pow(1e-9, 2),
        m2: 1,
        km2: Math.pow(1000, 2),
        au2: Math.pow(1.495978707e11, 2),
        ly2: Math.pow(9.4607e15, 2)
      };

      const metersSq = val * (factors[changedField] || 1);
      const result: GeometryValues = {};
      Object.keys(factors).forEach(unit => {
        result[unit] = format(metersSq / factors[unit]);
      });
      return result;
    }

    if (shape === 'volume_converter') {
       // Base unit: Cubic Meters
       const factors: Record<string, number> = {
        nm3: Math.pow(1e-9, 3),
        m3: 1,
        km3: Math.pow(1000, 3),
        au3: Math.pow(1.495978707e11, 3),
        ly3: Math.pow(9.4607e15, 3)
      };

      const metersCb = val * (factors[changedField] || 1);
      const result: GeometryValues = {};
      Object.keys(factors).forEach(unit => {
        result[unit] = format(metersCb / factors[unit]);
      });
      return result;
    }


    // Basic 2D & Solids & Polygons
    if (['circle', 'square', 'triangle', 'sphere', 'cube'].includes(shape) || getNSides(shape) > 0) {
      let base = 0;
      if (shape === 'circle') {
        if (changedField === 'radius') base = val;
        else if (changedField === 'diameter') base = val / 2;
        else if (changedField === 'circumference') base = val / (2 * Math.PI);
        else if (changedField === 'area') base = Math.sqrt(val / Math.PI);
        return {
          radius: format(base), diameter: format(base * 2), circumference: format(2 * Math.PI * base), area: format(Math.PI * base * base),
        };
      }
      if (shape === 'sphere') {
        if (changedField === 'radius') base = val;
        else if (changedField === 'diameter') base = val / 2;
        else if (changedField === 'surface') base = Math.sqrt(val / (4 * Math.PI));
        else if (changedField === 'volume') base = Math.pow(val / ((4/3) * Math.PI), 1/3);
        return {
          radius: format(base), diameter: format(base * 2), surface: format(4 * Math.PI * base * base), volume: format((4/3) * Math.PI * Math.pow(base, 3)),
        };
      }
      if (shape === 'cube') {
        if (changedField === 'side') base = val;
        else if (changedField === 'diagonal') base = val / Math.sqrt(3);
        else if (changedField === 'surface') base = Math.sqrt(val / 6);
        else if (changedField === 'volume') base = Math.pow(val, 1/3);
        return {
          side: format(base), diagonal: format(base * Math.sqrt(3)), surface: format(6 * base * base), volume: format(Math.pow(base, 3)),
        };
      }
      const n = shape === 'square' ? 4 : shape === 'triangle' ? 3 : getNSides(shape);
      if (n > 0) {
        const tanFactor = Math.tan(Math.PI / n);
        if (changedField === 'side') base = val;
        else if (changedField === 'perimeter') base = val / n;
        else if (changedField === 'apothem') base = val * (2 * tanFactor);
        else if (changedField === 'area') base = Math.sqrt( (val * 4 * tanFactor) / n );
        else if (changedField === 'height' && n === 3) base = val / (Math.sqrt(3)/2);
        const res: GeometryValues = {
          side: format(base), perimeter: format(n * base), apothem: format(base / (2 * tanFactor)), area: format( (n * base * base) / (4 * tanFactor) ),
        };
        if (shape === 'triangle') res.height = format(base * Math.sqrt(3) / 2);
        if (shape === 'square') res.diagonal = format(base * Math.sqrt(2));
        return res;
      }
    }

    // 4D Shapes (Hypersolids)
    if (shape === 'tesseract') {
      let side = 0;
      if (changedField === 'side') side = val;
      else if (changedField === 'long_diagonal') side = val / 2; // sqrt(4)*a = 2a
      else if (changedField === 'boundary_volume') side = Math.pow(val / 8, 1/3); // 8 cubes of vol a^3
      else if (changedField === 'hypervolume') side = Math.pow(val, 1/4); // a^4

      return {
        side: format(side),
        long_diagonal: format(side * 2),
        boundary_volume: format(8 * Math.pow(side, 3)),
        hypervolume: format(Math.pow(side, 4))
      };
    }
    
    if (shape === 'hypersphere') {
      let r = 0;
      if (changedField === 'radius') r = val;
      else if (changedField === 'diameter') r = val / 2;
      else if (changedField === 'boundary_volume') r = Math.pow(val / (2 * Math.PI * Math.PI), 1/3); // 2 * pi^2 * r^3
      else if (changedField === 'hypervolume') r = Math.pow(val / (0.5 * Math.PI * Math.PI), 1/4); // 0.5 * pi^2 * r^4

      return {
        radius: format(r),
        diameter: format(r * 2),
        boundary_volume: format(2 * Math.PI * Math.PI * Math.pow(r, 3)),
        hypervolume: format(0.5 * Math.PI * Math.PI * Math.pow(r, 4))
      };
    }

    if (shape === 'pentachoron') {
      let side = 0;
      // V4 = (a^4 * sqrt(5)) / 96
      // V3 (Boundary) = 5 * (a^3 / (6*sqrt(2)))
      const magicVol = Math.sqrt(5) / 96;
      
      if (changedField === 'side') side = val;
      else if (changedField === 'hypervolume') side = Math.pow(val / magicVol, 1/4);
      
      const volTetra = Math.pow(side, 3) / (6 * Math.sqrt(2));
      
      return {
        side: format(side),
        boundary_volume: format(5 * volTetra),
        hypervolume: format(Math.pow(side, 4) * magicVol)
      };
    }

    // Existing Multi-var Logic
    if (shape === 'rectangle') {
      const w = get('width'); const h = get('height'); const a = get('area');
      if (changedField === 'width' || changedField === 'height') {
        if (w > 0 && h > 0) return { ...newVals, area: format(w * h), perimeter: format(2*(w+h)), diagonal: format(Math.sqrt(w*w + h*h)) };
      } else if (changedField === 'area') {
         if (w > 0) return { ...newVals, height: format(a/w), perimeter: format(2*(w + a/w)), diagonal: format(Math.sqrt(w*w + (a/w)*(a/w))) };
         if (h > 0) return { ...newVals, width: format(a/h), perimeter: format(2*(a/h + h)), diagonal: format(Math.sqrt((a/h)*(a/h) + h*h)) };
      }
    }
    if (shape === 'cylinder') {
      const r = get('radius'); const h = get('height');
      if ((changedField === 'radius' || changedField === 'height') && r > 0 && h > 0) {
           return { ...newVals, volume: format(Math.PI * r * r * h), surface: format(2 * Math.PI * r * (r + h)) };
      }
    }
    if (shape === 'cone') {
      const r = get('radius'); const h = get('height');
      if (r > 0 && h > 0) return { ...newVals, slant: format(Math.sqrt(r*r + h*h)), volume: format((Math.PI * r * r * h) / 3) };
    }
    if (shape === 'semicircle') {
      const r = get('radius');
      if (changedField === 'radius' && r > 0) return { radius: format(r), arc: format(Math.PI * r), perimeter: format(Math.PI * r + 2 * r), area: format((Math.PI * r * r) / 2) };
    }
    return newVals;
  };

  const handleUpdate = useCallback((field: string, value: string) => {
    const num = parseFloat(value);
    if (value === '' || isNaN(num) || num < 0) {
       setValues(prev => ({ ...prev, [field]: value }));
       return;
    }
    const calculated = calculateGeometry(currentShape, field, num, values);
    calculated[field] = value;
    setValues(calculated);
  }, [currentShape, values]);

  const handleVisionUpdate = useCallback((shape: ShapeType, newValues: GeometryValues) => {
    setCurrentShape(shape);
    // Determine which field was primary in the newValues
    const keys = Object.keys(newValues);
    if (keys.length > 0) {
      // Trigger calculation logic based on the first found value to ensure consistency
      const primaryKey = keys[0];
      const val = parseFloat(newValues[primaryKey]);
      if (!isNaN(val)) {
        const calculated = calculateGeometry(shape, primaryKey, val, newValues);
        setValues(calculated);
        return;
      }
    }
    setValues(newValues);
  }, []);

  const primaryValue = useMemo(() => {
    const keys = ['radius', 'side', 'width', 'length', 'base_side', 'radius_outer', 'arm_width', 'm'];
    for (const k of keys) {
      if (values[k]) return parseFloat(values[k]);
    }
    return 0;
  }, [values]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 flex flex-col items-center">
      
      <header className="mb-6 text-center max-w-4xl flex flex-col items-center w-full">
        <div className="w-full flex justify-end absolute top-4 right-4 gap-2">
            <button 
                onClick={() => setLang('es')} 
                className={`px-3 py-1 rounded-md text-sm font-bold ${lang === 'es' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400'}`}
            >ES</button>
            <button 
                onClick={() => setLang('en')} 
                className={`px-3 py-1 rounded-md text-sm font-bold ${lang === 'en' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400'}`}
            >EN</button>
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3 mt-4">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
            {t.title}
          </span>
        </h1>
        <p className="text-slate-400 mb-6">{t.subtitle}</p>

        {/* Live Assistant, Vision & Unit Selector */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
            <div className="flex gap-2">
                <LiveAssistant 
                    shape={currentShape} 
                    values={values} 
                    lang={lang} 
                    onChangeShape={(s) => { setCurrentShape(s); setValues({}); }}
                    onUpdateValues={handleUpdate}
                />
                <VisionCapture onShapeDetected={handleVisionUpdate} lang={lang} />
            </div>
            
            {/* Unit selector only relevant for geometric shapes, not converters */}
            {!currentShape.includes('converter') && (
              <div className="inline-flex bg-slate-800 p-1 rounded-xl border border-slate-700 shadow-sm">
                  {['cm', 'm', 'mm', 'in', 'ft'].map((u) => (
                      <button
                      key={u}
                      onClick={() => setUnit(u)}
                      className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                          unit === u
                          ? 'bg-slate-700 text-cyan-400 shadow-sm border border-slate-600'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                      }`}
                      >
                      {u}
                      </button>
                  ))}
              </div>
            )}
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-2 mb-4">
          {CATEGORIES.map(cat => (
             <button
               key={cat.id}
               onClick={() => setActiveCategory(cat.id)}
               className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                 activeCategory === cat.id ? 'bg-slate-700 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'
               }`}
             >
               {cat.icon}
               <span>{cat.label}</span>
             </button>
          ))}
        </div>

        {/* Shape Selectors */}
        <div className="flex flex-wrap justify-center gap-2 mb-6 w-full max-w-3xl">
          {(Object.values(SHAPES) as ShapeConfig[])
             .filter(s => s.category === activeCategory)
             .map((shape) => (
            <button
              key={shape.id}
              onClick={() => { setCurrentShape(shape.id); setValues({}); }}
              className={`flex items-center space-x-1 px-3 py-2 rounded-lg border transition-all duration-200 text-xs sm:text-sm ${
                currentShape === shape.id
                  ? 'bg-slate-800 border-cyan-500 text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                  : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700 hover:text-slate-300'
              }`}
            >
              <span className="truncate">{shapeLabel(shape.label)}</span>
            </button>
          ))}
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20">
        
        {/* Input Section - Left */}
        <section className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 content-start">
          {SHAPES[currentShape].inputs.map((input) => (
            <InputCard
              key={input.id}
              id={input.id}
              label={labelFor(input.label)}
              value={values[input.id] || ''}
              unit={input.unitSuffix ? (input.unitSuffix === '' ? '' : `${unit}${input.unitSuffix}`) : (currentShape.includes('converter') ? '' : unit)}
              onChange={(val) => handleUpdate(input.id, val)}
              colorClass={input.colorClass}
              icon={input.icon}
            />
          ))}
        </section>

        {/* Visualization & AI & Mirror - Right */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1 min-h-[300px]">
               <Visualizer shape={currentShape} primaryValue={primaryValue} />
            </div>
            <div className="flex-1">
               <AIHelp shapeLabel={shapeLabel(SHAPES[currentShape].label)} values={values} lang={lang} />
            </div>
          </div>
          
          <div className="flex-1">
             <VariationMirror 
              shape={currentShape} 
              category={SHAPES[currentShape].category}
              baseValue={primaryValue} 
              unit={unit} 
              lang={lang}
            />
          </div>
        </section>

      </main>
    </div>
  );
};

export default App;