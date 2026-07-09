import React from 'react';

export type ShapeCategory = 'basic_2d' | 'polygons' | 'solids' | 'hypersolids' | 'converters' | 'others';

export type ShapeType = 
  // Basic 2D
  | 'circle' | 'square' | 'rectangle' | 'triangle' | 'oval' | 'semicircle' 
  | 'trapezoid' | 'parallelogram' | 'rhombus'
  // Polygons
  | 'pentagon' | 'hexagon' | 'heptagon' | 'octagon' | 'nonagon' | 'decagon'
  // Solids (3D)
  | 'sphere' | 'cube' | 'cylinder' | 'cone' | 'pyramid' | 'prism'
  // Hypersolids (4D)
  | 'tesseract' | 'hypersphere' | 'pentachoron'
  // Converters
  | 'length_converter' | 'area_converter' | 'volume_converter'
  // Others
  | 'star' | 'heart' | 'arrow' | 'cross';

export interface GeometryValues {
  [key: string]: string;
}

export interface ShapeConfig {
  id: ShapeType;
  label: string;
  category: ShapeCategory;
  icon?: React.ReactNode;
  inputs: InputDefinition[];
}

export interface InputDefinition {
  id: string;
  label: string;
  unitSuffix?: string; // e.g. "²" for area, "³" for volume
  colorClass: string;
  icon?: React.ReactNode;
  defaultValue?: string; // For things like N sides
}