import React, { useState } from 'react';
import { GameData, GameType } from '../../types';
import { Trophy, ArrowRight, Check, X, Music } from 'lucide-react';
import VoiceControl from '../VoiceControl';

interface QuizGameProps {
  data: Extract<GameData, { type: GameType.QUIZ }>;
  onVictory: () => void;
  onBack: () => void;
}

const QuizGame: React.FC<QuizGameProps> = ({ data, onVictory, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const currentQuestion = data.questions[currentIndex];

  const handleAnswer = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
    if (index === currentQuestion.correctIndex) {
      setScore(s => s + 1);
    }
  };

  // Fuzzy matching for voice input
  const handleVoiceInput = (transcript: string) => {
    if (isAnswered) return;
    
    const cleanText = transcript.toLowerCase().trim();
    // 1. Check if user said "A", "B", "C", "D"
    const labels = ['a', 'b', 'c', 'd'];
    const labelIndex = labels.findIndex(l => cleanText === l || cleanText === `đáp án ${l}`);
    
    if (labelIndex !== -1 && labelIndex < currentQuestion.options.length) {
      handleAnswer(labelIndex);
      return;
    }

    // 2. Check if user said content similar to options
    // Find the best match
    let bestMatchIndex = -1;
    
    currentQuestion.options.forEach((opt, idx) => {
      if (opt.toLowerCase().includes(cleanText) || cleanText.includes(opt.toLowerCase())) {
        bestMatchIndex = idx;
      }
    });

    if (bestMatchIndex !== -1) {
      handleAnswer(bestMatchIndex);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < data.questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsAnswered(false);
      setSelectedOption(null);
    } else {
      onVictory(); // End game
    }
  };

  return (
    <div className="w-full max-w-2xl flex flex-col items-center">
      <div className="w-full flex justify-between items-center mb-6">
        <button onClick={onBack} className="bg-white text-gray-500 px-4 py-2 rounded-full font-bold shadow-md hover:bg-gray-100">
          ⬅ Thoát
        </button>
        <div className="flex gap-2">
          <div className="bg-white px-4 py-2 rounded-full shadow-md flex items-center gap-2 text-kid-blue">
             <Music className="w-4 h-4" />
             <span className="text-xs font-bold uppercase">{data.mediaConfig.bg_music_mood}</span>
           </div>
          <div className="bg-white px-6 py-2 rounded-full shadow-md flex items-center gap-2">
            <Trophy className="text-yellow-500 w-5 h-5" />
            <span className="font-comic text-xl font-bold text-gray-800">{score}/{data.questions.length}</span>
          </div>
        </div>
      </div>

      <div className="bg-white w-full rounded-3xl shadow-xl overflow-hidden border-b-8 border-kid-purple">
        {/* Progress Bar */}
        <div className="w-full bg-gray-100 h-3">
          <div 
            className="bg-kid-purple h-3 transition-all duration-500" 
            style={{ width: `${((currentIndex + 1) / data.questions.length) * 100}%` }}
          />
        </div>

        <div className="p-6 md:p-8">
          <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">
            Câu hỏi {currentIndex + 1}
          </span>
          
          {/* AI Generated Illustration */}
          {currentQuestion.imageQuery && (
             <div className="w-full h-48 md:h-56 mt-4 mb-4 rounded-2xl overflow-hidden bg-gray-50 border-2 border-gray-100">
                <img 
                   src={`https://image.pollinations.ai/prompt/${encodeURIComponent(currentQuestion.imageQuery)}?nologo=true`} 
                   alt="Minh họa câu hỏi"
                   className="w-full h-full object-contain"
                   loading="lazy"
                />
             </div>
          )}

          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mt-2 mb-8 font-comic">
            {currentQuestion.question}
          </h2>

          <div className="grid gap-3">
            {currentQuestion.options.map((opt, idx) => {
              let statusClass = "border-gray-200 hover:border-kid-purple hover:bg-purple-50";
              if (isAnswered) {
                if (idx === currentQuestion.correctIndex) statusClass = "bg-green-100 border-green-500 text-green-700";
                else if (idx === selectedOption) statusClass = "bg-red-100 border-red-500 text-red-700";
                else statusClass = "opacity-50 border-gray-200";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  disabled={isAnswered}
                  className={`w-full text-left p-4 rounded-xl border-2 font-bold text-lg transition-all flex justify-between items-center ${statusClass}`}
                >
                  <span className="flex-1">{opt}</span>
                  {isAnswered && idx === currentQuestion.correctIndex && <Check className="w-6 h-6 text-green-600" />}
                  {isAnswered && idx === selectedOption && idx !== currentQuestion.correctIndex && <X className="w-6 h-6 text-red-600" />}
                </button>
              );
            })}
          </div>
          
          {/* Voice Control Integration */}
          {!isAnswered && (
            <VoiceControl onResult={handleVoiceInput} />
          )}

        </div>

        {isAnswered && (
          <div className="bg-gray-50 p-4 flex justify-end border-t border-gray-100">
            <button 
              onClick={nextQuestion}
              className="bg-kid-green hover:bg-green-500 text-white px-8 py-3 rounded-xl font-bold text-lg shadow-lg flex items-center gap-2 transition-transform hover:scale-105"
            >
              {currentIndex === data.questions.length - 1 ? "Kết thúc" : "Tiếp theo"} <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizGame;
