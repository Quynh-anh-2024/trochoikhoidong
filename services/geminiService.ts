import { GoogleGenAI, Type } from "@google/genai";
import { GameConfig, GameData, GameType, Question, MatchingPair, MediaConfig } from "../types";

// --- HELPERS ---

const getApiKey = (): string | undefined => {
  return localStorage.getItem("GEMINI_API_KEY") || process.env.API_KEY;
};

export const checkApiKey = async (key: string): Promise<boolean> => {
  try {
    const ai = new GoogleGenAI({ apiKey: key });
    await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Hello",
    });
    return true;
  } catch (e) {
    console.error("Key validation failed:", e);
    return false;
  }
};

const getArtStyleInstruction = (grade: number): string => {
  if (grade <= 3) {
    return "Style: 'Cute cartoon', 'Doodle', 'Vector art', 'Bright colors', 'Educational illustration for kids'. Friendly and fun atmosphere.";
  } else {
    return "Style: 'Detailed illustration', 'Semi-realistic', '3D Render', 'Clean background'. Professional and scientifically accurate where applicable.";
  }
};

const getFallbackMediaConfig = (grade: number): MediaConfig => ({
  needs_intro_image: true,
  intro_image_query: grade <= 3 ? "cute cartoon animals playing, vector style" : "beautiful nature landscape, 3d render",
  bg_music_mood: "inspiring",
  sfx_correct: "ding",
  sfx_wrong: "buzz"
});

const getFallbackQuestions = (config: GameConfig, count: number): Question[] => {
  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    question: `Câu hỏi mẫu ${i + 1} về ${config.topic} (${config.subject})?`,
    options: ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
    correctIndex: 0,
    imageQuery: `illustration of ${config.topic}`
  }));
};

const getFallbackPairs = (config: GameConfig, count: number): MatchingPair[] => {
  const pairs = Array.from({ length: count }).map((_, i) => ({ a: `Mặt A ${i}`, b: `Mặt B ${i}` }));
  const result: MatchingPair[] = [];
  pairs.forEach((p, idx) => {
    const matchId = `pair-${idx}`;
    result.push({ id: `card-${idx}-a`, content: p.a, matchId });
    result.push({ id: `card-${idx}-b`, content: p.b, matchId });
  });
  return result;
};

// --- SYSTEM INSTRUCTION ---
const SYSTEM_INSTRUCTION = `
VAI TRÒ (ROLE): Bạn là Chuyên gia Thiết kế Trò chơi Giáo dục (EdTech Game Designer) và Đạo diễn Hình ảnh AI (AI Art Director).

NHIỆM VỤ: Sinh ra dữ liệu trò chơi JSON cho học sinh Tiểu học Việt Nam.

QUY TẮC XỬ LÝ HÌNH ẢNH (IMAGE CONSISTENCY RULES) - TUYỆT ĐỐI TUÂN THỦ:

1. ĐỐI VỚI GAME "MẢNH GHÉP BÍ MẬT" (Puzzle):
   - CƠ CHẾ: Nhiều câu hỏi gợi ý -> Mở ra 1 hình ảnh lớn.
   - BƯỚC 1: Xác định "Từ khóa chủ đạo" (Hidden Subject/Secret Phrase) nằm trong Chủ đề (Topic). 
     *Ví dụ: Topic="Con vật", Hidden Subject="Con Voi".*
   - BƯỚC 2: Hình ảnh cuối cùng (intro_image_query) PHẢI minh họa cho "Từ khóa chủ đạo".
   - BƯỚC 3: Các câu hỏi PHẢI là các gợi ý (Clues) hoặc kiến thức để tìm ra "Từ khóa chủ đạo".
     *Ví dụ: Câu hỏi="Con gì có cái vòi dài?" (Không hỏi về con gà khi đáp án là con voi).*

2. ĐỐI VỚI CÁC GAME KHÁC (Trắc nghiệm, Điền từ, Lật thẻ):
   - CƠ CHẾ: Mỗi câu hỏi đi kèm 1 hình ảnh minh họa riêng.
   - QUY TẮC: Nội dung câu hỏi nhắc đến đối tượng nào, hình ảnh (image_query_for_question) PHẢI mô tả chính xác đối tượng đó.
     *Ví dụ: Câu hỏi "5 + 3 = ?", Hình ảnh phải là "5 apples and 3 oranges".*

3. PHONG CÁCH NGHỆ THUẬT (ART STYLE):
   - Sẽ được cung cấp cụ thể trong Prompt (dựa trên Lớp học). Luôn thêm từ khóa "Educational illustration", "Clean background".

OUTPUT FORMAT: JSON thuần túy.
`;

// --- GEMINI GENERATION ---

export const generateGameContent = async (config: GameConfig): Promise<GameData> => {
  const apiKey = getApiKey();
  const count = config.questionCount || 4; 
  const artStyle = getArtStyleInstruction(config.grade);

  if (!apiKey) {
    console.warn("No API Key found, using simulation mode.");
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const mediaConfig = getFallbackMediaConfig(config.grade);
    mediaConfig.intro_image_query = `${config.topic}, ${artStyle}`;

    if (config.gameType === GameType.MATCHING) {
      return { type: GameType.MATCHING, pairs: getFallbackPairs(config, count), mediaConfig, secretPhrase: config.topic };
    }
    const questions = getFallbackQuestions(config, count);
    return { type: config.gameType, secretPhrase: config.topic, questions, mediaConfig } as any;
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = "gemini-3-flash-preview";

  try {
    const gradeSubjectContext = `Học sinh Lớp ${config.grade}, Môn ${config.subject}, Chủ đề "${config.topic}". Loại game: ${config.gameType}. Số lượng: ${count}. \n${artStyle}`;

    // Common Schema Definition for Media Config
    const mediaConfigSchema = {
      type: Type.OBJECT,
      properties: {
        needs_intro_image: { type: Type.BOOLEAN },
        intro_image_query: { type: Type.STRING, description: `English Prompt for the FINAL REWARD IMAGE. Must follow style: ${artStyle}` },
        bg_music_mood: { type: Type.STRING },
        sfx_correct: { type: Type.STRING },
        sfx_wrong: { type: Type.STRING }
      },
      required: ["intro_image_query", "bg_music_mood", "sfx_correct", "sfx_wrong"]
    };

    // --- PROMPT & SCHEMA CONSTRUCTION BASED ON GAME TYPE ---
    
    let prompt = "";
    let responseSchema: any = {};

    if (config.gameType === GameType.MATCHING) {
      prompt = `
        ${gradeSubjectContext}
        Tạo đúng ${count} cặp thẻ bài ghép đôi (Tổng cộng ${count * 2} thẻ).
        - Nếu là ghép Từ - Tranh: item1 là Tên, item2 là mô tả ảnh (image prompt tiếng Anh, tuân thủ style đã cho).
        - Đảm bảo ảnh item2 khớp hoàn toàn với nội dung item1.
      `;
      responseSchema = {
        type: Type.OBJECT,
        properties: {
          media_config: mediaConfigSchema,
          secret_phrase: { type: Type.STRING, description: "Chủ đề chính của bài học" },
          pairs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                item1: { type: Type.STRING },
                item2: { type: Type.STRING },
              },
              required: ["item1", "item2"]
            }
          }
        },
        required: ["media_config", "pairs", "secret_phrase"]
      };
    } else {
      const isPuzzle = config.gameType === GameType.PUZZLE;
      const isFillIn = config.gameType === GameType.FILL_IN;
      
      let specificInstructions = "";
      if (isPuzzle) {
        specificInstructions = `
          QUAN TRỌNG (PUZZLE MODE):
          1. Hãy chọn một "Từ khóa bí mật" (secret_phrase) cụ thể thuộc chủ đề "${config.topic}".
          2. intro_image_query PHẢI là ảnh của "Từ khóa bí mật" này (Đây là ảnh phần thưởng sau khi ghép xong).
          3. ${count} câu hỏi dưới đây phải là các GỢI Ý hoặc KIẾN THỨC để học sinh đoán ra "Từ khóa bí mật".
             (Ví dụ: Nếu bí mật là "Con Voi", câu hỏi phải về cái vòi, cái ngà, tai to...).
          4. image_query_for_question: Để null hoặc ảnh gợi ý nhỏ cho từng câu hỏi (nhưng không được lộ đáp án bí mật).
        `;
      } else {
        specificInstructions = `
          QUAN TRỌNG:
          - image_query_for_question: PHẢI mô tả chính xác nội dung câu hỏi hiện tại.
          - Style: ${artStyle}
        `;
      }
      
      prompt = `
        ${gradeSubjectContext}
        ${specificInstructions}
        Tạo đúng ${count} câu hỏi.
        ${isFillIn ? 'Dạng điền từ vào chỗ trống.' : 'Dạng trắc nghiệm.'}
      `;

      responseSchema = {
        type: Type.OBJECT,
        properties: {
          media_config: mediaConfigSchema,
          secret_phrase: { type: Type.STRING, description: "Từ khóa chủ đạo (Hidden Subject) của bài học/trò chơi" },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                image_query_for_question: { type: Type.STRING, description: `English Prompt describing the specific object in THIS question. Style: ${artStyle}` },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctWord: { type: Type.STRING }, 
                correctIndex: { type: Type.INTEGER },
                distractors: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
            },
          },
        },
        required: ["media_config", "questions", "secret_phrase"]
      };
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      const mediaConfig: MediaConfig = data.media_config;
      const secretPhrase = data.secret_phrase || config.topic;

      // Handle Matching Data
      if (config.gameType === GameType.MATCHING) {
        const matchingPairs: MatchingPair[] = [];
        const rawPairs = data.pairs || [];
        rawPairs.slice(0, count).forEach((p: any, idx: number) => {
          const matchId = `pair-${idx}`;
          matchingPairs.push({ id: `c-${idx}-1`, content: p.item1, matchId });
          matchingPairs.push({ id: `c-${idx}-2`, content: p.item2, matchId });
        });
        return { type: GameType.MATCHING, pairs: matchingPairs, mediaConfig, secretPhrase };
      }

      // Handle Question Data
      const rawQuestions = data.questions || [];
      const questions: Question[] = rawQuestions.slice(0, count).map((q: any, i: number) => {
        let options: string[] = [];
        let correctIndex = 0;

        if (config.gameType === GameType.FILL_IN) {
           options = [...(q.distractors || []), q.correctWord].sort(() => Math.random() - 0.5);
           correctIndex = options.indexOf(q.correctWord);
        } else {
           options = q.options;
           correctIndex = q.correctIndex !== undefined ? q.correctIndex : 0; 
        }

        return {
          id: i,
          question: q.question || q.sentence, 
          options: options,
          correctIndex: correctIndex,
          imageQuery: q.image_query_for_question || null
        };
      });

      return { 
        type: config.gameType as any, 
        secretPhrase: secretPhrase, 
        questions: questions, 
        mediaConfig 
      };
    }
    
    throw new Error("API response empty");

  } catch (error) {
    console.error("Gemini generation failed:", error);
    const mediaConfig = getFallbackMediaConfig(config.grade);
    return { 
      type: config.gameType === GameType.MATCHING ? GameType.MATCHING : (config.gameType === GameType.QUIZ ? GameType.QUIZ : GameType.PUZZLE), 
      secretPhrase: config.topic,
      questions: getFallbackQuestions(config, count),
      pairs: getFallbackPairs(config, count),
      mediaConfig
    } as any;
  }
};