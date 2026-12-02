import { useEffect, useState } from 'react';
export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => onSearch(value.trim()), 400);
    return () => clearTimeout(timer);
  }, [value, onSearch]);
  return <label className="search-box"><span className="search-icon" aria-hidden="true">⌕</span><input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Search by title or author..." aria-label="Search books by title or author" /><kbd>↵</kbd></label>;
}