
import React, { useState, useRef } from 'react';
import { NewsShortsData } from '../types';

interface Step2Props {
  data: NewsShortsData;
  onReset: () => void;
}

const Step2Results: React.FC<Step2Props> = ({ data, onReset }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  const decodeBase64 = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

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

  const playNarration = async () => {
    if (!data.audioData) return;

    if (isPlaying) {
      sourceNodeRef.current?.stop();
      setIsPlaying(false);
      return;
    }

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const ctx = audioContextRef.current;
      const audioBytes = decodeBase64(data.audioData);
      const audioBuffer = await decodeAudioData(audioBytes, ctx, 24000, 1);
      
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      
      source.onended = () => {
        setIsPlaying(false);
      };

      source.start(0);
      sourceNodeRef.current = source;
      setIsPlaying(true);
    } catch (error) {
      console.error("Audio playback error:", error);
      alert("나레이션 재생 중 오류가 발생했습니다.");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('스크립트가 클립보드에 복사되었습니다!');
  };

  const downloadScript = () => {
    const element = document.createElement("a");
    const file = new Blob([data.script], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${data.title.replace(/\s+/g, '_')}_스크립트.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const downloadImage = () => {
    const link = document.createElement('a');
    link.href = data.thumbnailUrl;
    link.download = `${data.title.replace(/\s+/g, '_')}_썸네일.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <span className="bg-blue-500 w-2 h-8 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.5)]"></span>
          {data.title}
        </h2>
        <button
          onClick={onReset}
          className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full text-sm border border-slate-700 transition-colors font-bold"
        >
          새 뉴스 제작
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: 9:16 Thumbnail */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="relative w-full max-w-[320px] aspect-[9/16] bg-slate-900 rounded-2xl overflow-hidden border-2 border-slate-700 shadow-[0_0_40px_rgba(0,0,0,0.5)] group">
            <img 
              src={data.thumbnailUrl} 
              alt="전문 뉴스 썸네일" 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none"></div>
          </div>
          <div className="mt-6 flex gap-3 w-full max-w-[320px]">
            <button
              onClick={downloadImage}
              className="flex-1 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40 transition-all active:scale-95 text-lg"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              이미지 다운로드
            </button>
          </div>
        </div>

        {/* Right: Narration Script & TTS */}
        <div className="lg:col-span-7 flex flex-col h-full">
          <div className="flex-1 bg-slate-800/60 rounded-3xl border border-slate-700/50 p-8 flex flex-col backdrop-blur-xl min-h-[480px] shadow-2xl">
            <div className="flex justify-between items-center mb-6 pb-6 border-b border-slate-700/50">
              <div className="flex flex-col">
                <span className="text-xs font-black text-blue-400 uppercase tracking-widest mb-1">AI SCRIPT & VOICE</span>
                <span className="text-lg font-bold text-slate-100">나레이션 및 TTS</span>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={playNarration}
                  disabled={!data.audioData}
                  className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold text-white transition-all border shadow-lg ${
                    isPlaying 
                      ? 'bg-red-500 border-red-400 shadow-red-500/20' 
                      : 'bg-green-600 hover:bg-green-500 border-green-500 shadow-green-500/20'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {isPlaying ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      중지
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                      나레이션 듣기 (TTS)
                    </>
                  )}
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-3 custom-scrollbar mb-6">
              <div className="whitespace-pre-wrap text-slate-100 leading-[1.8] text-xl font-medium font-sans selection:bg-blue-500/30">
                {data.script}
              </div>
            </div>
            
            <div className="mt-auto pt-6 border-t border-slate-700/50 flex justify-between items-center">
              <div className="flex gap-3">
                <button
                  onClick={() => copyToClipboard(data.script)}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-700/80 hover:bg-blue-600 rounded-xl text-sm font-bold text-white transition-all border border-slate-600 hover:border-blue-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                    <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                  </svg>
                  스크립트 복사
                </button>
                <button
                  onClick={downloadScript}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-700/80 hover:bg-slate-600 rounded-xl text-sm font-bold text-white transition-all border border-slate-600"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z" clipRule="evenodd" />
                  </svg>
                  텍스트 저장
                </button>
              </div>
              <div className="flex gap-4 text-[12px] font-bold">
                <div className="flex flex-col">
                  <span className="text-slate-500 uppercase">성우</span>
                  <span className="text-pink-400">여자 아나운서</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-500 uppercase">분량</span>
                  <span className="text-blue-400">약 60초</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Step2Results;
