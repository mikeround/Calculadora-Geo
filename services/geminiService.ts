import { GoogleGenAI } from "@google/genai";
import { GEMINI_MODEL } from '../constants';

const ai = new GoogleGenAI({
  apiKey: process.env.API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export const getMathExplanation = async (
  topic: string, 
  shapeName: string,
  currentValues: Record<string, string>
): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key no configurada. Por favor verifica tu entorno.";
  }

  // Format values for the prompt string
  const valuesList = Object.entries(currentValues)
    .map(([key, val]) => `- ${key}: ${val || 'No definido'}`)
    .join('\n');

  const prompt = `
    Actúa como un profesor de matemáticas experto y amigable.
    El usuario está usando una calculadora geométrica para la figura: **${shapeName}**.
    
    Los valores actuales son:
    ${valuesList}

    El usuario pregunta o quiere saber sobre: "${topic}".

    Si el tema es "general", explica brevemente las fórmulas que conectan estas variables para un ${shapeName}.
    Usa formato Markdown simple. Sé conciso pero informativo.
    Si los valores son números válidos, úsalos en tu ejemplo.
  `;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });
    return response.text || "No se pudo generar una explicación.";
  } catch (error) {
    console.error("Error calling Gemini:", error);
    return "Hubo un error al contactar al profesor virtual. Intenta de nuevo más tarde.";
  }
};

export const analyzeShapeFromImage = async (base64Image: string): Promise<{ shapeId: string, values: Record<string, number> } | null> => {
  if (!process.env.API_KEY) return null;

  const validShapes = [
    'circle', 'square', 'rectangle', 'triangle', 'oval', 'semicircle', 
    'trapezoid', 'parallelogram', 'rhombus', 'pentagon', 'hexagon', 
    'heptagon', 'octagon', 'sphere', 'cube', 'cylinder', 'cone', 
    'pyramid', 'prism', 'tesseract', 'hypersphere', 'pentachoron',
    'length_converter'
  ];

  const prompt = `
    You are a geometry expert vision system. Analyze the image provided.
    
    Tasks:
    1. Identify the geometric shape drawn or shown. Match it strictly to one of these IDs: ${validShapes.join(', ')}. 
       If it looks like a conversion chart or distance problem, use 'length_converter'.
       If it looks like a 4D projection (cube within cube), use 'tesseract'.
    2. Extract any handwritten or printed numbers near dimensions.
       - If you see a number near a radius line, map it to 'radius'.
       - If near a side, map to 'side'.
       - If generic, map to the primary dimension of that shape.
    3. If no numbers are found, estimate a reasonable default (e.g., 10).
    
    Output ONLY valid JSON in this format, no markdown blocks:
    {
      "shapeId": "string",
      "values": { "dimension_name": number }
    }
  `;

  try {
    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Image
      }
    };

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL, 
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text;
    if (!text) return null;

    // Clean potential markdown just in case, though responseMimeType helps
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);

  } catch (error) {
    console.error("Error analyzing image:", error);
    return null;
  }
};