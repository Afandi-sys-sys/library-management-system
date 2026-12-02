import { useCallback, useEffect, useState } from 'react';
import { getGenres, getErrorMessage } from '../api/books.js';
import SearchBar from '../components/SearchBar.jsx';
import GenreFilter from '../components/GenreFilter.jsx';
import SortControl from '../components/SortControl.jsx';
import BookGrid from '../components/BookGrid.jsx';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState('');
  const handleSearch = useCallback((value) => setSearch(value), []);
  useEffect(() => {
    const controller = new AbortController();
    getGenres(controller.signal).then(setGenres).catch((err) => {
      if (!controller.signal.aborted) setGenreError(getErrorMessage(err));
    });
    return () => controller.abort();
  }, []);
  return <>
    <section className="hero">
      <div className="hero-copy"><p className="eyebrow"><span /> FIND YOUR NEXT CHAPTER</p><h1>Stories that<br /><em>stay with you.</em></h1><p className="hero-description">Explore the shelves, find a new perspective, and let your next favourite book find you.</p></div>
      <div className="hero-art" aria-hidden="true"><div className="art-sun" /><div className="art-book book-one" /><div className="art-book book-two" /><div className="art-book book-three" /><span className="art-note">A good book<br />opens worlds.</span></div>
    </section>
    <section className="catalog-section">
      <div className="catalog-heading"><div><p className="eyebrow">THE COLLECTION</p><h2>Browse the library</h2></div><p className="catalog-subtitle">Find a book worth getting lost in.</p></div>
      <div className="catalog-tools"><SearchBar onSearch={handleSearch} /><div className="catalog-filters"><GenreFilter genres={genres} value={genreId} onChange={setGenreId} /><SortControl value={sortBy} onChange={setSortBy} /></div></div>
      {genreError && <p className="inline-error">Genre list unavailable: {genreError}</p>}
      <BookGrid search={search} genreId={genreId} sortBy={sortBy} />
    </section>
  </>;
}