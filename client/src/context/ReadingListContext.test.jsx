import { describe, expect, it } from 'vitest';
import { readingListReducer } from './ReadingListContext.jsx';

describe('readingListReducer', () => {
  const firstBook = { id: 'book-1', title: 'The Hobbit' };
  const secondBook = { id: 'book-2', title: '1984' };

  it('adds a book to the reading list', () => {
    expect(readingListReducer([], { type: 'ADD_BOOK', payload: firstBook })).toEqual([firstBook]);
  });

  it('does not add the same book twice', () => {
    const state = [firstBook];
    expect(readingListReducer(state, { type: 'ADD_BOOK', payload: firstBook })).toBe(state);
  });

  it('removes only the selected book', () => {
    expect(readingListReducer([firstBook, secondBook], { type: 'REMOVE_BOOK', payload: 'book-1' })).toEqual([secondBook]);
  });

  it('clears the reading list', () => {
    expect(readingListReducer([firstBook, secondBook], { type: 'CLEAR_LIST' })).toEqual([]);
  });

  it('ignores an invalid book without an id', () => {
    const state = [firstBook];
    expect(readingListReducer(state, { type: 'ADD_BOOK', payload: { title: 'No ID' } })).toBe(state);
  });
});
