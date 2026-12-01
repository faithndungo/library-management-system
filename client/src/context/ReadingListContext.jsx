import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

export const ReadingListContext = createContext(null);

const STORAGE_KEY = 'readingList';
const USER_LIST_PREFIX = 'readingList_user_';

export const READING_LIST_ACTIONS = {
  ADD_BOOK: 'ADD_BOOK',
  REMOVE_BOOK: 'REMOVE_BOOK',
  CLEAR_LIST: 'CLEAR_LIST',
  MERGE_LIST: 'MERGE_LIST',
};

function loadInitialReadingList() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to restore reading list from localStorage:', err);
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case READING_LIST_ACTIONS.ADD_BOOK: {
      const book = action.payload;
      if (!book || !book.id) return state;
      if (state.some((item) => item.id === book.id)) {
        return state;
      }
      return [...state, book];
    }

    case READING_LIST_ACTIONS.REMOVE_BOOK: {
      const targetId =
        typeof action.payload === 'string' ? action.payload : action.payload?.id;
      return state.filter((item) => item.id !== targetId);
    }

    case READING_LIST_ACTIONS.CLEAR_LIST: {
      return [];
    }

    case READING_LIST_ACTIONS.MERGE_LIST: {
      const accountItems = Array.isArray(action.payload) ? action.payload : [];
      const seen = new Set(accountItems.map((item) => item.id));
      const guestOnlyItems = state.filter((item) => !seen.has(item.id));
      return [...accountItems, ...guestOnlyItems];
    }

    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    loadInitialReadingList,
  );

  // Persist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));

      const rawUser = localStorage.getItem('user');
      if (rawUser) {
        const user = JSON.parse(rawUser);
        if (user?.id) {
          localStorage.setItem(
            `${USER_LIST_PREFIX}${user.id}`,
            JSON.stringify(readingList),
          );
        }
      }
    } catch (err) {
      console.error('Failed to persist reading list to localStorage:', err);
    }
  }, [readingList]);

  const addBook = useCallback((book) => {
    dispatch({ type: READING_LIST_ACTIONS.ADD_BOOK, payload: book });
  }, []);

  const removeBook = useCallback((bookId) => {
    dispatch({ type: READING_LIST_ACTIONS.REMOVE_BOOK, payload: bookId });
  }, []);

  const clearList = useCallback(() => {
    dispatch({ type: READING_LIST_ACTIONS.CLEAR_LIST });
  }, []);

  // Stretch goal: Merge guest localStorage reading list into user's account list on login
  const mergeGuestListOnLogin = useCallback((user) => {
    if (!user?.id) return;
    try {
      const rawAccountList = localStorage.getItem(`${USER_LIST_PREFIX}${user.id}`);
      const accountList = rawAccountList ? JSON.parse(rawAccountList) : [];
      dispatch({
        type: READING_LIST_ACTIONS.MERGE_LIST,
        payload: Array.isArray(accountList) ? accountList : [],
      });
    } catch (err) {
      console.error('Failed to merge guest reading list on login:', err);
    }
  }, []);

  const isInList = useCallback(
    (bookId) => readingList.some((item) => item.id === bookId),
    [readingList],
  );

  return (
    <ReadingListContext.Provider
      value={{
        readingList,
        count: readingList.length,
        dispatch,
        addBook,
        removeBook,
        clearList,
        mergeGuestListOnLogin,
        isInList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return context;
}
