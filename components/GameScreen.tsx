import React from 'react';
import { GameData, GameType } from '../types';
import PuzzleGame from './games/PuzzleGame';
import MatchingGame from './games/MatchingGame';
import QuizGame from './games/QuizGame';
import FillInGame from './games/FillInGame';

interface GameScreenProps {
  gameData: GameData;
  onVictory: () => void;
  onBack: () => void;
}

const GameScreen: React.FC<GameScreenProps> = ({ gameData, onVictory, onBack }) => {
  switch (gameData.type) {
    case GameType.PUZZLE:
      return <PuzzleGame data={gameData} onVictory={onVictory} onBack={onBack} />;
    case GameType.MATCHING:
      return <MatchingGame data={gameData} onVictory={onVictory} onBack={onBack} />;
    case GameType.QUIZ:
      return <QuizGame data={gameData} onVictory={onVictory} onBack={onBack} />;
    case GameType.FILL_IN:
      return <FillInGame data={gameData} onVictory={onVictory} onBack={onBack} />;
    default:
      return <div className="text-red-500">Game mode not supported yet.</div>;
  }
};

export default GameScreen;
