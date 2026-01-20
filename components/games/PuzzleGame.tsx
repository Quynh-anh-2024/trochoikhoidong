import React, { useState, useEffect } from 'react';
import { GameData, Question, GameType } from '../../types';
import { Star, CheckCircle, XCircle, Music } from 'lucide-react';

interface PuzzleGameProps {
  data: Extract<GameData, { type: GameType.PUZZLE }>;
  onVictory: () => void;
  onBack: () => void;
}

const PuzzleGame: React.FC<PuzzleGameProps> = ({ data, onVictory, onBack }) => {
  const [solvedIndices, setSolvedIndices] = useState<number[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  // Generate image URL based on the AI's query
  const bgImageUrl = data.mediaConfig.intro_image_query 
    ? `https://image.pollinations.ai/prompt/${encodeURIComponent(data.mediaConfig.intro_image_query)}?nologo=true`
    : null;

  useEffect(() => {
    if (solvedIndices.length === 4) {
      setTimeout(onVictory, 2000);
    }
  }, [solvedIndices, onVictory]);

  const handlePieceClick = (index: number) => {
    if (solvedIndices.includes(index)) return;
    setCurrentQuestion(data.questions[index]);
    setFeedback(null);
  };

  const handleAnswer = (optionIndex: number) => {
    if (!currentQuestion) return;
    if (optionIndex === currentQuestion.correctIndex) {
      setFeedback('correct');
      setTimeout(() => {
        setSolvedIndices((prev) => [...prev, currentQuestion.id]);
        setCurrentQuestion(null);
        setFeedback(null);
      }, 1000);
    } else {
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 1000);
    }
  };

  const pieceColors = ['bg-kid-pink', 'bg-kid-yellow', 'bg-kid-green', 'bg-kid-blue'];

  return (
    <div className="w-full max-w-4xl flex flex-col items-center">
      {/* Header & Media Info */}
      <div className="w-full flex justify-between items-center mb-6 px-4">
        <button onClick={onBack} className="bg-white text-gray-500 px-4 py-2 rounded-full font-bold shadow-md hover:bg-gray-100">
          ⬅ Quay lại
        </button>
        
        <div className="flex gap-2">
           <div className="bg-white px-4 py-2 rounded-full shadow-md flex items-center gap-2 text-kid-blue">
             <Music className="w-4 h-4" />
             <span className="text-xs font-bold uppercase">{data.mediaConfig.bg_music_mood}</span>
           </div>
           <div className="bg-white px-6 py-2 rounded-full shadow-md">
            <span className="font-comic text-xl font-bold text-kid-purple">⭐ {solvedIndices.length}/4</span>
          </div>
        </div>
      </div>

      <div className="relative w-full max-w-md aspect-square bg-white rounded-3xl shadow-2xl overflow-hidden border-8 border-white">
        {/* Hidden Layer with Dynamic Image */}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 overflow-hidden">
           {bgImageUrl && (
             <img 
               src={bgImageUrl} 
               alt="Secret Reward" 
               className="absolute inset-0 w-full h-full object-cover opacity-90"
             />
           )}
           <div className="relative z-10 bg-black/40 p-4 rounded-xl backdrop-blur-sm text-center">
              <h3 className="text-white text-xl font-bold mb-1 opacity-90 uppercase tracking-widest">Từ khóa</h3>
              <h1 className="text-white text-3xl md:text-4xl font-extrabold font-comic shadow-black drop-shadow-md">
                {data.secretPhrase}
              </h1>
           </div>
        </div>

        {/* Puzzle Grid */}
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
          {[0, 1, 2, 3].map((index) => {
            const isSolved = solvedIndices.includes(index);
            return (
              <div
                key={index}
                onClick={() => handlePieceClick(index)}
                className={`
                  relative border-2 border-white cursor-pointer transition-all duration-700 transform origin-center
                  flex items-center justify-center group
                  ${isSolved ? 'opacity-0 pointer-events-none scale-0 rotate-180' : 'opacity-100 scale-100'}
                  ${pieceColors[index]}
                `}
              >
                {!isSolved && <div className="text-white font-comic font-bold text-6xl drop-shadow-md group-hover:scale-110 transition-transform">{index + 1}</div>}
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-6 text-xl text-gray-600 font-comic animate-bounce">👇 Bấm vào mảnh ghép để trả lời câu hỏi!</p>

      {/* Question Modal */}
      {currentQuestion && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className={`bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl ${feedback === 'wrong' ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}>
            <div className="flex justify-between items-start mb-4">
              <span className="bg-kid-blue text-white px-3 py-1 rounded-full text-sm font-bold">Câu hỏi {currentQuestion.id + 1}</span>
              <button onClick={() => setCurrentQuestion(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            {/* Question Image if available */}
            {currentQuestion.imageQuery && (
              <div className="w-full h-40 mb-4 rounded-xl overflow-hidden bg-gray-100">
                <img 
                   src={`https://image.pollinations.ai/prompt/${encodeURIComponent(currentQuestion.imageQuery)}?nologo=true`} 
                   alt="Minh họa"
                   className="w-full h-full object-cover" 
                />
              </div>
            )}

            <h2 className="text-2xl font-bold text-gray-800 mb-6 font-comic">{currentQuestion.question}</h2>
            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  disabled={feedback !== null}
                  onClick={() => handleAnswer(idx)}
                  className={`w-full text-left p-4 rounded-xl border-2 font-bold text-lg transition-all 
                    ${feedback === 'correct' && idx === currentQuestion.correctIndex ? 'bg-green-100 border-green-500 text-green-700' : ''}
                    ${feedback === 'wrong' && idx !== currentQuestion.correctIndex ? 'bg-white border-gray-200 text-gray-400' : ''}
                    ${feedback === null ? 'bg-white border-gray-200 hover:border-kid-purple hover:bg-purple-50 text-gray-700' : ''}
                  `}
                >
                  <div className="flex items-center justify-between">
                    <span>{option}</span>
                    {feedback === 'correct' && idx === currentQuestion.correctIndex && <CheckCircle className="text-green-500 w-6 h-6" />}
                    {feedback === 'wrong' && idx === currentQuestion.correctIndex && <span />}
                  </div>
                </button>
              ))}
            </div>
            {feedback === 'wrong' && <div className="mt-4 text-center text-red-500 font-bold flex items-center justify-center gap-2"><XCircle className="w-5 h-5" /> Sai rồi, thử lại nhé!</div>}
            {feedback === 'correct' && <div className="mt-4 text-center text-green-600 font-bold text-xl animate-pulse">🎉 Chính xác!</div>}
          </div>
        </div>
      )}
    </div>
  );
};

export default PuzzleGame;
