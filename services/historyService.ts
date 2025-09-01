import type { HistoryEntry, WordTranslation } from '../types';

const HISTORY_KEY = 'translationHistory';

/**
 * Retrieves the translation history from localStorage.
 * @returns An array of HistoryEntry objects.
 */
export function getHistory(): HistoryEntry[] {
  try {
    const historyJson = localStorage.getItem(HISTORY_KEY);
    return historyJson ? JSON.parse(historyJson) : [];
  } catch (error) {
    console.error("Failed to retrieve history from localStorage:", error);
    return [];
  }
}

/**
 * Saves a new translation to the history.
 * @param entry - The translation data to save.
 * @returns The updated history array.
 */
export function saveTranslation(entry: { query: string; translations: WordTranslation[] }): HistoryEntry[] {
  try {
    const history = getHistory();
    const newEntry: HistoryEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      ...entry,
    };
    const updatedHistory = [newEntry, ...history];
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
    return updatedHistory;
  } catch (error) {
    console.error("Failed to save translation to localStorage:", error);
    return getHistory(); // Return existing history on failure
  }
}

/**
 * Deletes a specific entry from the history.
 * @param id - The ID of the history entry to delete.
 * @returns The updated history array.
 */
export function deleteHistoryEntry(id: string): HistoryEntry[] {
  try {
    const history = getHistory();
    const updatedHistory = history.filter(entry => entry.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
    return updatedHistory;
  } catch (error) {
    console.error("Failed to delete history entry from localStorage:", error);
    return getHistory();
  }
}

/**
 * Clears the entire translation history.
 * @returns An empty array.
 */
export function clearHistory(): HistoryEntry[] {
  try {
    localStorage.removeItem(HISTORY_KEY);
    return [];
  } catch (error) {
    console.error("Failed to clear history from localStorage:", error);
    return getHistory(); // Return whatever is left on failure
  }
}
