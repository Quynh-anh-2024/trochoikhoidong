import React, { useState, useEffect } from 'react';
import { GameData, GameType, MatchingPair } from '../../types';
import { Sparkles } from 'lucide-react';

interface MatchingGameProps {
  data: Extract<GameData, { type: GameType.MATCHING }>;
  onVictory: () => void;
  onBack: () => void;
}

const MatchingGame: React.FC<MatchingGameProps> = ({ data, onVictory, onBack }) => {
  const [cards, setCards] = useState<MatchingPair[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    // Shuffle cards on mount
    const shuffled = [...data.pairs].sort(() => Math.random() - 0.5);
    setCards(shuffled);
  }, [data]);

  useEffect(() => {
    if (matchedIds.length > 0 && matchedIds.length === cards.length) {
      setTimeout(onVictory, 1000);
    }
  }, [matchedIds, cards, onVictory]);

  const handleCardClick = (id: string) => {
    if (isLocked || matchedIds.includes(id) || flippedIds.includes(id)) return;

    const newFlipped = [...flippedIds, id];
    setFlippedIds(newFlipped);

    if (newFlipped.length === 2) {
      setIsLocked(true);
      const card1 = cards.find(c => c.id === newFlipped[0]);
      const card2 = cards.find(c => c.id === newFlipped[1]);

      if (card1 && card2 && card1.matchId === card2.matchId) {
        // Match found
        setTimeout(() => {
          setMatchedIds(prev => [...prev, card1.id, card2.id]);
          setFlippedIds([]);
          setIsLocked(false);
        }, 800);
      } else {
        // No match
        setTimeout(() => {
          setFlippedIds([]);
          setIsLocked(false);
        }, 1200);
      }
    }
  };

  return (
    <div className="w-full max-w-5xl flex flex-col items-center">
      <div className="w-full flex justify-between items-center mb-6 px-4">
        <button onClick={onBack} className="bg-white text-gray-500 px-4 py-2 rounded-full font-bold shadow-md hover:bg-gray-100">
          ⬅ Quay lại
        </button>
        <div className="bg-white px-6 py-2 rounded-full shadow-md">
          <span className="font-comic text-xl font-bold text-kid-blue">
            Cặp đôi: {matchedIds.length / 2} / {cards.length / 2}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 md:gap-4 w-full px-2">
        {cards.map((card) => {
          const isFlipped = flippedIds.includes(card.id) || matchedIds.includes(card.id);
          const isMatched = matchedIds.includes(card.id);

          return (
            <div
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className="relative aspect-[3/4] cursor-pointer perspective-1000"
            >
              <div className={`w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                {/* Back of Card */}
                <div className="absolute inset-0 bg-kid-blue rounded-xl border-4 border-white shadow-md backface-hidden flex items-center justify-center">
                   <Sparkles className="text-white w-8 h-8 opacity-50" />
                </div>
                
                {/* Front of Card */}
                <div className={`
                  absolute inset-0 rounded-xl border-4 shadow-md backface-hidden rotate-y-180 flex items-center justify-center p-2 text-center
                  ${isMatched ? 'bg-green-100 border-green-400' : 'bg-white border-kid-yellow'}
                `}>
                  <span className={`font-comic font-bold text-gray-800 ${card.content.length > 15 ? 'text-sm' : 'text-lg md:text-xl'}`}>
                    {card.content}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};

export default MatchingGame;
