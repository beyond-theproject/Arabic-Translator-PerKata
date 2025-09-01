import React from 'react';

const HeartIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
    </svg>
);

const Footer: React.FC = () => {
  return (
    <footer className="w-full text-center p-4 mt-8">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
                Powered by Google Gemini.
            </p>
            <a
                href="https://saweria.co/BeyondTheProject"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-pink-600 bg-pink-100 dark:bg-pink-900/50 dark:text-pink-300 rounded-full hover:bg-pink-200 dark:hover:bg-pink-800/50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 dark:focus:ring-offset-slate-950"
            >
                <HeartIcon />
                <span>Dukung Kami</span>
            </a>
        </div>
    </footer>
  );
};

export default Footer;