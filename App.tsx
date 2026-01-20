import React, { useState } from 'react';
import InputScreen from './components/InputScreen';
import GameScreen from './components/GameScreen';
import { generateGameContent } from './services/geminiService';
import { AppState, GameConfig, GameData, GAME_MODE_LABELS } from './types';
import { Loader2, RefreshCcw, PartyPopper } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INPUT);
  const [gameData, setGameData] = useState<GameData | null>(null);
  const [loadingText, setLoadingText] = useState("Đang chuẩn bị...");

  const handleStartGame = async (config: GameConfig) => {
    setAppState(AppState.LOADING);
    setLoadingText(`Đang soạn ${config.questionCount} câu hỏi môn ${config.subject}...`);
    
    // Update loading text based on specific game type
    const gameName = GAME_MODE_LABELS[config.gameType];
    setTimeout(() => setLoadingText(`Đang thiết kế trò chơi: ${gameName}...`), 800);

    try {
      const data = await generateGameContent(config);
      setGameData(data);
      setAppState(AppState.GAME);
    } catch (error) {
      console.error("Error creating game:", error);
      alert("Có lỗi xảy ra, vui lòng thử lại!");
      setAppState(AppState.INPUT);
    }
  };

  const handleVictory = () => {
    setAppState(AppState.VICTORY);
  };

  const resetGame = () => {
    setAppState(AppState.INPUT);
    setGameData(null);
  };

  return (
    <div className="min-h-screen bg-[#E0F7FA] bg-[url('https://www.transparenttextures.com/patterns/notebook.png')] flex flex-col items-center justify-center p-4">
      
      {/* Decorative Background Elements */}
      <div className="fixed top-10 left-10 w-24 h-24 bg-kid-yellow rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="fixed top-10 right-10 w-24 h-24 bg-kid-pink rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="fixed -bottom-8 left-20 w-32 h-32 bg-kid-purple rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

      {appState === AppState.INPUT && (
        <InputScreen onStart={handleStartGame} />
      )}

      {appState === AppState.LOADING && (
        <div className="flex flex-col items-center z-10">
          <Loader2 className="w-16 h-16 text-kid-blue animate-spin mb-4" />
          <p className="text-xl font-comic font-bold text-kid-blue animate-pulse text-center px-4">
            {loadingText}
          </p>
        </div>
      )}

      {appState === AppState.GAME && gameData && (
        <GameScreen 
          gameData={gameData} 
          onVictory={handleVictory} 
          onBack={() => setAppState(AppState.INPUT)}
        />
      )}

      {appState === AppState.VICTORY && gameData && (
        <div className="text-center z-10 bg-white p-10 rounded-3xl shadow-2xl border-4 border-yellow-400 animate-bounce-short">
          <div className="flex justify-center mb-4">
            <PartyPopper className="w-20 h-20 text-yellow-500" />
          </div>
          <h1 className="text-5xl font-extrabold text-kid-pink mb-4 font-comic">
            CHÚC MỪNG!
          </h1>
          <p className="text-2xl text-gray-700 mb-8">
            Bạn đã hoàn thành xuất sắc chủ đề: <br/>
            <span className="font-bold text-kid-purple text-4xl mt-2 block">{gameData.secretPhrase}</span>
          </p>
          <button
            onClick={resetGame}
            className="flex items-center justify-center gap-2 bg-kid-green hover:bg-green-500 text-white font-bold py-3 px-8 rounded-full text-xl shadow-lg transition-transform hover:scale-105 mx-auto"
          >
            <RefreshCcw className="w-6 h-6" />
            Chơi lại nhé?
          </button>
        </div>
      )}
    </div>
  );
};

export default App;