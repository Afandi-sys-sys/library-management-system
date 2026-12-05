import { createContext, useContext, useEffect, useReducer } from 'react';

const ReadingListContext = createContext(null);
const STORAGE_KEY = 'openshelf-reading-list';

function readSavedList() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload;
      if (!book?.id || state.some((item) => item.id === book.id)) return state;
      return [...state, book];
    }
    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload);
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(readingListReducer, undefined, readSavedList);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
    } catch (error) {
      console.warn('Could not persist the reading list in this browser.', error);
    }
  }, [readingList]);

  return <ReadingListContext.Provider value={{ readingList, dispatch }}>
    {children}
  </ReadingListContext.Provider>;
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) throw new Error('useReadingList must be used within ReadingListProvider');
  return context;
}
