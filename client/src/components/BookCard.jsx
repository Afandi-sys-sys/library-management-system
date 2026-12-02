import { Link } from 'react-router-dom';
export default function BookCard({ book }) {
  const genre = book.genre?.name || book.genreName || 'Library pick';
  return <article className="book-card">
    <div className="book-cover"><span className="cover-stamp">OPEN<br />SHELF</span><span className="cover-title">{book.title}</span><span className="cover-author">{book.author}</span><span className="cover-spine" /></div>
    <div className="book-card-content"><span className="genre-tag">{genre}</span><h3>{book.title}</h3><p className="book-author">by {book.author}</p><Link className="card-link" to={`/books/${book.id}`}>View book <span aria-hidden="true">→</span></Link></div>
  </article>;
}