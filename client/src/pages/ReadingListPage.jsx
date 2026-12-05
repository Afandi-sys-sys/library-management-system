import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { readingList, dispatch } = useReadingList();

  return <section className="catalog-section reading-list-page">
    <div className="catalog-heading"><div><p className="eyebrow">YOUR PERSONAL SHELF</p><h2>Reading list</h2></div><p className="catalog-subtitle">{readingList.length} {readingList.length === 1 ? 'book' : 'books'} saved</p></div>
    {!readingList.length ? <div className="state-panel"><span className="state-symbol">♡</span><h2>Your list is waiting</h2><p>Add books from the catalog to keep track of what you want to read.</p><Link className="primary-button" to="/">Explore books</Link></div> : <>
      <div className="reading-list-actions"><Link className="back-link" to="/">← Browse more books</Link><button className="text-button" type="button" onClick={() => dispatch({ type: 'CLEAR_LIST' })}>Clear list</button></div>
      <div className="book-grid">{readingList.map((book) => <article className="book-card reading-list-card" key={book.id}>
        <div className="book-cover"><span className="cover-stamp">OPEN<br />SHELF</span><span className="cover-title">{book.title}</span><span className="cover-author">{book.author}</span><span className="cover-spine" /></div>
        <div className="book-card-content"><span className="genre-tag">{book.genre?.name || book.genreName || 'Library pick'}</span><h3>{book.title}</h3><p className="book-author">by {book.author}</p><Link className="card-link" to={`/books/${book.id}`}>View book <span>→</span></Link><button className="remove-list-button" type="button" onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: book.id })}>Remove from list</button></div>
      </article>)}</div>
    </>}
  </section>;
}
