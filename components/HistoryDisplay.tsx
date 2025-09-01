import React, { useState, useMemo } from 'react';
import type { HistoryEntry } from '../types';
import { TrashIcon } from './icons/TrashIcon';

interface HistoryDisplayProps {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

const formatDateGroup = (date: Date): string => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
  
    if (date.toDateString() === today.toDateString()) {
      return 'Hari Ini';
    }
    if (date.toDateString() === yesterday.toDateString()) {
      return 'Kemarin';
    }
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
};
  
const HistoryDisplay: React.FC<HistoryDisplayProps> = ({ history, onSelect, onDelete, onClear }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredHistory = useMemo(() => {
        if (!searchTerm.trim()) {
            return history;
        }
        return history.filter(entry =>
            entry.query.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [history, searchTerm]);

    const groupedHistory = useMemo(() => {
        const groups: { [key: string]: HistoryEntry[] } = {};
        filteredHistory.forEach(entry => {
            const groupKey = formatDateGroup(new Date(entry.date));
            if (!groups[groupKey]) {
                groups[groupKey] = [];
            }
            groups[groupKey].push(entry);
        });
        return groups;
    }, [filteredHistory]);

    const handleClear = () => {
        if (window.confirm("Apakah Anda yakin ingin menghapus semua riwayat terjemahan? Tindakan ini tidak dapat diurungkan.")) {
            onClear();
        }
    };
    
    return (
        <div className="bg-white dark:bg-slate-800/60 backdrop-blur-xl p-4 sm:p-6 rounded-3xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Riwayat Terjemahan</h2>
                {history.length > 0 && (
                    <button
                        onClick={handleClear}
                        className="text-sm text-red-500 hover:text-red-700 dark:hover:text-red-400 transition-colors flex items-center gap-1"
                    >
                        <TrashIcon />
                        <span>Hapus Semua</span>
                    </button>
                )}
            </div>
            
            {history.length > 0 ? (
                <>
                    <input
                        type="text"
                        placeholder="Cari riwayat..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 mb-6 bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 dark:focus:ring-slate-400 dark:focus:border-slate-400 transition-colors"
                        aria-label="Cari riwayat terjemahan"
                    />

                    {Object.keys(groupedHistory).length > 0 ? (
                        <div className="space-y-6">
                            {Object.entries(groupedHistory).map(([dateGroup, entries]) => (
                                <div key={dateGroup}>
                                    <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-200 dark:border-slate-600">
                                        {dateGroup}
                                    </h3>
                                    <ul className="mt-3 space-y-2">
                                        {entries.map(entry => (
                                            <li key={entry.id} className="group flex items-center justify-between gap-2 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                                <button onClick={() => onSelect(entry)} className="flex-grow text-left">
                                                    <p className="text-slate-800 dark:text-slate-200 truncate">
                                                        {entry.query}
                                                    </p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                                        {new Date(entry.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); onDelete(entry.id); }}
                                                    className="p-1.5 text-slate-400 hover:text-red-500 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all"
                                                    aria-label={`Hapus entri: ${entry.query}`}
                                                >
                                                    <TrashIcon />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-slate-500 dark:text-slate-400 py-8">
                            Tidak ada riwayat yang cocok dengan pencarian Anda.
                        </p>
                    )}
                </>
            ) : (
                <p className="text-center text-slate-500 dark:text-slate-400 py-8">
                    Riwayat terjemahan Anda masih kosong.
                </p>
            )}
        </div>
    );
};

export default HistoryDisplay;