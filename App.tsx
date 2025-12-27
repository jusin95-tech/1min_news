
import React, { useState } from 'react';
import Step1LinkInput from './components/Step1LinkInput';
import Step2Results from './components/Step2Results';
import { generateNewsContent } from './services/geminiService';
import { AppStep, NewsShortsData } from './types';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.INPUT);
  const [results, setResults] = useState<NewsShortsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUrlSubmit = async (url: string) => {
    setStep(AppStep.LOADING);
    setError(null);
    try {
      const data = await generateNewsContent(url);
      setResults(data);
      setStep(AppStep.RESULT);
    } catch (err: any) {
      console.error(err);
      setError('뉴스 생성 중 오류가 발생했습니다. URL이 올바른지 확인해주세요.');
      setStep(AppStep.INPUT);
    }
  };

  const handleReset = () => {
    setStep(AppStep.INPUT);
    setResults(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col font-sans">
      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full"></div>
      </div>

      {/* Navigation / Header */}
      <header className="relative z-10 border-b border-slate-800/50 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={handleReset}>
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center font-bold text-white group-hover:rotate-12 transition-transform">
              N
            </div>
            <span className="font-bold text-xl tracking-tight hidden sm:inline">쇼츠뉴스 AI</span>
          </div>
          <div className="flex gap-4 items-center">
            <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/30 tracking-widest uppercase">Beta Service</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col">
        {step === AppStep.INPUT && (
          <div className="px-4 py-12">
            <Step1LinkInput onSubmit={handleUrlSubmit} />
            {error && (
              <div className="max-w-2xl mx-auto mt-6 p-4 bg-red-900/20 border border-red-500/40 text-red-200 rounded-2xl text-center text-sm">
                ⚠️ {error}
              </div>
            )}
          </div>
        )}

        {step === AppStep.LOADING && (
          <div className="flex-1 flex flex-col items-center justify-center space-y-10 px-4">
            <div className="relative w-28 h-28">
              <div className="absolute inset-0 border-4 border-blue-500/10 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
              <div className="absolute inset-4 border-2 border-indigo-500/20 rounded-full"></div>
              <div className="absolute inset-4 border-2 border-b-indigo-500 rounded-full animate-spin-reverse animate-[spin_1.5s_linear_infinite_reverse]"></div>
            </div>
            <div className="text-center">
              <h3 className="text-3xl font-bold mb-4 tracking-tight">AI 뉴스 제작 중...</h3>
              <div className="flex flex-col gap-2 text-slate-400 text-base font-medium">
                <p className="animate-pulse">비디오 내용을 분석하고 있습니다...</p>
                <p className="animate-pulse delay-150">주목도 높은 스크립트를 작성 중입니다...</p>
                <p className="animate-pulse delay-300">세로형 뉴스 썸네일을 생성 중입니다 (9:16)...</p>
              </div>
            </div>
          </div>
        )}

        {step === AppStep.RESULT && results && (
          <Step2Results data={results} onReset={handleReset} />
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-10 border-t border-slate-800/50 text-center text-slate-600 text-xs">
        <p>© {new Date().getFullYear()} 쇼츠뉴스 AI. 모든 권리 보유. Powered by Gemini 3.</p>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #475569;
        }
      `}</style>
    </div>
  );
};

export default App;
