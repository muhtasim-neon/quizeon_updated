
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

const SenseiLive: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<string[]>([]);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Fix: Manual base64 decoding as per guidelines
  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  // Fix: Manual base64 encoding as per guidelines
  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  // Fix: Manual raw PCM audio decoding as per guidelines
  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const startSession = async () => {
    setError(null);
    try {
      // Fix: Use process.env.API_KEY directly as per guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasMic = devices.some(device => device.kind === 'audioinput');
      
      if (!hasMic) {
        throw new Error("No microphone detected. Please plug in a microphone or check your system settings.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          systemInstruction: "You are a friendly Japanese Sensei. Help the student practice conversational N5 Japanese. Keep it encouraging.",
          outputAudioTranscription: {},
          inputAudioTranscription: {}
        },
        callbacks: {
          onopen: () => {
            setIsActive(true);
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              
              const base64 = encode(new Uint8Array(int16.buffer));
              // Fix: CRITICAL - Use sessionPromise resolves to send realtime input and avoid stale variable references
              sessionPromise.then(s => s.sendRealtimeInput({ 
                media: { data: base64, mimeType: 'audio/pcm;rate=16000' } 
              }));
            };
            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            if (msg.serverContent?.outputTranscription) {
              setTranscription(prev => [...prev.slice(-5), `Sensei: ${msg.serverContent!.outputTranscription!.text}`]);
            }
            if (msg.serverContent?.inputTranscription) {
              setTranscription(prev => [...prev.slice(-5), `You: ${msg.serverContent!.inputTranscription!.text}`]);
            }

            // Fix: Handle interruption - stop all current audio sources when model is interrupted
            if (msg.serverContent?.interrupted) {
              for (const source of sourcesRef.current.values()) {
                try { source.stop(); } catch(e) {}
              }
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }

            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && audioContextRef.current) {
              const buffer = await decodeAudioData(decode(audioData), audioContextRef.current, 24000, 1);
              const source = audioContextRef.current.createBufferSource();
              source.buffer = buffer;
              source.connect(audioContextRef.current.destination);
              
              // Fix: Schedule audio to play at nextStartTime for gapless playback according to guidelines
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioContextRef.current.currentTime);
              
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
              });
              
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }
          },
          onclose: () => setIsActive(false),
          onerror: (e) => {
            console.error(e);
            setError("Live connection error occurred.");
          }
        }
      });
      
      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Microphone access denied or device not found.");
      setIsActive(false);
    }
  };

  const stopSession = () => {
    sessionRef.current?.close();
    setIsActive(false);
  };

  return (
    <div className="space-y-8 animate-slide-up">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black uppercase tracking-tighter">AI SENSEI LIVE</h2>
          <p className="text-slate-400">Speak naturally. Practice fluency with real-time feedback.</p>
        </div>
        {!isActive ? (
          <button onClick={startSession} className="px-8 py-4 bg-blue-600 rounded-2xl font-black shadow-xl shadow-blue-600/20 hover:scale-105 transition-all">
            START SESSION
          </button>
        ) : (
          <button onClick={stopSession} className="px-8 py-4 bg-rose-600 rounded-2xl font-black shadow-xl shadow-rose-600/20 hover:scale-105 transition-all">
            END SESSION
          </button>
        )}
      </div>

      {error && (
        <div className="p-6 bg-rose-500/10 border border-rose-500/20 rounded-3xl flex items-center gap-4 text-rose-500">
          <i className="fas fa-exclamation-triangle text-2xl"></i>
          <p className="font-bold">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[500px]">
        <div className="glass-panel rounded-[3rem] p-12 flex flex-col items-center justify-center relative overflow-hidden group">
          <div className={`absolute inset-0 bg-blue-600/5 transition-opacity duration-1000 ${isActive ? 'opacity-100' : 'opacity-0'}`} />
          
          <div className="relative z-10 text-center">
            <div className={`w-32 h-32 rounded-full bg-blue-600/20 flex items-center justify-center mb-8 mx-auto border-4 border-blue-500/30 ${isActive ? 'animate-pulse' : ''}`}>
              <i className={`fas fa-microphone-lines text-5xl ${isActive ? 'text-blue-500' : 'text-slate-700'}`}></i>
            </div>
            <h3 className="text-2xl font-bold mb-2">{isActive ? 'Sensei is listening...' : 'Microphone Ready'}</h3>
            <p className="text-slate-500 max-w-xs mx-auto text-sm">Use a headset for the best experience. Say "Konnichiwa" to begin.</p>
          </div>

          {isActive && (
            <div className="absolute bottom-12 flex gap-1 items-end h-12">
              {[...Array(20)].map((_, i) => (
                <div key={i} className="w-1 bg-blue-500/50 rounded-full animate-bounce" style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.05}s` }} />
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-[3rem] p-8 flex flex-col">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-6">Conversation History</h4>
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {transcription.length === 0 && <p className="text-slate-600 italic">Listening for voice input...</p>}
            {transcription.map((line, i) => (
              <div key={i} className={`p-4 rounded-2xl text-sm ${line.startsWith('You') ? 'bg-white/5 ml-8 text-blue-300' : 'bg-blue-600/10 mr-8 border border-blue-500/10'}`}>
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SenseiLive;
