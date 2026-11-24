const GENRES = ["fiction", "non-fiction", "science", "history", "fantasy", "other"];

export default function FilterControls({ filters, onChange, onReset }) {
  function handleFieldChange(field, value) {
    onChange({
      ...filters,
      [field]: value,
    });
  }

  return (
    <section className="panel controls-panel" aria-label="Search, filter and sort">
      <h2>Search &amp; Filter</h2>
      <div className="controls-grid">
        <div className="control-group">
          <label htmlFor="search-input">Search (title or author)</label>
          <input
            id="search-input"
            type="text"
            placeholder="e.g. Dune or Orwell"
            value={filters.q}
            onChange={(e) => handleFieldChange("q", e.target.value)}
          />
        </div>

        <div className="control-group">
          <label htmlFor="genre-filter">Genre</label>
          <select
            id="genre-filter"
            value={filters.genre}
            onChange={(e) => handleFieldChange("genre", e.target.value)}
          >
            <option value="all">All genres</option>
            {GENRES.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="read-filter">Status</label>
          <select
            id="read-filter"
            value={filters.read}
            onChange={(e) => handleFieldChange("read", e.target.value)}
          >
            <option value="all">All</option>
            <option value="true">Read</option>
            <option value="false">Unread</option>
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="sort-field">Sort by</label>
          <select
            id="sort-field"
            value={filters.sort}
            onChange={(e) => handleFieldChange("sort", e.target.value)}
          >
            <option value="">Default (ID)</option>
            <option value="title">Title</option>
            <option value="author">Author</option>
            <option value="year">Year</option>
            <option value="rating">Rating</option>
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="sort-order">Order</label>
          <select
            id="sort-order"
            value={filters.order}
            onChange={(e) => handleFieldChange("order", e.target.value)}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>

        <div className="control-group control-actions">
          <button type="button" className="btn-secondary" onClick={onReset}>
            Reset Filters
          </button>
        </div>
      </div>
    </section>
  );
}