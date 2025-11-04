import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Language } from '../types';
import { LANGUAGES } from '../constants';
import { ArrowDownIcon, SoundIcon, CameraIcon, SwapIcon, LibrasAvatarIcon, TranslateIcon } from './Icons';
import { translateText, translateImageToText } from '../services/geminiService';

const MainScreen: React.FC = () => {
  const [sourceLang, setSourceLang] = useState<Language>(LANGUAGES[0]);
  const [targetLang, setTargetLang] = useState<Language>(LANGUAGES[7]); // Default to Libras
  const [inputText, setInputText] = useState('Boa noite'); // Default text for demo
  const [outputText, setOutputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSpeakingOutput, setIsSpeakingOutput] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rateLimitTimeoutRef = useRef<number | null>(null);
  const translationCache = useRef<Map<string, string>>(new Map());
  const translationIntervalRef = useRef<number | null>(null);

  const isTextToLibras = targetLang.code === 'LIBRAS';
  const isLibrasToText = sourceLang.code === 'LIBRAS';

  const handleActivateCamera = () => {
    setError('');
    setIsCameraActive(true);
  };

  const handleDeactivateCamera = useCallback(() => {
    setIsCameraActive(false);
  }, []);

  const handleApiError = (err: any, defaultMessage: string) => {
    const errorMessage = String(err);
    if (errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
      const rateLimitMessage = 'Limite de solicitações atingido. Por favor, aguarde alguns segundos.';
      setError(rateLimitMessage);
      setIsRateLimited(true);

      if (rateLimitTimeoutRef.current) {
        clearTimeout(rateLimitTimeoutRef.current);
      }

      rateLimitTimeoutRef.current = window.setTimeout(() => {
        setIsRateLimited(false);
        // Automatically clear the error message after the cooldown.
        setError(prev => (prev === rateLimitMessage ? '' : prev));
      }, 60000); // 60-second cooldown
    } else {
      setError(defaultMessage);
    }
    console.error(err);
  };

  const captureAndTranslateFrame = useCallback(async () => {
    if (isLoading || isRateLimited || !videoRef.current || videoRef.current.paused || videoRef.current.ended) {
      return;
    }
  
    // We set loading locally for the capture process, but don't clear the main output
    setIsLoading(true);
  
    try {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (!context) {
        throw new Error('Failed to get canvas context');
      }
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imageDataUrl = canvas.toDataURL('image/jpeg');
      const base64ImageData = imageDataUrl.split(',')[1];
  
      const translatedText = await translateImageToText(base64ImageData);
      setOutputText(translatedText); // Update output with the new translation
      setError(''); // Clear previous errors on successful translation
  
    } catch (err: any) {
      handleApiError(err, 'Erro ao traduzir a imagem. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, isRateLimited]);
  
  // FIX: Create a ref to hold the latest capture function.
  // This prevents the camera setup effect from re-running on every state change within the capture function.
  const captureAndTranslateFrameRef = useRef(captureAndTranslateFrame);
  captureAndTranslateFrameRef.current = captureAndTranslateFrame;
  
  // Effect to manage camera activation and continuous translation
  useEffect(() => {
    const videoElement = videoRef.current; // Capture ref for cleanup

    // Define a comprehensive cleanup function
    const stopCameraAndTranslation = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (videoElement) {
        videoElement.srcObject = null;
        // Also clear handlers to prevent leaks
        videoElement.onloadedmetadata = null;
        videoElement.onplaying = null;
      }
      if (translationIntervalRef.current) {
        clearInterval(translationIntervalRef.current);
        translationIntervalRef.current = null;
      }
    };
    
    // If not in Libras-to-text mode, ensure camera is off and cleaned up.
    if (!isLibrasToText) {
      if (isCameraActive) setIsCameraActive(false);
      stopCameraAndTranslation();
      return;
    }

    // Handle camera activation
    if (isCameraActive) {
      const startCamera = async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          setError("Seu navegador não suporta acesso à câmera.");
          setIsCameraActive(false);
          return;
        }

        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          streamRef.current = stream;
          if (videoElement) {
            videoElement.srcObject = stream;
            
            // When metadata is loaded, we can attempt to play
            videoElement.onloadedmetadata = () => {
              videoElement.play().catch(err => {
                  console.error("Erro ao reproduzir o vídeo da câmera:", err);
                  setError("Não foi possível iniciar o vídeo da câmera.");
                  setIsCameraActive(false); // Revert on failure
              });
            };

            // When the video actually starts playing, start the translation interval
            videoElement.onplaying = () => {
                if (translationIntervalRef.current) {
                  clearInterval(translationIntervalRef.current);
                }
              // FIX: Use the ref to call the latest function to avoid stale closures.
              translationIntervalRef.current = window.setInterval(() => captureAndTranslateFrameRef.current(), 25000);
            };
          }
        } catch (err) {
          console.error("Erro ao ativar a câmera:", err);
          setError("Não foi possível acessar a câmera. Verifique as permissões.");
          setIsCameraActive(false);
        }
      };
      
      startCamera();
    } else {
      // If camera is deactivated, clean up
      stopCameraAndTranslation();
    }

    // The main cleanup function for the effect
    return stopCameraAndTranslation;
    // FIX: Dependency array is now stable and won't cause the camera to restart unnecessarily.
  }, [isCameraActive, isLibrasToText]);


  // General cleanup for timers
  useEffect(() => {
    return () => {
        if (rateLimitTimeoutRef.current) {
            clearTimeout(rateLimitTimeoutRef.current);
        }
        if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            setIsSpeakingOutput(false);
        }
    };
  }, []);


  const handleTextTranslate = useCallback(async () => {
    const textToTranslate = inputText.trim();
    if (!textToTranslate || isLibrasToText) {
      setOutputText('');
      return;
    }

    const cacheKey = `${sourceLang.code}:${targetLang.code}:${textToTranslate}`;
    if (translationCache.current.has(cacheKey)) {
        setOutputText(translationCache.current.get(cacheKey)!);
        return;
    }

    setIsLoading(true);
    setError('');
    setOutputText('');

    try {
      const translated = await translateText(textToTranslate, sourceLang.name, targetLang.name);
      setOutputText(translated);
      translationCache.current.set(cacheKey, translated);
    } catch (err: any) {
      handleApiError(err, 'Erro ao traduzir. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, [inputText, sourceLang, targetLang, isLibrasToText]);

  
  // Handle manual translation trigger
  const handleTranslateClick = () => {
    if (isLoading || isRateLimited || !inputText.trim()) return;

    if (isTextToLibras) {
        setOutputText(inputText);
        setError('');
    } else {
        handleTextTranslate();
    }
  };

  // Trigger initial translation for the default text on component mount.
  useEffect(() => {
    if (inputText.trim()) {
      if (isTextToLibras) {
        setOutputText(inputText);
      } else {
        handleTextTranslate();
      }
    }
    // We only want this to run once on mount, using the initial state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSwapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(outputText);
    setOutputText(inputText);
  };

  const handleSpeakOutput = () => {
      if (!('speechSynthesis' in window)) {
        alert('Seu navegador não suporta a síntese de voz.');
        return;
      }
      
      if (isSpeakingOutput) {
        window.speechSynthesis.cancel();
        setIsSpeakingOutput(false);
        return;
      }

      if (outputText) {
        window.speechSynthesis.cancel(); // Cancel any other speech
        const utterance = new SpeechSynthesisUtterance(outputText);
        utterance.lang = targetLang.code;
        utterance.onstart = () => setIsSpeakingOutput(true);
        utterance.onend = () => setIsSpeakingOutput(false);
        utterance.onerror = () => setIsSpeakingOutput(false);
        window.speechSynthesis.speak(utterance);
      }
  };

  const LanguageSelector: React.FC<{ selected: Language; onSelect: (lang: Language) => void; }> = ({ selected, onSelect }) => (
    <select
      value={selected.code}
      onChange={(e) => onSelect(LANGUAGES.find(l => l.code === e.target.value)!)}
      className="bg-gray-700 text-white rounded-md px-3 py-2 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full text-center"
    >
      {LANGUAGES.map(lang => (
        <option key={lang.code} value={lang.code}>{lang.name}</option>
      ))}
    </select>
  );

  const CameraView = () => (
    isCameraActive ? (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-400 relative">
        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover rounded-lg bg-gray-900" />
        <button 
          onClick={handleDeactivateCamera}
          className="absolute bottom-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg z-10 transition-transform transform hover:scale-105"
        >
          Desativar Câmera
        </button>
      </div>
    ) : (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
        <CameraIcon className="w-12 h-12 mb-4" />
        <p className="text-center mb-4">A câmera será ativada para traduzir Libras em tempo real.</p>
        <button 
          onClick={handleActivateCamera}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-transform transform hover:scale-105"
        >
          Ativar Câmera
        </button>
      </div>
    )
  );

  return (
    <div className="flex flex-col h-full bg-gray-800 p-4">
        <div className="flex-1 flex flex-col space-y-4 overflow-hidden">
            <div className="flex items-center justify-between space-x-2 flex-shrink-0">
                <div className="flex-1"><LanguageSelector selected={sourceLang} onSelect={setSourceLang} /></div>
                <button onClick={handleSwapLanguages} className="p-2 rounded-full bg-gray-700 hover:bg-indigo-600 transition">
                <SwapIcon />
                </button>
                <div className="flex-1"><LanguageSelector selected={targetLang} onSelect={setTargetLang} /></div>
            </div>
            
            {isTextToLibras ? (
                <div className="flex-1 flex flex-row space-x-4 min-h-0">
                    {/* Left Panel: Input */}
                    <div className="w-1/2 flex flex-col bg-gray-900 rounded-lg p-3 relative">
                        <textarea
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Digite o texto..."
                            className="w-full flex-1 bg-transparent text-white resize-none focus:outline-none"
                        />
                    </div>
                    {/* Right Panel: Libras Output */}
                    <div className="w-1/2 flex flex-col bg-gray-900 rounded-lg p-3 relative">
                        <div className="h-full flex flex-col text-gray-400">
                            <div className="flex-shrink-0 flex flex-col items-center justify-center text-center p-4 bg-gray-800/50 rounded-lg">
                                <LibrasAvatarIcon />
                                <p className="font-semibold text-white mt-3">Tradução com Avatar 3D</p>
                                <p className="text-sm mt-1 text-gray-300">
                                    Para traduzir, selecione o texto abaixo e clique no <span className="font-bold text-indigo-300">botão azul de acessibilidade</span> que aparece na tela.
                                </p>
                            </div>
                            
                            <div className="w-full mt-3 text-left flex-1 overflow-y-auto pr-2 bg-gray-800 rounded-md p-2">
                                {isLoading && (
                                    <div className="flex items-center justify-center h-full">
                                        <div className="w-6 h-6 border-4 border-t-indigo-500 border-gray-600 rounded-full animate-spin"></div>
                                    </div>
                                )}
                                {error && <p className="text-red-400 text-center px-2">{error}</p>}
                                {!isLoading && outputText && (
                                    <p className="text-white text-lg whitespace-pre-wrap">{outputText}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex flex-col space-y-4 min-h-0">
                    {/* Input Area */}
                    <div className="flex-1 flex flex-col bg-gray-900 rounded-lg p-3 relative">
                        {isLibrasToText ? <CameraView /> : (
                          <textarea
                              value={inputText}
                              onChange={(e) => setInputText(e.target.value)}
                              placeholder="Digite o texto..."
                              className="w-full flex-1 bg-transparent text-white resize-none focus:outline-none"
                          />
                        )}
                    </div>

                    <div className="flex-shrink-0 text-center">
                        <ArrowDownIcon />
                    </div>

                    {/* Output Area */}
                    <div className="flex-1 flex flex-col bg-gray-900 rounded-lg p-3 relative">
                        {error && <p className="text-red-400">{error}</p>}
                        {isLoading && isLibrasToText && <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 rounded-lg"><div className="w-8 h-8 border-4 border-t-indigo-500 border-gray-600 rounded-full animate-spin"></div></div>}
                        
                        <div className="flex-1 text-white relative h-full">
                            <p className="whitespace-pre-wrap">{outputText}</p>
                            {outputText && !isLoading && (
                                <button 
                                  onClick={handleSpeakOutput}
                                  className="absolute bottom-0 right-0 p-2 rounded-full bg-gray-700 hover:bg-indigo-600 transition"
                                  aria-label={isSpeakingOutput ? "Parar leitura" : "Ouvir tradução"}
                                >
                                    <SoundIcon className={`w-5 h-5 ${isSpeakingOutput ? 'text-indigo-400 animate-pulse' : 'text-white'}`} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
        <div className="flex-shrink-0 pt-4">
            {!isLibrasToText && (
              <button
                  onClick={handleTranslateClick}
                  disabled={isLoading || isRateLimited || !inputText.trim()}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center space-x-2 disabled:bg-indigo-500/50 disabled:cursor-not-allowed"
              >
                  {isLoading ? (
                      <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                  ) : (
                      <TranslateIcon className="w-5 h-5" />
                  )}
                  <span>{isLoading ? 'Traduzindo...' : isRateLimited ? 'Aguarde...' : 'Traduzir'}</span>
              </button>
            )}
        </div>
    </div>
  );
};

export default MainScreen;