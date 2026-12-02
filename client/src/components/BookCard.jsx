import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function BookCard({ book }) {
  const genre = book.genre?.name || book.genreName || 'Library pick';
  const { readingList, dispatch } = useReadingList();
  const isSaved = readingList.some((item) => item.id === book.id);

  function toggleReadingList() {
    dispatch({
      type: isSaved ? 'REMOVE_BOOK' : 'ADD_BOOK',
      payload: isSaved ? book.id : book,
    });
  }

  return <article className="book-card">
    <div className="book-cover"><span className="cover-stamp">OPEN<br />SHELF</span><span className="cover-title">{book.title}</span><span className="cover-author">{book.author}</span><span className="cover-spine" /></div>
    <div className="book-card-content"><span className="genre-tag">{genre}</span><h3>{book.title}</h3><p className="book-author">by {book.author}</p><Link className="card-link" to={`/books/${book.id}`}>View book <span aria-hidden="true">→</span></Link><button className={`reading-list-button${isSaved ? ' is-saved' : ''}`} type="button" onClick={toggleReadingList}>{isSaved ? '✓ Saved to reading list' : '+ Add to reading list'}</button></div>
  </article>;
}
