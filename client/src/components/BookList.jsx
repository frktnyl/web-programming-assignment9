export default function BookList({
  books,
  loading,
  error,
  busyId,
  onToggleRead,
  onRateBook,
  onEditBook,
  onDeleteBook,
}) {
  if (loading) {
    return (
      <section className="panel list-panel" aria-label="Books list">
        <h2>Books</h2>
        <p className="status-message">Loading books...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel list-panel" aria-label="Books list">
        <h2>Books</h2>
        <div className="error-banner" role="alert">
          {error}
        </div>
      </section>
    );
  }

  if (books.length === 0) {
    return (
      <section className="panel list-panel" aria-label="Books list">
        <h2>Books</h2>
        <p className="status-message">No books match your current filters.</p>
      </section>
    );
  }

  return (
    <section className="panel list-panel" aria-label="Books list">
      <h2>Books ({books.length})</h2>
      <div className="books-grid">
        {books.map((book) => {
          const isBusy = busyId === book.id;
          return (
            <article key={book.id} className="book-card">
              <div className="book-header">
                <div>
                  <h3 className="book-title">{book.title}</h3>
                  <p className="book-meta">
                    {book.author} &middot; {book.year}
                  </p>
                </div>
                <span className="badge genre-badge">{book.genre}</span>
              </div>

              <div className="book-status-row">
                <span className={`badge ${book.read ? "badge-read" : "badge-unread"}`}>
                  {book.read ? "Read" : "Unread"}
                </span>

                <label className="rating-control">
                  <span>Rating:</span>
                  <select
                    aria-label={`Rating for ${book.title}`}
                    value={book.rating !== null ? String(book.rating) : ""}
                    disabled={!book.read || isBusy}
                    onChange={(e) =>
                      onRateBook(
                        book.id,
                        e.target.value === "" ? null : Number(e.target.value)
                      )
                    }
                  >
                    <option value="">None</option>
                    <option value="1">1 ★</option>
                    <option value="2">2 ★</option>
                    <option value="3">3 ★</option>
                    <option value="4">4 ★</option>
                    <option value="5">5 ★</option>
                  </select>
                </label>
              </div>

              <div className="book-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={isBusy}
                  onClick={() => onToggleRead(book)}
                >
                  {book.read ? "Mark Unread" : "Mark Read"}
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  disabled={isBusy}
                  onClick={() => onEditBook(book)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="btn-danger"
                  disabled={isBusy}
                  onClick={() => onDeleteBook(book.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}