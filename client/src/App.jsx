import { useState, useEffect, useCallback } from "react";
import {
  fetchBooks,
  fetchStats,
  createBook,
  replaceBook,
  patchBook,
  deleteBook,
} from "./api/books";
import StatsPanel from "./components/StatsPanel";
import FilterControls from "./components/FilterControls";
import BookForm from "./components/BookForm";
import BookList from "./components/BookList";
import "./App.css";

const DEFAULT_FILTERS = {
  q: "",
  genre: "all",
  read: "all",
  sort: "",
  order: "asc",
};

export default function App() {
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [listError, setListError] = useState("");
  const [actionError, setActionError] = useState("");
  const [formError, setFormError] = useState("");

  const [submittingForm, setSubmittingForm] = useState(false);
  const [busyBookId, setBusyBookId] = useState(null);
  const [editingBook, setEditingBook] = useState(null);

  const loadStats = useCallback(async (signal) => {
    setLoadingStats(true);
    try {
      const data = await fetchStats(signal);
      setStats(data);
    } catch (err) {
      if (err.name !== "AbortError") {
        setActionError(err.message || "Failed to load statistics");
      }
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const loadBooks = useCallback(async (currentFilters, signal) => {
    setLoadingBooks(true);
    setListError("");
    try {
      const data = await fetchBooks(currentFilters, signal);
      setBooks(Array.isArray(data) ? [...data] : []);
    } catch (err) {
      if (err.name !== "AbortError") {
        setListError(err.message || "Failed to load books");
      }
    } finally {
      if (!signal?.aborted) {
        setLoadingBooks(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadBooks(filters, controller.signal);
    return () => controller.abort();
  }, [filters, loadBooks]);

  useEffect(() => {
    const controller = new AbortController();
    loadStats(controller.signal);
    return () => controller.abort();
  }, [loadStats]);

  async function refreshAll() {
    await Promise.all([loadBooks(filters), loadStats()]);
  }

  async function handleFormSubmit(payload, bookId) {
    setSubmittingForm(true);
    setFormError("");
    setActionError("");
    try {
      if (bookId !== null) {
        await replaceBook(bookId, payload);
        setEditingBook(null);
      } else {
        await createBook(payload);
      }
      await refreshAll();
      return true;
    } catch (err) {
      setFormError(err.message || "Failed to save book");
      return false;
    } finally {
      setSubmittingForm(false);
    }
  }

  async function handleToggleRead(book) {
    setBusyBookId(book.id);
    setActionError("");
    try {
      const nextRead = !book.read;
      const patchPayload = nextRead
        ? { read: true }
        : { read: false, rating: null };
      await patchBook(book.id, patchPayload);
      await refreshAll();
    } catch (err) {
      setActionError(err.message || "Failed to update read status");
    } finally {
      setBusyBookId(null);
    }
  }

  async function handleRateBook(bookId, newRating) {
    setBusyBookId(bookId);
    setActionError("");
    try {
      await patchBook(bookId, { rating: newRating });
      await refreshAll();
    } catch (err) {
      setActionError(err.message || "Failed to update rating");
    } finally {
      setBusyBookId(null);
    }
  }

  async function handleDeleteBook(bookId) {
    setBusyBookId(bookId);
    setActionError("");
    try {
      await deleteBook(bookId);
      if (editingBook && editingBook.id === bookId) {
        setEditingBook(null);
      }
      await refreshAll();
    } catch (err) {
      setActionError(err.message || "Failed to delete book");
    } finally {
      setBusyBookId(null);
    }
  }

  function handleEditBook(book) {
    setFormError("");
    setEditingBook({ ...book });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCancelEdit() {
    setFormError("");
    setEditingBook(null);
  }

  function handleResetFilters() {
    setFilters({ ...DEFAULT_FILTERS });
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Reading List Manager</h1>
        <p className="subtitle">
          Track your books, filter by genre or status, and rate completed reads.
        </p>
      </header>

      {actionError && (
        <div className="error-banner global-error" role="alert">
          <span>{actionError}</span>
          <button
            type="button"
            className="btn-dismiss"
            onClick={() => setActionError("")}
          >
            Dismiss
          </button>
        </div>
      )}

      <main className="main-content">
        <StatsPanel stats={stats} loading={loadingStats} />

        <BookForm
          editingBook={editingBook}
          onSubmitBook={handleFormSubmit}
          onCancelEdit={handleCancelEdit}
          submitting={submittingForm}
          serverError={formError}
        />

        <FilterControls
          filters={filters}
          onChange={setFilters}
          onReset={handleResetFilters}
        />

        <BookList
          books={books}
          loading={loadingBooks}
          error={listError}
          busyId={busyBookId}
          onToggleRead={handleToggleRead}
          onRateBook={handleRateBook}
          onEditBook={handleEditBook}
          onDeleteBook={handleDeleteBook}
        />
      </main>
    </div>
  );
}