
import React, { useState } from 'react';

interface Step1Props {
  onSubmit: (url: string) => void;
}

const Step1LinkInput: React.FC<Step1Props> = ({ onSubmit }) => {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onSubmit(url);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-20 p-8 bg-slate-800/50 rounded-3xl border border-slate-700 backdrop-blur-xl shadow-2xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent mb-4">
          유튜브 뉴스 쇼츠 제작기
        </h1>
        <p className="text-slate-400 text-lg">
          유튜브 링크만 붙여넣으세요. AI가 1분 뉴스 스크립트와 세로형 썸네일을 자동으로 생성합니다.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="url" className="block text-sm font-medium text-slate-300 mb-2">
            유튜브 영상 URL
          </label>
          <input
            type="url"
            id="url"
            placeholder="https://www.youtube.com/watch?v=..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full px-5 py-4 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-white placeholder-slate-600"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/20 transform hover:-translate-y-0.5 transition-all duration-200 text-lg"
        >
          다음 단계 (에셋 생성하기)
        </button>
      </form>

      <div className="mt-8 grid grid-cols-3 gap-4 text-center text-[10px] text-slate-500 uppercase tracking-tighter font-semibold">
        <div className="flex flex-col gap-1">
          <span className="text-blue-500 text-lg">01</span>
          <span>URL 분석</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-blue-500 text-lg">02</span>
          <span>AI 스크립트 작성</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-blue-500 text-lg">03</span>
          <span>썸네일 생성</span>
        </div>
      </div>
    </div>
  );
};

export default Step1LinkInput;
