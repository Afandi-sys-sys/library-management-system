import { Link } from 'react-router-dom';
export default function NotFound() {
  return <div className="state-panel detail-state"><span className="state-symbol">404</span><h2>That page isn’t on our shelves</h2><p>Let’s get you back to the collection.</p><Link className="primary-button" to="/">Explore books</Link></div>;
}