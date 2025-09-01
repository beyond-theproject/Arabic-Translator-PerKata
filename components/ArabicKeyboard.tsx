import React from 'react';

interface ArabicKeyboardProps {
    onKeyPress: (key: string) => void;
}

const keyRows = [
    ['ذ', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '٠', 'ـ'],
    ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
    ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط'],
    ['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ'],
];

const harakatRow = ['َ', 'ً', 'ُ', 'ٌ', 'ِ', 'ٍ', 'ْ', 'ّ'];


const ArabicKeyboard: React.FC<ArabicKeyboardProps> = ({ onKeyPress }) => {
    return (
        <div dir="ltr" className="bg-slate-200/70 dark:bg-slate-900/50 backdrop-blur-sm p-2 rounded-b-lg mt-1 select-none">
            {/* Main keys */}
            <div className="space-y-1">
                {keyRows.map((row, rowIndex) => (
                    <div key={rowIndex} className="flex justify-center items-center gap-1">
                        {row.map(key => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => onKeyPress(key)}
                                className="h-10 flex-1 rounded-md text-lg font-amiri bg-white/70 dark:bg-slate-700/70 text-slate-800 dark:text-slate-200 hover:bg-white/90 dark:hover:bg-slate-600/70 active:bg-slate-100 dark:active:bg-slate-600 transition-colors shadow-sm border border-slate-300/50 dark:border-slate-600/50"
                            >
                                {key}
                            </button>
                        ))}
                    </div>
                ))}
            </div>

            {/* Harakat and Space/Backspace row */}
            <div className="flex justify-center items-center gap-1 mt-2">
                {/* Harakat */}
                <div className="flex-1 grid grid-cols-4 gap-1">
                    {harakatRow.slice(0, 4).map(key => (
                        <button key={key} type="button" onClick={() => onKeyPress(key)} className="h-10 rounded-md bg-slate-100/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-slate-50/90 dark:hover:bg-slate-700/80 active:bg-slate-200 dark:active:bg-slate-700 transition-colors shadow text-xl border border-slate-300/50 dark:border-slate-600/50">
                            {key}
                        </button>
                    ))}
                </div>
                
                {/* Space bar */}
                <button type="button" onClick={() => onKeyPress(' ')} className="h-10 w-32 rounded-md bg-white/70 dark:bg-slate-700/70 hover:bg-white/90 dark:hover:bg-slate-600/70 active:bg-slate-100 dark:active:bg-slate-600 transition-colors shadow-sm border border-slate-300/50 dark:border-slate-600/50">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto text-slate-500 dark:text-slate-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v2h3.5a1 1 0 01.84 1.549l-3.5 6A1 1 0 0111 14H5a1 1 0 01-1-1V5a1 1 0 011-1h4a1 1 0 011-1zM5 5v8h6l3-5.5H9a1 1 0 01-1-1V5H5z" clipRule="evenodd" transform="rotate(90 10 10) scale(1.2) translate(-1, -1)"/>
                    </svg>
                </button>
                
                <div className="flex-1 grid grid-cols-4 gap-1">
                     {harakatRow.slice(4).map(key => (
                        <button key={key} type="button" onClick={() => onKeyPress(key)} className="h-10 rounded-md bg-slate-100/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-slate-50/90 dark:hover:bg-slate-700/80 active:bg-slate-200 dark:active:bg-slate-700 transition-colors shadow text-xl border border-slate-300/50 dark:border-slate-600/50">
                            {key}
                        </button>
                    ))}
                </div>

                {/* Backspace */}
                <button type="button" onClick={() => onKeyPress('backspace')} className="h-10 w-16 rounded-md bg-white/70 dark:bg-slate-700/70 hover:bg-white/90 dark:hover:bg-slate-600/70 active:bg-slate-100 dark:active:bg-slate-600 transition-colors shadow-sm border border-slate-300/50 dark:border-slate-600/50">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto text-slate-600 dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 002.828 0L21 12M3 12l6.414-6.414a2 2 0 012.828 0L21 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

export default ArabicKeyboard;