import React from 'react';
import { ShapeType } from '../types';

interface VisualizerProps {
  shape: ShapeType;
  primaryValue: number; // Used for generic scaling
}

const Visualizer: React.FC<VisualizerProps> = ({ shape, primaryValue }) => {
  const hasValue = !isNaN(primaryValue) && primaryValue > 0;

  // Render logic based on shape
  const renderShape = () => {
    const strokeColor = "#a78bfa";
    const fillColor = "rgba(167, 139, 250, 0.1)";
    const highlight = "#f472b6";

    // --- CONVERTERS ---
    if (shape === 'length_converter' || shape === 'area_converter' || shape === 'volume_converter') {
      return (
        <g>
          {/* Micro scale (Atom) */}
          <circle cx="40" cy="100" r="20" fill="none" stroke={strokeColor} strokeWidth="1" />
          <ellipse cx="40" cy="100" rx="20" ry="6" fill="none" stroke={strokeColor} strokeWidth="1" transform="rotate(45 40 100)" />
          <ellipse cx="40" cy="100" rx="20" ry="6" fill="none" stroke={strokeColor} strokeWidth="1" transform="rotate(-45 40 100)" />
          <circle cx="40" cy="100" r="4" fill={highlight} />

          {/* Macro scale (Galaxy) */}
          <ellipse cx="160" cy="100" rx="30" ry="10" fill="none" stroke={strokeColor} strokeWidth="2" transform="rotate(15 160 100)" />
          <circle cx="160" cy="100" r="5" fill="white" filter="blur(2px)" />
          <path d="M140 90 Q 160 70 180 90" stroke={highlight} fill="none" opacity="0.5" />
          <path d="M140 110 Q 160 130 180 110" stroke={highlight} fill="none" opacity="0.5" />

          {/* Connection */}
          <line x1="70" y1="100" x2="120" y2="100" stroke="white" strokeWidth="1" strokeDasharray="4 2" />
          <path d="M 115 95 L 120 100 L 115 105" stroke="white" fill="none" />
          <path d="M 75 95 L 70 100 L 75 105" stroke="white" fill="none" />
        </g>
      );
    }

    switch (shape) {
      // --- BASIC 2D ---
      case 'circle':
        return <circle cx="100" cy="100" r="80" fill="rgba(6, 182, 212, 0.1)" stroke="#22d3ee" strokeWidth="2" />;
      case 'square':
        return <rect x="50" y="50" width="100" height="100" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;
      case 'rectangle':
        return <rect x="40" y="60" width="120" height="80" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;
      case 'triangle': // Equilateral
        return <polygon points="100,30 170,150 30,150" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;
      case 'oval': // Ellipse
        return <ellipse cx="100" cy="100" rx="80" ry="50" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;
      case 'semicircle':
        return <path d="M 40 100 A 60 60 0 0 1 160 100 L 40 100" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;
      case 'rhombus':
        return <polygon points="100,20 160,100 100,180 40,100" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;
      case 'parallelogram':
        return <polygon points="60,40 160,40 140,160 40,160" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;
      case 'trapezoid':
        return <polygon points="60,40 140,40 170,160 30,160" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;

      // --- POLYGONS ---
      case 'pentagon':
        return <polygon points="100,20 176,75 147,164 53,164 24,75" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;
      case 'hexagon':
        return <polygon points="100,20 170,60 170,140 100,180 30,140 30,60" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;
      case 'heptagon': // Approx
        return <polygon points="100,20 162,50 178,115 143,170 57,170 22,115 38,50" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;
      case 'octagon':
        return <polygon points="60,20 140,20 180,60 180,140 140,180 60,180 20,140 20,60" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;
      case 'nonagon': // Placeholder geom
        return <circle cx="100" cy="100" r="75" fill="none" stroke={strokeColor} strokeWidth="2" strokeDasharray="4 2" />;
      case 'decagon': // Placeholder geom
         return <circle cx="100" cy="100" r="80" fill="none" stroke={strokeColor} strokeWidth="2" strokeDasharray="4 2" />;

      // --- SOLIDS (Wireframes) ---
      case 'sphere':
        return (
          <>
            <circle cx="100" cy="100" r="70" fill={fillColor} stroke={strokeColor} strokeWidth="2" />
            <ellipse cx="100" cy="100" rx="70" ry="20" fill="none" stroke={highlight} strokeWidth="1" strokeDasharray="4 2" />
            <line x1="100" y1="30" x2="100" y2="170" stroke={highlight} strokeWidth="1" strokeDasharray="2 2" />
          </>
        );
      case 'cube':
        return (
          <>
            <rect x="50" y="50" width="80" height="80" fill="none" stroke={strokeColor} strokeWidth="2" />
            <polyline points="50,50 80,20 160,20 160,100 130,130" fill="none" stroke={strokeColor} strokeWidth="2" />
            <line x1="160" y1="20" x2="130" y2="50" stroke={strokeColor} strokeWidth="2" />
            <line x1="130" y1="50" x2="130" y2="130" stroke={strokeColor} strokeWidth="2" />
            <line x1="80" y1="20" x2="130" y2="50" stroke={strokeColor} strokeWidth="1" strokeDasharray="4 4" />
          </>
        );
      case 'cylinder':
        return (
          <>
            <ellipse cx="100" cy="40" rx="60" ry="20" fill={fillColor} stroke={strokeColor} strokeWidth="2" />
            <line x1="40" y1="40" x2="40" y2="160" stroke={strokeColor} strokeWidth="2" />
            <line x1="160" y1="40" x2="160" y2="160" stroke={strokeColor} strokeWidth="2" />
            <ellipse cx="100" cy="160" rx="60" ry="20" fill={fillColor} stroke={strokeColor} strokeWidth="2" />
          </>
        );
      case 'cone':
        return (
          <>
            <ellipse cx="100" cy="160" rx="70" ry="20" fill={fillColor} stroke={strokeColor} strokeWidth="2" />
            <line x1="30" y1="160" x2="100" y2="20" stroke={strokeColor} strokeWidth="2" />
            <line x1="170" y1="160" x2="100" y2="20" stroke={strokeColor} strokeWidth="2" />
          </>
        );
      case 'pyramid': // Square base
        return (
          <>
            <polygon points="100,20 170,140 120,170 50,140" fill={fillColor} stroke={strokeColor} strokeWidth="2" />
            <line x1="50" y1="140" x2="100" y2="20" stroke={strokeColor} strokeWidth="2" />
            <line x1="170" y1="140" x2="100" y2="20" stroke={strokeColor} strokeWidth="2" />
            <line x1="120" y1="170" x2="100" y2="20" stroke={strokeColor} strokeWidth="2" />
          </>
        );
      case 'prism': // Rectangular
        return (
           <>
            <rect x="40" y="60" width="80" height="100" fill="none" stroke={strokeColor} strokeWidth="2" />
            <polyline points="40,60 70,30 150,30 150,130 120,160" fill="none" stroke={strokeColor} strokeWidth="2" />
            <line x1="150" y1="30" x2="120" y2="60" stroke={strokeColor} strokeWidth="2" />
            <line x1="120" y1="60" x2="120" y2="160" stroke={strokeColor} strokeWidth="2" />
           </>
        );
      
      // --- HYPERSOLIDS (4D Projections - Schlegel Diagrams) ---
      case 'tesseract': // Cube inside a cube
        return (
          <g className="animate-[spin_10s_linear_infinite]" style={{ transformOrigin: '100px 100px' }}>
             {/* Outer Cube */}
             <rect x="30" y="30" width="140" height="140" fill="none" stroke={strokeColor} strokeWidth="2" />
             {/* Inner Cube */}
             <rect x="70" y="70" width="60" height="60" fill={fillColor} stroke={highlight} strokeWidth="2" />
             {/* Connecting Lines */}
             <line x1="30" y1="30" x2="70" y2="70" stroke={strokeColor} strokeWidth="1" strokeDasharray="2 2" />
             <line x1="170" y1="30" x2="130" y2="70" stroke={strokeColor} strokeWidth="1" strokeDasharray="2 2" />
             <line x1="170" y1="170" x2="130" y2="130" stroke={strokeColor} strokeWidth="1" strokeDasharray="2 2" />
             <line x1="30" y1="170" x2="70" y2="130" stroke={strokeColor} strokeWidth="1" strokeDasharray="2 2" />
          </g>
        );
      case 'pentachoron': // Tetrahedron inside tetrahedron
         return (
           <g>
             {/* Outer Tetrahedron */}
             <polygon points="100,10 190,170 10,170" fill="none" stroke={strokeColor} strokeWidth="2" />
             <line x1="100" y1="10" x2="100" y2="120" stroke={strokeColor} strokeWidth="1" />
             <line x1="190" y1="170" x2="100" y2="120" stroke={strokeColor} strokeWidth="1" />
             <line x1="10" y1="170" x2="100" y2="120" stroke={strokeColor} strokeWidth="1" />
             
             {/* Center Point (Apex in 4th dim) */}
             <circle cx="100" cy="120" r="4" fill={highlight} />
           </g>
         );
      case 'hypersphere':
        return (
          <g>
             {/* Simple representation: Dense sphere wireframe */}
             <circle cx="100" cy="100" r="80" fill="rgba(6, 182, 212, 0.05)" stroke={strokeColor} strokeWidth="2" />
             <ellipse cx="100" cy="100" rx="80" ry="20" fill="none" stroke={highlight} strokeWidth="1" />
             <ellipse cx="100" cy="100" rx="20" ry="80" fill="none" stroke={highlight} strokeWidth="1" />
             <circle cx="100" cy="100" r="40" fill="none" stroke={strokeColor} strokeWidth="1" strokeDasharray="4 4" />
             <circle cx="100" cy="100" r="60" fill="none" stroke={strokeColor} strokeWidth="1" opacity="0.5" />
          </g>
        );

      // --- OTHERS ---
      case 'heart':
        return <path d="M100 180 C 20 100, 20 40, 100 80 C 180 40, 180 100, 100 180" fill="rgba(244, 114, 182, 0.2)" stroke="#f472b6" strokeWidth="2" />;
      case 'star':
        return <polygon points="100,20 125,75 185,80 140,120 155,180 100,150 45,180 60,120 15,80 75,75" fill={fillColor} stroke="#fbbf24" strokeWidth="2" />;
      case 'arrow':
        return <polygon points="40,80 120,80 120,50 180,100 120,150 120,120 40,120" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;
      case 'cross':
        return <polygon points="80,20 120,20 120,80 180,80 180,120 120,120 120,180 80,180 80,120 20,120 20,80 80,80" fill={fillColor} stroke={strokeColor} strokeWidth="2" />;

      default:
        return <text x="100" y="100" textAnchor="middle" fill="white">?</text>;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[300px] bg-slate-800/50 rounded-2xl border border-slate-700 p-8 relative overflow-hidden transition-all duration-500">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-slate-950 opacity-50 pointer-events-none" />
      
      {!hasValue ? (
        <div className="text-slate-500 flex flex-col items-center text-center z-10">
          <svg className="w-16 h-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
          <p>Ingresa un valor para visualizar</p>
        </div>
      ) : (
        <svg viewBox="0 0 200 200" className="w-full h-full max-w-[300px] max-h-[300px] z-10 filter drop-shadow-[0_0_15px_rgba(255,255,255,0.1)] transition-all duration-500">
          {renderShape()}
        </svg>
      )}
      
      <div className="absolute bottom-4 left-0 right-0 text-center text-xs text-slate-400">
        {shape === 'tesseract' || shape === 'pentachoron' ? 'Proyección 3D (Diagrama Schlegel)' : 
         shape.includes('converter') ? 'Escala: Nanómetros a Unidades Astronómicas' : 'Visualización simbólica'}
      </div>
    </div>
  );
};

export default Visualizer;