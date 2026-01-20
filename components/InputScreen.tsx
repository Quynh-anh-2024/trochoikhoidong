import React, { useState, useEffect, useMemo } from 'react';
import { GameConfig, Subject, GameType, GAME_MODE_LABELS } from '../types';
import { Puzzle, Grid3x3, Edit3, CheckSquare, Settings, Save, CheckCircle, AlertTriangle, X } from 'lucide-react';
import { checkApiKey } from '../services/geminiService';

interface InputScreenProps {
  onStart: (config: GameConfig) => void;
}

const InputScreen: React.FC<InputScreenProps> = ({ onStart }) => {
  const [grade, setGrade] = useState<number>(1);
  const [subject, setSubject] = useState<Subject>(Subject.MATH);
  const [gameType, setGameType] = useState<GameType>(GameType.PUZZLE);
  const [topic, setTopic] = useState<string>('');
  const [questionCount, setQuestionCount] = useState<number>(4);
  const [error, setError] = useState<string>('');

  // Settings Modal State
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [keyStatus, setKeyStatus] = useState<'none' | 'checking' | 'valid' | 'invalid'>('none');

  useEffect(() => {
    const savedKey = localStorage.getItem('GEMINI_API_KEY');
    if (savedKey) setApiKey(savedKey);
  }, []);

  // Filter available subjects based on Grade
  const availableSubjects = useMemo(() => {
    // Lớp 1, 2
    if (grade === 1 || grade === 2) {
      return [
        Subject.MATH,
        Subject.VIETNAMESE,
        Subject.ETHICS,
        Subject.NATURE_SOCIETY,
        Subject.MUSIC,
        Subject.FINE_ARTS,
        Subject.ACTIVITY
      ];
    }
    
    // Lớp 3
    if (grade === 3) {
      return [
        Subject.MATH,
        Subject.VIETNAMESE,
        Subject.ETHICS,
        Subject.NATURE_SOCIETY,
        Subject.MUSIC,
        Subject.FINE_ARTS,
        Subject.ACTIVITY,
        Subject.IT,
        Subject.TECH
      ];
    }

    // Lớp 4, 5
    if (grade === 4 || grade === 5) {
      return [
        Subject.MATH,
        Subject.VIETNAMESE,
        Subject.ETHICS,
        Subject.SCIENCE,
        Subject.HISTORY_GEOG,
        Subject.MUSIC,
        Subject.FINE_ARTS,
        Subject.ACTIVITY,
        Subject.IT,
        Subject.TECH
      ];
    }

    // Fallback
    return Object.values(Subject);
  }, [grade]);

  // Reset subject if it's not available in the new grade
  useEffect(() => {
    if (!availableSubjects.includes(subject)) {
      setSubject(availableSubjects[0]);
    }
  }, [grade, availableSubjects, subject]);

  const handleSubmit = () => {
    if (!topic.trim()) {
      setError('Vui lòng nhập tên bài học!');
      return;
    }
    onStart({ grade, subject, topic, gameType, questionCount });
  };

  const saveApiKey = () => {
    localStorage.setItem('GEMINI_API_KEY', apiKey);
    setKeyStatus('none');
    alert("Đã lưu API Key!");
  };

  const testApiKey = async () => {
    if (!apiKey) return;
    setKeyStatus('checking');
    const isValid = await checkApiKey(apiKey);
    setKeyStatus(isValid ? 'valid' : 'invalid');
  };

  const getIcon = (type: GameType) => {
    switch(type) {
      case GameType.PUZZLE: return <Puzzle className="w-5 h-5 mb-1" />;
      case GameType.MATCHING: return <Grid3x3 className="w-5 h-5 mb-1" />;
      case GameType.FILL_IN: return <Edit3 className="w-5 h-5 mb-1" />;
      case GameType.QUIZ: return <CheckSquare className="w-5 h-5 mb-1" />;
    }
  };

  const availableCounts = gameType === GameType.PUZZLE ? [4] : [4, 6, 8, 10];

  return (
    <div className="bg-white p-6 rounded-3xl shadow-xl max-w-lg w-full border-4 border-kid-blue relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-4 bg-kid-blue"></div>
      
      {/* Header with Settings Button */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold text-kid-purple font-comic flex-1 text-center pl-8">
           Tạo Game
        </h1>
        <button 
          onClick={() => setShowSettings(true)}
          className="p-2 text-gray-400 hover:text-kid-blue transition-colors"
          title="Cài đặt API Key"
        >
          <Settings className="w-6 h-6" />
        </button>
      </div>

      <div className="space-y-4">
        {/* Grade Selection */}
        <div>
          <label className="block text-gray-700 font-bold mb-2">Chọn Lớp:</label>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((g) => (
              <button
                key={g}
                onClick={() => setGrade(g)}
                className={`py-2 rounded-xl font-bold transition-all ${
                  grade === g
                    ? 'bg-kid-pink text-white transform scale-110 shadow-lg'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Game Type Selection */}
        <div>
           <label className="block text-gray-700 font-bold mb-2">Chọn Loại Game:</label>
           <div className="grid grid-cols-2 gap-3">
              {Object.values(GameType).map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setGameType(type);
                    if (type === GameType.PUZZLE) setQuestionCount(4);
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                    gameType === type
                      ? 'border-kid-blue bg-blue-50 text-kid-blue shadow-md scale-105'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  {getIcon(type)}
                  <span className="font-bold text-sm">{GAME_MODE_LABELS[type]}</span>
                </button>
              ))}
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Subject Selection */}
          <div>
            <label className="block text-gray-700 font-bold mb-2">Chọn Môn:</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as Subject)}
              className="w-full p-3 rounded-xl border-2 border-gray-300 focus:border-kid-green focus:outline-none bg-white text-lg"
            >
              {availableSubjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Question Count Selection */}
          <div>
             <label className="block text-gray-700 font-bold mb-2">Số lượng:</label>
             <div className="flex gap-2">
               {availableCounts.map(c => (
                 <button
                   key={c}
                   onClick={() => setQuestionCount(c)}
                   className={`flex-1 py-3 rounded-xl border-2 font-bold ${
                     questionCount === c 
                     ? 'bg-kid-yellow border-kid-yellow text-white shadow-md' 
                     : 'border-gray-200 text-gray-500'
                   }`}
                 >
                   {c}
                 </button>
               ))}
             </div>
          </div>
        </div>

        {/* Topic Input */}
        <div>
          <label className="block text-gray-700 font-bold mb-2">Chủ đề bài học:</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              setError('');
            }}
            placeholder="VD: Phép cộng, Con vật, Từ chỉ đặc điểm..."
            className="w-full p-3 rounded-xl border-2 border-gray-300 focus:border-kid-yellow focus:ring-2 focus:ring-kid-yellow focus:outline-none text-lg"
          />
        </div>

        {error && <p className="text-red-500 text-sm font-bold text-center">{error}</p>}

        <button
          onClick={handleSubmit}
          className="w-full bg-kid-green hover:bg-green-500 text-white font-bold py-4 rounded-2xl text-xl shadow-[0_6px_0_rgb(6,160,110)] active:shadow-[0_2px_0_rgb(6,160,110)] active:translate-y-1 transition-all mt-2 font-comic"
        >
          🚀 Tạo Game Ngay!
        </button>
      </div>

      {/* API Key Modal */}
      {showSettings && (
        <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-50 p-6 flex flex-col animate-in fade-in slide-in-from-bottom-10">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">🔑 Cài đặt API Key</h2>
            <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-gray-100 rounded-full">
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>
          
          <div className="flex-1 space-y-4">
            <p className="text-gray-600 text-sm">
              Để AI hoạt động, bạn cần có API Key từ Google (Miễn phí).
            </p>
            <a 
              href="https://aistudio.google.com/app/apikey" 
              target="_blank" 
              rel="noopener noreferrer"
              className="block bg-blue-50 border border-blue-200 text-blue-600 p-3 rounded-lg text-center font-bold hover:bg-blue-100 transition-colors"
            >
              👉 Lấy API Key tại đây
            </a>

            <div>
              <label className="block text-gray-700 font-bold mb-2">Nhập API Key của bạn:</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setKeyStatus('none');
                }}
                className="w-full p-3 rounded-xl border-2 border-gray-300 focus:border-kid-blue focus:outline-none"
                placeholder="AIzaSy..."
              />
            </div>

            <div className="flex gap-3">
              <button 
                onClick={saveApiKey}
                className="flex-1 bg-gray-800 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-900"
              >
                <Save className="w-4 h-4" /> Lưu
              </button>
              <button 
                onClick={testApiKey}
                disabled={keyStatus === 'checking' || !apiKey}
                className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 border-2 
                  ${keyStatus === 'valid' ? 'bg-green-50 border-green-500 text-green-700' : ''}
                  ${keyStatus === 'invalid' ? 'bg-red-50 border-red-500 text-red-700' : ''}
                  ${keyStatus === 'none' || keyStatus === 'checking' ? 'border-gray-300 text-gray-600 hover:bg-gray-50' : ''}
                `}
              >
                {keyStatus === 'checking' ? 'Đang thử...' : 'Kiểm tra'}
                {keyStatus === 'valid' && <CheckCircle className="w-4 h-4" />}
                {keyStatus === 'invalid' && <AlertTriangle className="w-4 h-4" />}
              </button>
            </div>

            {keyStatus === 'valid' && <p className="text-green-600 text-center font-bold text-sm">Key hoạt động tốt!</p>}
            {keyStatus === 'invalid' && <p className="text-red-500 text-center font-bold text-sm">Key không đúng hoặc lỗi mạng.</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default InputScreen;