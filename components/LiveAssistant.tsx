import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, FunctionDeclaration, Type } from '@google/genai';
import { GeometryValues, ShapeType } from '../types';
import { Language, translations } from '../translations';

interface LiveAssistantProps {
  shape: ShapeType;
  values: GeometryValues;
  lang: Language;
  onChangeShape: (shape: ShapeType) => void;
  onUpdateValues: (field: string, value: string) => void;
}

const LiveAssistant: React.FC<LiveAssistantProps> = ({ shape, values, lang, onChangeShape, onUpdateValues }) => {
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState(0);

  // Audio Contexts & State
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  
  // Playback State
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  // Session Management
  const sessionPromiseRef = useRef<Promise<any> | null>(null);

  const t = translations[lang].ai;

  // Tools Definition
  const tools: FunctionDeclaration[] = [
    {
      name: 'changeShape',
      description: 'Change the current geometric shape or converter being analyzed. Use this when the user asks to switch to a circle, square, tesseract, OR a converter (length, area, volume).',
      parameters: {
        type: Type.OBJECT,
        properties: {
          shapeId: {
            type: Type.STRING,
            description: 'The unique ID of the shape. Options: circle, square, rectangle, triangle, oval, rhombus, parallelogram, trapezoid, semicircle, pentagon, hexagon, sphere, cube, cylinder, cone, pyramid, tesseract, hypersphere, pentachoron, length_converter, area_converter, volume_converter.',
          },
        },
        required: ['shapeId'],
      },
    },
    {
      name: 'updateDimension',
      description: 'Update a specific dimension of the current shape. Use this when the user says "set radius to 5" or "set nanometers to 100".',
      parameters: {
        type: Type.OBJECT,
        properties: {
          field: {
            type: Type.STRING,
            description: 'The dimension to change (e.g., radius, side, nm, km, au, ly, pc).',
          },
          value: {
            type: Type.NUMBER,
            description: 'The numeric value to set.',
          },
        },
        required: ['field', 'value'],
      },
    }
  ];

  const stop = async () => {
    // 1. Close Session
    if (sessionPromiseRef.current) {
      try {
        const session = await sessionPromiseRef.current;
        session.close();
      } catch (e) {
        console.warn("Error closing session", e);
      }
      sessionPromiseRef.current = null;
    }

    // 2. Stop Microphone Stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    // 3. Disconnect Audio Nodes
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }

    // 4. Close Audio Contexts safely
    if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
      inputAudioContextRef.current.close();
    }
    inputAudioContextRef.current = null;

    if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
      outputAudioContextRef.current.close();
    }
    outputAudioContextRef.current = null;

    // 5. Reset State
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setIsActive(false);
    setVolume(0);
  };

  const start = async () => {
    try {
      setError(null);
      
      const apiKey = process.env.API_KEY;
      if (!apiKey) throw new Error("No API Key");

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      
      // Initialize Audio Contexts
      // Input: 16kHz for Gemini
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      // Output: 24kHz from Gemini
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Microphone API not supported or blocked by browser security (e.g. iframe permissions)");
      }

      // Get Microphone Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const contextStr = `User is looking at a ${shape}. Current values: ${JSON.stringify(values)}.`;
      const sysInstruction = `You are a helpful geometry and physics tutor. Speak in ${lang === 'es' ? 'Spanish' : 'English'}. 
      You have access to TOOLS to control the app. 
      IF the user asks to change the shape, converter, or set a value, USE THE TOOLS immediately. 
      Do not just say you will do it, actually call the function.
      Context: ${contextStr}`;

      // Connect to Live API
      const sessionPromise = ai.live.connect({
        model: 'gemini-3.1-flash-live-preview',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: sysInstruction,
          tools: [{ functionDeclarations: tools }],
        },
        callbacks: {
          onopen: () => {
            // Setup Audio Processing Loop
            if (!inputAudioContextRef.current || !streamRef.current) return;

            const source = inputAudioContextRef.current.createMediaStreamSource(streamRef.current);
            const processor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              
              // Visualization
              let sum = 0;
              for(let i=0; i<inputData.length; i+=10) sum += Math.abs(inputData[i]);
              setVolume(Math.min(100, (sum / (inputData.length/10)) * 500));

              // PCM Conversion & Send
              const pcmData = floatTo16BitPCM(inputData);
              const b64 = base64Encode(pcmData);

              sessionPromise.then((session) => {
                session.sendRealtimeInput({
                  audio: {
                    mimeType: 'audio/pcm;rate=16000',
                    data: b64
                  }
                });
              });
            };

            source.connect(processor);
            processor.connect(inputAudioContextRef.current.destination);
            
            sourceRef.current = source;
            processorRef.current = processor;
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Tool Calls (Function Calling)
            if (message.toolCall) {
              const session = await sessionPromise;
              for (const fc of message.toolCall.functionCalls) {
                try {
                  let result = { success: true };
                  if (fc.name === 'changeShape') {
                    const newShape = fc.args.shapeId as ShapeType;
                    onChangeShape(newShape);
                    console.log('AI Changed Shape:', newShape);
                  } else if (fc.name === 'updateDimension') {
                    const field = fc.args.field as string;
                    const val = String(fc.args.value);
                    onUpdateValues(field, val);
                    console.log('AI Updated Value:', field, val);
                  }

                  // Send Response back to AI
                  session.sendToolResponse({
                    functionResponses: [
                      {
                        id: fc.id,
                        name: fc.name,
                        response: { result: "Action executed successfully. The screen has been updated." }
                      }
                    ]
                  });
                } catch (err) {
                   console.error("Tool execution failed", err);
                }
              }
            }

            // Handle Audio Data
            const outputCtx = outputAudioContextRef.current;
            if (outputCtx) {
                const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                if (base64Audio) {
                    try {
                        const audioBuffer = await decodeAudioData(base64Audio, outputCtx);
                        
                        const src = outputCtx.createBufferSource();
                        src.buffer = audioBuffer;
                        src.connect(outputCtx.destination);
                        
                        src.onended = () => {
                            sourcesRef.current.delete(src);
                        };
                        
                        // Gapless scheduling
                        const now = outputCtx.currentTime;
                        let startTime = nextStartTimeRef.current;
                        if (startTime < now) startTime = now;

                        src.start(startTime);
                        nextStartTimeRef.current = startTime + audioBuffer.duration;
                        sourcesRef.current.add(src);
                    } catch (err) {
                        console.error("Audio decoding error", err);
                    }
                }
            }

            // Handle Interruption
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => {
                try { s.stop(); } catch(e) {}
              });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onclose: () => {
            console.log("Session closed");
            setIsActive(false);
          },
          onerror: (err) => {
            console.error("Session error", err);
            setError(t.error);
            stop();
          }
        }
      });
      
      sessionPromiseRef.current = sessionPromise;
      setIsActive(true);

    } catch (e: any) {
      console.error("LiveAssistant start error:", e);
      if (e.name === 'NotFoundError' || e.message?.includes('Requested device not found') || e.message?.includes('devices not found')) {
        setError(lang === 'es' ? 'No se detectó ningún micrófono. Conéctalo e inténtalo de nuevo.' : 'No microphone detected. Please connect one and try again.');
      } else if (e.name === 'NotAllowedError' || e.message?.includes('Permission denied')) {
        setError(lang === 'es' ? 'Permiso de micrófono denegado. Permite el acceso en tu navegador.' : 'Microphone permission denied. Please enable it in your browser settings.');
      } else if (e.message?.includes('Microphone API not supported')) {
        setError(lang === 'es' ? 'La API de micrófono no está disponible en este navegador.' : 'Microphone API is not supported in this browser.');
      } else {
        setError(t.error || 'Connection Error');
      }
      setIsActive(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stop();
    };
  }, []);

  return (
    <div className="flex items-center space-x-4">
       {error && <span className="text-red-400 text-xs">{error}</span>}
       <button
         onClick={isActive ? stop : start}
         className={`relative flex items-center space-x-2 px-4 py-2 rounded-full font-bold transition-all ${
            isActive 
            ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
            : 'bg-cyan-500 hover:bg-cyan-400 text-slate-900'
         }`}
       >
         {isActive ? (
             <>
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
                <span>{t.live_stop}</span>
             </>
         ) : (
             <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
                <span>{t.live_start}</span>
             </>
         )}
         
         {isActive && (
            <div 
                className="absolute bottom-0 left-0 h-1 bg-red-400 transition-all duration-75 ease-out rounded-full opacity-50"
                style={{ width: `${volume}%` }}
            />
         )}
       </button>
    </div>
  );
};

// --- Helpers ---

function floatTo16BitPCM(float32Array: Float32Array): Uint8Array {
  const buffer = new ArrayBuffer(float32Array.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32Array.length; i++) {
    let s = Math.max(-1, Math.min(1, float32Array[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  return new Uint8Array(buffer);
}

function base64Encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(base64: string, ctx: AudioContext): Promise<AudioBuffer> {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  const dataInt16 = new Int16Array(bytes.buffer);
  // Gemini output is 24kHz mono (usually)
  const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
  const channelData = buffer.getChannelData(0);
  
  for (let i = 0; i < dataInt16.length; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
}

export default LiveAssistant;