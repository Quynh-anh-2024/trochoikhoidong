import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface VoiceControlProps {
  onResult: (transcript: string) => void;
  isProcessing?: boolean;
}

const VoiceControl: React.FC<VoiceControlProps> = ({ onResult, isProcessing = false }) => {
  const [isListening, setIsListening] = useState(false);
  const [liveText, setLiveText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Cleanup function when component unmounts
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
        recognitionRef.current = null;
      }
    };
  }, []);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Trình duyệt không hỗ trợ (Thử Chrome/Edge).");
      return;
    }

    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch(e) {}
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'vi-VN';
      recognition.continuous = false; 
      recognition.interimResults = true; // Cho phép hiển thị kết quả tạm thời
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
        setLiveText('...');
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (interimTranscript) {
          setLiveText(interimTranscript);
        }
        
        if (finalTranscript) {
          setLiveText(finalTranscript);
          // Delay nhẹ để học sinh kịp nhìn thấy những gì mình vừa nói
          setTimeout(() => {
             onResult(finalTranscript);
          }, 800);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech error:", event.error);
        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          setError("Vui lòng cho phép Micro.");
        } else if (event.error === 'no-speech') {
          setError("Không nghe thấy tiếng.");
        } else {
          setError("Lỗi mic: " + event.error);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error(e);
      setError("Lỗi khởi động Mic.");
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center mt-6 w-full">
      <button
        onClick={toggleListening}
        disabled={isProcessing}
        className={`
          relative flex items-center justify-center w-20 h-20 rounded-full shadow-xl transition-all duration-300
          ${isListening 
            ? 'bg-red-500 text-white ring-4 ring-red-200 animate-pulse scale-110' 
            : 'bg-white text-gray-500 border-4 border-gray-200 hover:border-green-400 hover:text-green-500 hover:bg-green-50 hover:scale-105'
          }
          ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        title="Bấm để nói"
      >
        {isListening ? (
          <Mic className="w-10 h-10" />
        ) : (
          <MicOff className="w-8 h-8" />
        )}
        
        {/* Hiệu ứng sóng lan tỏa khi đang nghe */}
        {isListening && (
          <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-30 animate-ping"></span>
        )}
      </button>

      <div className="mt-4 h-10 flex items-center justify-center w-full max-w-md text-center">
        {isListening ? (
          <p className="text-xl font-comic font-bold text-kid-blue animate-pulse px-4">
            Em đang nói: <span className="text-gray-800 ml-2">"{liveText}"</span>
          </p>
        ) : (
          error ? (
             <p className="text-red-500 text-sm font-bold bg-red-50 px-4 py-1 rounded-full shadow-sm border border-red-100">{error}</p>
          ) : (
             <p className="text-gray-400 text-sm font-bold bg-gray-50 px-3 py-1 rounded-full">Bấm Micro để trả lời</p>
          )
        )}
      </div>
    </div>
  );
};

export default VoiceControl;