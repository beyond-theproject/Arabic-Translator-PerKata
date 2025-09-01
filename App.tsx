import React, { useState, useCallback, useEffect } from 'react';
import type { WordTranslation, HistoryEntry } from './types';
import { translateWordByWord, translateImageWordByWord } from './services/geminiService';
import * as historyService from './services/historyService';
import InputArea, { type TranslatePayload } from './components/InputArea';
import TranslationDisplay from './components/TranslationDisplay';
import HistoryDisplay from './components/HistoryDisplay';
import Footer from './components/Footer';
import { HistoryIcon } from './components/icons/HistoryIcon';
import { EmptyStateIcon } from './components/icons/EmptyStateIcon';

type View = 'main' | 'history';
type Theme = 'light' | 'dark';

const SunIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M12 12a5 5 0 100-10 5 5 0 000 10z" />
    </svg>
);

const MoonIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
);

const ThemeToggle: React.FC<{ theme: Theme, onToggle: () => void }> = ({ theme, onToggle }) => (
    <button
      onClick={onToggle}
      className="flex items-center justify-center h-11 w-11 text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-800/40 backdrop-blur-xl rounded-full hover:bg-white/80 dark:hover:bg-slate-800/70 transition-colors border border-slate-200/50 dark:border-slate-700/50"
      aria-label={theme === 'dark' ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
      title={theme === 'dark' ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
);


const App: React.FC = () => {
  const [translations, setTranslations] = useState<WordTranslation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>('main');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeQuery, setActiveQuery] = useState<string>('');
  const [theme, setTheme] = useState<Theme>(() => {
    const storedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (storedTheme === 'dark' || storedTheme === 'light') {
        return storedTheme;
    }
    return prefersDark ? 'dark' : 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark');
      document.body.classList.remove('light');
    } else {
      document.body.classList.add('light');
      document.body.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
      setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  }, []);

  useEffect(() => {
    setHistory(historyService.getHistory());
  }, []);

  // Fix: Wrap handler in useCallback to stabilize the function reference.
  const handleSaveTranslation = useCallback((query: string, translations: WordTranslation[]) => {
    const newHistory = historyService.saveTranslation({ query, translations });
    setHistory(newHistory);
  }, []);

  // Fix: Add `handleSaveTranslation` to the dependency array of useCallback to prevent stale closures.
  const handleTranslate = useCallback(async (payload: TranslatePayload) => {
    setIsLoading(true);
    setError(null);
    setTranslations([]);
    setActiveQuery('');

    try {
      let result: WordTranslation[];
      let query: string;
      
      if (payload.type === 'text') {
        if (!payload.value.trim()) {
          setError("Silakan masukkan teks Arab untuk diterjemahkan.");
          setIsLoading(false);
          return;
        }
        query = payload.value;
        result = await translateWordByWord(payload.value);
      } else { // Handles 'image' and 'camera'
        query = payload.type === 'camera'
          ? `Terjemahan Kamera (${new Date().toLocaleTimeString()})`
          : `Terjemahan Gambar (${new Date().toLocaleTimeString()})`;
        result = await translateImageWordByWord(payload.value.data, payload.value.mimeType);
      }
      setTranslations(result);
      setActiveQuery(query);
      handleSaveTranslation(query, result);

    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "Terjadi kesalahan yang tidak diketahui.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [handleSaveTranslation]);
  
  // Fix: Wrap handler in useCallback for performance optimization and consistency.
  const handleSelectHistory = useCallback((entry: HistoryEntry) => {
    setTranslations(entry.translations);
    setActiveQuery(entry.query);
    setError(null);
    setView('main');
  }, []);

  // Fix: Wrap handler in useCallback for performance optimization and consistency.
  const handleDeleteHistory = useCallback((id: string) => {
    setHistory(historyService.deleteHistoryEntry(id));
  }, []);
  
  // Fix: Wrap handler in useCallback for performance optimization and consistency.
  const handleClearHistory = useCallback(() => {
    setHistory(historyService.clearHistory());
  }, []);


  return (
    <div className="text-slate-700 dark:text-slate-300 min-h-screen flex flex-col antialiased">
      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col items-center">
        <header className="text-center mb-10 w-full max-w-4xl relative">
          <div className="absolute top-0 right-0 flex items-center gap-2">
            <ThemeToggle theme={theme} onToggle={handleToggleTheme} />
            <button
              onClick={() => setView(v => v === 'main' ? 'history' : 'main')}
              className="flex items-center justify-center h-11 w-11 text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-800/40 backdrop-blur-xl rounded-full hover:bg-white/80 dark:hover:bg-slate-800/70 transition-colors border border-slate-200/50 dark:border-slate-700/50"
              aria-label={view === 'main' ? "Lihat riwayat" : "Kembali ke utama"}
              title={view === 'main' ? 'Lihat Riwayat' : 'Kembali'}
            >
              <HistoryIcon />
            </button>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 dark:text-slate-100 pb-2">
            Penerjemah Kitab Arab
          </h1>
          <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
            Terjemahan Kata per Kata dengan Bantuan AI
          </p>
        </header>
        
        {view === 'main' ? (
          <>
            <div className="w-full max-w-4xl bg-white dark:bg-slate-900/60 backdrop-blur-xl p-6 rounded-3xl shadow-lg border border-slate-200/50 dark:border-slate-700/50">
              <InputArea onTranslate={handleTranslate} isLoading={isLoading} />
            </div>

            <div className="w-full max-w-4xl mt-8">
              {isLoading && <LoadingSpinner />}
              {error && <ErrorMessage message={error} />}
              {translations.length > 0 && !isLoading && (
                 <TranslationDisplay translations={translations} query={activeQuery} />
              )}
              {!isLoading && !error && translations.length === 0 && <InitialStateMessage />}
            </div>
          </>
        ) : (
          <div className="w-full max-w-4xl">
             <HistoryDisplay 
                history={history}
                onSelect={handleSelectHistory}
                onDelete={handleDeleteHistory}
                onClear={handleClearHistory}
              />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

const loadingMessages = [
    "Menerjemahkan teks Anda...",
    "Menganalisis tata bahasa (Nahwu & Sharaf)...",
    "Menambahkan harakat yang tepat...",
    "AI sedang memproses permintaan Anda...",
    "Menyiapkan hasil terjemahan...",
];

const LoadingSpinner: React.FC = () => {
    const [message, setMessage] = useState(loadingMessages[0]);

    useEffect(() => {
        const intervalId = setInterval(() => {
            setMessage(prev => {
                const currentIndex = loadingMessages.indexOf(prev);
                const nextIndex = (currentIndex + 1) % loadingMessages.length;
                return loadingMessages[nextIndex];
            });
        }, 2500); // Change message every 2.5 seconds

        return () => clearInterval(intervalId);
    }, []);
    
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-slate-800/60 backdrop-blur-xl rounded-3xl shadow-lg border border-slate-200/50 dark:border-slate-700/50">
        <svg className="animate-spin h-10 w-10 text-slate-600 dark:text-slate-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-lg font-medium text-slate-700 dark:text-slate-300">Mohon Tunggu</p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 transition-opacity duration-500">{message}</p>
      </div>
    );
};


const ErrorMessage: React.FC<{ message: string }> = ({ message }) => (
  <div className="bg-red-500/10 dark:bg-red-900/20 backdrop-blur-xl border border-red-500/20 text-red-700 dark:text-red-200 p-5 rounded-3xl shadow-lg animate-fade-in" role="alert">
    <p className="font-bold text-red-800 dark:text-red-100">Terjadi Kesalahan</p>
    <p className="mt-1">{message}</p>
  </div>
);

const InitialStateMessage: React.FC = () => (
    <div className="text-center p-8 bg-white dark:bg-slate-800/60 backdrop-blur-xl rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 animate-fade-in">
        <div className="flex flex-col items-center justify-center">
            <EmptyStateIcon />
            <p className="font-medium text-slate-600 dark:text-slate-400">
                Hasil terjemahan Anda akan muncul di sini
            </p>
            <p className="text-sm text-slate-500 mt-2 max-w-xs mx-auto">
                Ketik atau unggah gambar teks Arab untuk memulai proses terjemahan.
            </p>
        </div>
    </div>
);


export default App;