export default function GenreFilter({ genres, value, onChange }) {
  return <label className="filter-control"><span>GENRE</span><select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Filter books by genre"><option value="">All genres</option>{genres.map((genre) => <option key={genre.id} value={genre.id}>{genre.name}</option>)}</select></label>;
}