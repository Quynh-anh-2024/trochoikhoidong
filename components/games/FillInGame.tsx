import React, { useState } from 'react';
import { GameData, GameType } from '../../types';
import { Edit3, Check, ArrowRight, Music } from 'lucide-react';
import VoiceControl from '../VoiceControl';

interface FillInGameProps {
  data: Extract<GameData, { type: GameType.FILL_IN }>;
  onVictory: () => void;
  onBack: () => void;
}

const FillInGame: React.FC<FillInGameProps> = ({ data, onVictory, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  
  const currentQ = data.questions[currentIndex];
  // Split the sentence by "____" (assuming 4 underscores for consistency or fuzzy match)
  const parts = currentQ.question.split("____");

  const handleChoice = (idx: number) => {
    if (isCorrect !== null) return;
    
    if (idx === currentQ.correctIndex) {
      setIsCorrect(true);
      setTimeout(() => {
        if (currentIndex < data.questions.length - 1) {
          setCurrentIndex(prev => prev + 1);
          setIsCorrect(null);
        } else {
          onVictory();
        }
      }, 1500);
    } else {
      setIsCorrect(false);
      setTimeout(() => setIsCorrect(null), 1000);
    }
  };

  const handleVoiceInput = (transcript: string) => {
    if (isCorrect !== null) return;
    
    const cleanText = transcript.toLowerCase().trim();
    let bestMatchIndex = -1;
    
    currentQ.options.forEach((opt, idx) => {
      // Direct comparison or containment for matching
      if (opt.toLowerCase() === cleanText || opt.toLowerCase().includes(cleanText) || cleanText.includes(opt.toLowerCase())) {
        bestMatchIndex = idx;
      }
    });

    if (bestMatchIndex !== -1) {
      handleChoice(bestMatchIndex);
    }
  };

  return (
    <div className="w-full max-w-3xl flex flex-col items-center">
       <div className="w-full flex justify-between items-center mb-6">
        <button onClick={onBack} className="bg-white text-gray-500 px-4 py-2 rounded-full font-bold shadow-md hover:bg-gray-100">
          ⬅ Quay lại
        </button>
        <div className="flex gap-2">
           <div className="bg-white px-4 py-2 rounded-full shadow-md flex items-center gap-2 text-kid-blue">
             <Music className="w-4 h-4" />
             <span className="text-xs font-bold uppercase">{data.mediaConfig.bg_music_mood}</span>
           </div>
           <div className="bg-white px-4 py-2 rounded-full shadow-md font-bold text-kid-pink">
              Câu {currentIndex + 1} / {data.questions.length}
           </div>
        </div>
      </div>

      <div className="bg-[#2d3748] w-full p-6 md:p-10 rounded-3xl shadow-2xl border-b-8 border-gray-700 relative text-white text-center">
         
         {/* Visual Hint (Illustration) */}
         {currentQ.imageQuery && (
           <div className="w-full h-48 md:h-56 mb-6 rounded-2xl overflow-hidden bg-gray-600 border-4 border-gray-500 relative group">
             <img 
               src={`https://image.pollinations.ai/prompt/${encodeURIComponent(currentQ.imageQuery)}?nologo=true`} 
               alt="Visual Hint"
               className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
               loading="lazy"
             />
             <div className="absolute top-2 right-2 bg-black/50 px-2 py-1 rounded text-xs text-white/80">
               Minh họa gợi ý
             </div>
           </div>
         )}

         <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gray-600 rounded-full"></div>
         
         <h2 className="text-2xl md:text-3xl font-comic leading-relaxed mb-10">
           {parts[0]} 
           <span className="inline-block border-b-4 border-dashed border-yellow-400 text-yellow-300 px-4 mx-2 min-w-[100px]">
             {isCorrect === true ? currentQ.options[currentQ.correctIndex] : "?"}
           </span>
           {parts.length > 1 ? parts[1] : ''}
         </h2>

         <div className="grid grid-cols-2 gap-4 mb-8">
            {currentQ.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleChoice(idx)}
                className={`
                  py-4 rounded-xl font-bold text-xl transition-all border-b-4 active:border-b-0 active:translate-y-1
                  ${isCorrect === false && idx !== currentQ.correctIndex ? 'opacity-50' : ''}
                  ${isCorrect === true && idx === currentQ.correctIndex 
                    ? 'bg-green-500 border-green-700 text-white' 
                    : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-100'}
                `}
              >
                {opt}
              </button>
            ))}
         </div>
         
         {isCorrect === true && (
           <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-3xl backdrop-blur-sm z-10">
              <div className="bg-green-500 text-white p-6 rounded-full animate-bounce">
                <Check className="w-12 h-12" />
              </div>
           </div>
         )}
         
         {/* Voice Control Section */}
         {isCorrect === null && (
            <div className="mt-4 border-t border-gray-600 pt-4">
              <VoiceControl onResult={handleVoiceInput} />
            </div>
         )}
      </div>
      
      <div className="mt-8 text-center text-gray-500 font-bold opacity-60">
         Chọn đáp án đúng hoặc dùng Micro để trả lời!
      </div>
    </div>
  );
};

export default FillInGame;
