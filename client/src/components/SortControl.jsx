export default function SortControl({ value, onChange }) {
  return <label className="filter-control"><span>SORT BY</span><select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Sort books"><option value="title">Title</option><option value="author">Author</option></select></label>;
}