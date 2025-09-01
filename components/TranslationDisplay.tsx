import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { WordTranslation, GrammaticalAnalysis } from '../types';

type ViewMode = 'sentence' | 'table';

interface TranslationDisplayProps {
  translations: WordTranslation[];
  query?: string;
}

// --- ICONS ---
const SpeakerIcon: React.FC<{ isSpeaking?: boolean }> = ({ isSpeaking = false }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transition-transform ${isSpeaking ? 'text-slate-800 dark:text-slate-100 scale-110' : ''}`} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const SentenceViewIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10 3a1 1 0 011 1v1h1a1 1 0 110 2h-1v1h1a1 1 0 110 2h-1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1H8v1a1 1 0 11-2 0v-1H5a1 1 0 110-2h1V9H5a1 1 0 110-2h1V6H5a1 1 0 010-2h1V4a1 1 0 011-1h4z" />
    </svg>
);

const TableViewIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
    </svg>
);

const ChevronDownIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transition-transform duration-200 ${className}`} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

// --- HELPER & UTILITY COMPONENTS ---

const stripHtml = (html: string) => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || "";
};

const ArabicWord: React.FC<{ item: WordTranslation; isInteractive?: boolean; isSelected?: boolean; onClick?: () => void }> = ({ item, isInteractive, isSelected, onClick }) => {
    const { arabic, confidence } = item;
    const showConfidence = typeof confidence === 'number' && confidence < 0.95;
    const confidenceColor = confidence && confidence < 0.8 ? 'border-red-500/80' : 'border-yellow-500/80';
    const interactiveClasses = isInteractive ? 'cursor-pointer rounded-md transition-colors duration-200' : '';
    const selectedClasses = isSelected ? 'bg-blue-100 dark:bg-blue-900/50' : (isInteractive ? 'hover:bg-slate-100 dark:hover:bg-slate-800' : '');

    return (
        <span
            onClick={onClick}
            className={`font-amiri relative group inline-block ${interactiveClasses} ${selectedClasses} ${showConfidence ? `border-b-2 ${confidenceColor}` : ''}`}
        >
            <span dangerouslySetInnerHTML={{ __html: arabic }} />
            {showConfidence && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs px-2 py-1 bg-slate-800 dark:bg-slate-900 text-white text-xs font-sans rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                    Akurasi OCR: {Math.round(confidence * 100)}%
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-slate-800 dark:border-t-slate-900"></div>
                </div>
            )}
        </span>
    );
};

const AnalysisDetails: React.FC<{ analysis: GrammaticalAnalysis; className?: string }> = ({ analysis, className = '' }) => (
    <div className={`text-sm animate-fade-in ${className}`}>
        <dl className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-3">
            <div>
                <dt className="font-semibold text-slate-600 dark:text-slate-300">Nahwu</dt>
                <dd className="mt-1 text-slate-700 dark:text-slate-400">{analysis.nahwu}</dd>
            </div>
            <div>
                <dt className="font-semibold text-slate-600 dark:text-slate-300">Sharaf</dt>
                <dd className="mt-1 text-slate-700 dark:text-slate-400">{analysis.sharaf}</dd>
            </div>
            <div>
                <dt className="font-semibold text-slate-600 dark:text-slate-300">Fi'il</dt>
                <dd className="mt-1 text-slate-700 dark:text-slate-400">{analysis.fiil}</dd>
            </div>
        </dl>
    </div>
);


// --- VIEW COMPONENTS ---

const TableView: React.FC<{ translations: WordTranslation[]; onSpeak: (item: WordTranslation, type: 'ar' | 'id') => void; isSpeaking: string | null; voiceSupport: { ar: boolean; id: boolean }; }> = ({ translations, onSpeak, isSpeaking, voiceSupport }) => {
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

    const toggleExpansion = (index: number) => {
        setExpandedIndex(prev => (prev === index ? null : index));
    };

    return (
        <>
            {/* Mobile Card Layout */}
            <div className="md:hidden p-4 space-y-3">
                {translations.map((item, index) => (
                    <div 
                        key={index} 
                        className="bg-slate-50 dark:bg-slate-900/30 p-4 rounded-lg cursor-pointer"
                        onClick={() => toggleExpansion(index)}
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-grow text-right">
                                <div className="text-2xl text-slate-800 dark:text-slate-100" onClick={(e) => { e.stopPropagation(); if (voiceSupport.ar) onSpeak(item, 'ar'); }}>
                                    <ArabicWord item={item} />
                                </div>
                                <p className="text-sm text-slate-500 dark:text-slate-400 font-mono mt-0.5">{item.pronunciation}</p>
                            </div>
                            <div className="p-1 text-slate-400" aria-hidden="true">
                                <ChevronDownIcon className={expandedIndex === index ? 'rotate-180' : ''} />
                            </div>
                        </div>
                        <hr className="my-3 border-slate-200/80 dark:border-slate-700/50" />
                        <div className="flex items-center gap-3" onClick={(e) => { e.stopPropagation(); if (voiceSupport.id) onSpeak(item, 'id'); }}>
                            <SpeakerIcon isSpeaking={isSpeaking === item.translation + '_id'} />
                            <span className="text-slate-700 dark:text-slate-300 font-medium">{item.translation}</span>
                        </div>
                        {expandedIndex === index && <AnalysisDetails analysis={item.analysis} className="mt-4" />}
                    </div>
                ))}
            </div>

            {/* Desktop Table Layout */}
            <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left table-auto">
                    <thead className="border-b border-slate-200/80 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-900/30 sticky top-0 backdrop-blur-sm z-10">
                        <tr className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                            <th className="p-4 w-[25%] text-right font-amiri text-lg">Arab</th>
                            <th className="p-4 w-[20%]">Pengucapan</th>
                            <th className="p-4 w-[35%]">Terjemahan</th>
                            <th className="p-4 w-[20%] text-center">Analisis</th>
                        </tr>
                    </thead>
                    <tbody>
                        {translations.map((item, index) => (
                            <React.Fragment key={index}>
                                <tr 
                                    className="border-b border-slate-200/80 dark:border-slate-700/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 cursor-pointer"
                                    onClick={() => toggleExpansion(index)}
                                >
                                    <td className="p-4 text-right align-middle">
                                        <div className="flex items-center justify-end gap-3 text-xl">
                                            <ArabicWord item={item} />
                                            {voiceSupport.ar && (
                                                <button onClick={(e) => { e.stopPropagation(); onSpeak(item, 'ar'); }} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" aria-label="Dengarkan kata Arab">
                                                    <SpeakerIcon isSpeaking={isSpeaking === item.arabic + item.pronunciation + '_ar'} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-4 align-middle font-mono text-slate-500 dark:text-slate-400">{item.pronunciation}</td>
                                    <td className="p-4 align-middle">
                                        <div className="flex items-center gap-3">
                                            {voiceSupport.id && (
                                                <button onClick={(e) => { e.stopPropagation(); onSpeak(item, 'id'); }} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" aria-label="Dengarkan terjemahan">
                                                    <SpeakerIcon isSpeaking={isSpeaking === item.translation + '_id'} />
                                                </button>
                                            )}
                                            <span>{item.translation}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 align-middle text-center">
                                        <div className="p-2 text-slate-400" aria-hidden="true">
                                            <ChevronDownIcon className={expandedIndex === index ? 'rotate-180' : ''} />
                                        </div>
                                    </td>
                                </tr>
                                {expandedIndex === index && (
                                    <tr className="bg-slate-50 dark:bg-slate-900/30">
                                        <td colSpan={4} className="p-4">
                                            <AnalysisDetails analysis={item.analysis} />
                                        </td>
                                    </tr>
                                )}
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
};

// --- MAIN COMPONENT ---
const TranslationDisplay: React.FC<TranslationDisplayProps> = ({ translations, query }) => {
    const [viewMode, setViewMode] = useState<ViewMode>('sentence');
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [isSpeaking, setIsSpeaking] = useState<string | null>(null);
    const [isSpeakingFullText, setIsSpeakingFullText] = useState<boolean>(false);
    const [voiceSupport, setVoiceSupport] = useState({ ar: false, id: false });

    useEffect(() => {
        setSelectedIndex(translations.length > 0 ? 0 : null);
    }, [translations]);

    const speak = useCallback((text: string, lang: 'ar' | 'id', onEndCallback: () => void) => {
        if (!('speechSynthesis' in window)) return;
        
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        const voice = voices.find(v => v.lang.startsWith(lang));
        
        if (voice) utterance.voice = voice;
        
        utterance.lang = lang;
        utterance.onend = onEndCallback;
        utterance.onerror = (event) => {
            console.error("Speech synthesis error:", event.error);
            onEndCallback();
        };

        window.speechSynthesis.speak(utterance);
    }, []);

    const stopSpeaking = useCallback(() => {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        setIsSpeaking(null);
        setIsSpeakingFullText(false);
    }, []);

    useEffect(() => {
        const checkVoiceSupport = () => {
          if (!('speechSynthesis' in window)) return;
          const voices = window.speechSynthesis.getVoices();
          if (voices.length === 0) return; 
          setVoiceSupport({
            ar: voices.some(voice => voice.lang.startsWith('ar')),
            id: voices.some(voice => voice.lang.startsWith('id')),
          });
        };

        if ('speechSynthesis' in window) {
            checkVoiceSupport();
            window.speechSynthesis.onvoiceschanged = checkVoiceSupport;
        }

        return () => {
            stopSpeaking();
            if ('speechSynthesis' in window) window.speechSynthesis.onvoiceschanged = null;
        };
    }, [stopSpeaking]);

    const toggleSpeakWord = useCallback((item: WordTranslation, type: 'ar' | 'id') => {
        stopSpeaking();
        const textToSpeak = type === 'ar' ? stripHtml(item.arabic) : item.translation;
        const uniqueKey = type === 'ar' ? item.arabic + item.pronunciation + '_ar' : item.translation + '_id';
        if (isSpeaking !== uniqueKey) {
            setIsSpeaking(uniqueKey);
            speak(textToSpeak, type, () => setIsSpeaking(null));
        }
    }, [speak, stopSpeaking, isSpeaking]);
    
    const selectedWord = useMemo(() => selectedIndex !== null ? translations[selectedIndex] : null, [selectedIndex, translations]);

    return (
        <div className="bg-white dark:bg-slate-800/60 backdrop-blur-xl rounded-3xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 animate-fade-in">
            {/* Header */}
            <div className="p-4 sm:p-6 border-b border-slate-200/80 dark:border-slate-700/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Hasil Terjemahan</h2>
                    {query && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 truncate max-w-xs sm:max-w-md">Untuk: "{query}"</p>}
                </div>
                <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-900/50 rounded-lg">
                    {(['sentence', 'table'] as ViewMode[]).map(mode => (
                        <button
                            key={mode}
                            onClick={() => setViewMode(mode)}
                            className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors duration-200 flex items-center gap-2 ${viewMode === mode ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                            aria-label={`Ganti ke mode ${mode}`}
                        >
                            {mode === 'sentence' ? <SentenceViewIcon /> : <TableViewIcon />}
                            <span className="capitalize">{mode}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Body */}
            {viewMode === 'sentence' ? (
                <div className="p-4 sm:p-6">
                    <div dir="rtl" className="bg-slate-50 dark:bg-slate-900/30 p-4 rounded-lg text-2xl md:text-3xl leading-loose text-right space-x-2">
                        {translations.map((item, index) => (
                           <ArabicWord key={index} item={item} isInteractive isSelected={selectedIndex === index} onClick={() => setSelectedIndex(index)} />
                        ))}
                    </div>
                    {selectedWord && (
                        <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-900/30 rounded-lg animate-fade-in">
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                                <div>
                                    <p className="text-lg font-semibold text-slate-800 dark:text-slate-200">{selectedWord.translation}</p>
                                    <p className="font-mono text-sm text-slate-500 dark:text-slate-400">{selectedWord.pronunciation}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                     {voiceSupport.ar && (
                                        <button onClick={() => toggleSpeakWord(selectedWord, 'ar')} className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors" aria-label="Dengarkan kata Arab">
                                           <span className="font-amiri text-lg" dangerouslySetInnerHTML={{ __html: selectedWord.arabic }} />
                                           <SpeakerIcon isSpeaking={isSpeaking === selectedWord.arabic + selectedWord.pronunciation + '_ar'} />
                                        </button>
                                     )}
                                     {voiceSupport.id && (
                                        <button onClick={() => toggleSpeakWord(selectedWord, 'id')} className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors" aria-label="Dengarkan terjemahan">
                                           <span>ID</span>
                                           <SpeakerIcon isSpeaking={isSpeaking === selectedWord.translation + '_id'} />
                                        </button>
                                     )}
                                </div>
                            </div>
                            <hr className="my-4 border-slate-200/80 dark:border-slate-700/50" />
                            <AnalysisDetails analysis={selectedWord.analysis} />
                        </div>
                    )}
                </div>
            ) : (
                <TableView translations={translations} onSpeak={toggleSpeakWord} isSpeaking={isSpeaking} voiceSupport={voiceSupport} />
            )}
        </div>
    );
};

export default TranslationDisplay;