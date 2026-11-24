export default function StatsPanel({ stats, loading }) {
  if (loading && !stats) {
    return (
      <section className="panel stats-panel" aria-label="Reading statistics">
        <h2>Statistics</h2>
        <p>Loading statistics...</p>
      </section>
    );
  }

  if (!stats) {
    return null;
  }

  const genreEntries = Object.entries(stats.byGenre || {});

  return (
    <section className="panel stats-panel" aria-label="Reading statistics">
      <h2>Statistics</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Books</span>
          <strong className="stat-value">{stats.total}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Read</span>
          <strong className="stat-value">{stats.read}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Unread</span>
          <strong className="stat-value">{stats.unread}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Average Rating</span>
          <strong className="stat-value">
            {stats.averageRating !== null ? `${stats.averageRating} / 5` : "N/A"}
          </strong>
        </div>
      </div>

      {genreEntries.length > 0 && (
        <div className="genre-breakdown">
          <h3>By Genre</h3>
          <ul className="genre-list">
            {genreEntries.map(([genre, count]) => (
              <li key={genre} className="genre-pill">
                <span className="genre-name">{genre}</span>: <strong>{count}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}