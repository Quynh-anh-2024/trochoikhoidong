export enum Subject {
  VIETNAMESE = 'Tiếng Việt',
  MATH = 'Toán',
  ETHICS = 'Đạo đức',
  NATURE_SOCIETY = 'Tự nhiên và Xã hội',
  SCIENCE = 'Khoa học',
  HISTORY_GEOG = 'Lịch sử và Địa lí',
  IT = 'Tin học',
  TECH = 'Công nghệ',
  ENGLISH = 'Tiếng Anh',
  PE = 'Giáo dục thể chất',
  MUSIC = 'Âm nhạc',
  FINE_ARTS = 'Mỹ thuật',
  ARTS = 'Nghệ thuật', // Giữ lại để tương thích ngược nếu cần
  ACTIVITY = 'Hoạt động trải nghiệm',
}

export enum GameType {
  PUZZLE = 'PUZZLE',
  MATCHING = 'MATCHING',
  FILL_IN = 'FILL_IN',
  QUIZ = 'QUIZ',
}

export const GAME_MODE_LABELS: Record<GameType, string> = {
  [GameType.PUZZLE]: 'Mảnh ghép bí mật',
  [GameType.MATCHING]: 'Lật thẻ cặp đôi',
  [GameType.FILL_IN]: 'Điền từ còn thiếu',
  [GameType.QUIZ]: 'Trắc nghiệm nhanh',
};

export interface MediaConfig {
  needs_intro_image: boolean;
  intro_image_query: string | null;
  bg_music_mood: string;
  sfx_correct: string;
  sfx_wrong: string;
}

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  imageQuery?: string | null; // New: Image suggestion for specific question
}

export interface MatchingPair {
  id: string;
  content: string;
  matchId: string;
}

export interface GameConfig {
  grade: number;
  subject: Subject;
  topic: string;
  gameType: GameType;
  questionCount: number; // New: User selected quantity
}

// Base interface for common properties
interface BaseGameData {
  mediaConfig: MediaConfig; // New: Media configuration
  secretPhrase: string; // Used as topic/title
}

export type GameData = 
  | (BaseGameData & { type: GameType.PUZZLE; questions: Question[] })
  | (BaseGameData & { type: GameType.MATCHING; pairs: MatchingPair[] })
  | (BaseGameData & { type: GameType.FILL_IN; questions: Question[] })
  | (BaseGameData & { type: GameType.QUIZ; questions: Question[] });

export enum AppState {
  INPUT = 'INPUT',
  LOADING = 'LOADING',
  GAME = 'GAME',
  VICTORY = 'VICTORY',
}

// Global declaration for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}