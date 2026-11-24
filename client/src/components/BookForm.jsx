import { useState, useEffect } from "react";

const GENRES = ["fiction", "non-fiction", "science", "history", "fantasy", "other"];

const INITIAL_FORM = {
  title: "",
  author: "",
  year: new Date().getFullYear(),
  genre: "fiction",
  read: false,
  rating: "",
};

export default function BookForm({
  editingBook,
  onSubmitBook,
  onCancelEdit,
  submitting,
  serverError,
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);

  useEffect(() => {
    if (editingBook) {
      setFormData({
        title: editingBook.title,
        author: editingBook.author,
        year: editingBook.year,
        genre: editingBook.genre,
        read: editingBook.read,
        rating: editingBook.rating !== null ? String(editingBook.rating) : "",
      });
    } else {
      setFormData(INITIAL_FORM);
    }
  }, [editingBook]);

  function handleChange(field, value) {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "read" && !value) {
        next.rating = "";
      }
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const payload = {
      title: formData.title,
      author: formData.author,
      year: formData.year === "" ? NaN : Number(formData.year),
      genre: formData.genre,
      read: Boolean(formData.read),
      rating:
        formData.read && formData.rating !== ""
          ? Number(formData.rating)
          : null,
    };

    const success = await onSubmitBook(payload, editingBook ? editingBook.id : null);
    if (success && !editingBook) {
      setFormData(INITIAL_FORM);
    }
  }

  return (
    <section className="panel form-panel" aria-label={editingBook ? "Edit book" : "Add book"}>
      <h2>{editingBook ? `Edit Book #${editingBook.id}` : "Add a New Book"}</h2>

      {serverError && (
        <div className="error-banner" role="alert">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="book-form" noValidate>
        <div className="form-grid">
          <div className="control-group">
            <label htmlFor="book-title">Title</label>
            <input
              id="book-title"
              type="text"
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
              placeholder="Book title"
            />
          </div>

          <div className="control-group">
            <label htmlFor="book-author">Author</label>
            <input
              id="book-author"
              type="text"
              value={formData.author}
              onChange={(e) => handleChange("author", e.target.value)}
              placeholder="Author name"
            />
          </div>

          <div className="control-group">
            <label htmlFor="book-year">Publication Year</label>
            <input
              id="book-year"
              type="number"
              value={formData.year}
              onChange={(e) => handleChange("year", e.target.value)}
            />
          </div>

          <div className="control-group">
            <label htmlFor="book-genre">Genre</label>
            <select
              id="book-genre"
              value={formData.genre}
              onChange={(e) => handleChange("genre", e.target.value)}
            >
              {GENRES.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group checkbox-group">
            <label htmlFor="book-read">
              <input
                id="book-read"
                type="checkbox"
                checked={formData.read}
                onChange={(e) => handleChange("read", e.target.checked)}
              />
              <span>I have read this book</span>
            </label>
          </div>

          <div className="control-group">
            <label htmlFor="book-rating">Rating (1-5)</label>
            <select
              id="book-rating"
              value={formData.rating}
              disabled={!formData.read}
              onChange={(e) => handleChange("rating", e.target.value)}
            >
              <option value="">No rating</option>
              <option value="1">1 - Poor</option>
              <option value="2">2 - Fair</option>
              <option value="3">3 - Good</option>
              <option value="4">4 - Great</option>
              <option value="5">5 - Masterpiece</option>
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting
              ? editingBook
                ? "Saving..."
                : "Adding..."
              : editingBook
                ? "Save Changes (PUT)"
                : "Add Book"}
          </button>

          {editingBook && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onCancelEdit}
              disabled={submitting}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>
    </section>
  );
}